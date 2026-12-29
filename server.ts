import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  SlidingWindowRateLimiter,
  generateOpaqueSessionToken,
  hashPassword,
  hashSessionToken,
  isEnvPasscodeSet,
  verifyAdminPasscode,
  type AdminTokenPayload,
} from './server/auth.ts';
import { CmsStore } from './server/store.ts';
import {
  deleteLocalUploadFile,
  getUploadsBaseDir,
  readMultipartRequest,
  saveValidatedImageToDisk,
} from './server/upload.ts';
import type {
  ActivityItem,
  AdminUser,
  ArticleCategory,
  ArticleItem,
  ConsultationRequest,
  ConsultationStatus,
  ContactInfo,
  LegalService,
  MediaAsset,
  OrganizationProfile,
  TeamMember,
  WebsiteSettings,
} from './src/types/cms.ts';
import { isSafeImageUrl } from './src/utils/mediaValidation.ts';
import {
  CONSULTATION_STATUS_LIST,
  generateRegistrationNumber,
  sanitizeMultilineText,
  sanitizeText,
  slugify,
  validateConsultationForm,
} from './src/utils/validation.ts';

interface AuthenticatedRequest extends Request {
  adminUser?: AdminTokenPayload;
}

const PORT = Number(process.env.PORT || 3000);
const store = new CmsStore();
const consultationLimiter = new SlidingWindowRateLimiter(10, 60_000);
const authLimiter = new SlidingWindowRateLimiter(10, 60_000);

const SESSION_COOKIE_NAME = 'lbh_cms_session';
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

function issuePersistentSession(subject: {
  id: string;
  name: string;
  email?: string;
  role: string;
}): string {
  const rawToken = generateOpaqueSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + SESSION_TTL_SECONDS;
  store.mutate((draft) => {
    const active = (draft.sessions || []).filter((s) => s.expiresAt > now);
    draft.sessions = [
      {
        tokenHash,
        userId: subject.id,
        name: subject.name,
        email: subject.email || '',
        role: subject.role,
        createdAt: now,
        expiresAt,
      },
      ...active,
    ].slice(0, 20);
  });
  return rawToken;
}

function verifyPersistentSession(rawToken: string): AdminTokenPayload | null {
  if (!rawToken || rawToken.length < 16) return null;
  const candidateHash = hashSessionToken(rawToken);
  const now = Math.floor(Date.now() / 1000);
  const session = (store.getState().sessions || []).find(
    (s) => s.tokenHash === candidateHash && s.expiresAt > now
  );
  if (!session) return null;
  return {
    sub: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
    jti: session.tokenHash.slice(0, 16),
    iat: session.createdAt,
    exp: session.expiresAt,
  };
}

function revokePersistentSession(rawToken: string): void {
  if (!rawToken) return;
  const targetHash = hashSessionToken(rawToken);
  const now = Math.floor(Date.now() / 1000);
  store.mutate((draft) => {
    draft.sessions = (draft.sessions || []).filter(
      (s) => s.tokenHash !== targetHash && s.expiresAt > now
    );
  });
}

function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }
  return cookies;
}

function isSecureHttpRequest(req: Request): boolean {
  if (req.secure) return true;

  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (forwardedProto === 'https') return true;

  const forwarded = String(req.headers['forwarded'] || '').toLowerCase();
  if (/proto\s*=\s*https\b/.test(forwarded)) return true;

  const forwardedSsl = String(req.headers['x-forwarded-ssl'] || '').trim().toLowerCase();
  if (forwardedSsl === 'on') return true;

  const origin = String(req.headers['origin'] || '').trim().toLowerCase();
  if (origin.startsWith('https://')) return true;

  const referer = String(req.headers['referer'] || '').trim().toLowerCase();
  if (referer.startsWith('https://')) return true;

  const rawHost = String(req.headers['x-forwarded-host'] || req.headers['host'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (rawHost.endsWith('.run.app')) return true;

  return false;
}

function formatSessionCookie(req: Request, value: string, maxAgeSeconds: number): string {
  const isSecure = isSecureHttpRequest(req);
  const expiresAt =
    maxAgeSeconds <= 0
      ? 'Thu, 01 Jan 1970 00:00:00 GMT'
      : new Date(Date.now() + maxAgeSeconds * 1000).toUTCString();
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
    `Expires=${expiresAt}`,
    'HttpOnly',
    isSecure ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isSecure) {
    attrs.push('Secure', 'Partitioned');
  }
  return attrs.join('; ');
}

function setSessionCookie(res: Response, req: Request, token: string): void {
  res.setHeader('Set-Cookie', formatSessionCookie(req, token, SESSION_TTL_SECONDS));
}

function clearSessionCookie(res: Response, req: Request): void {
  res.setHeader('Set-Cookie', formatSessionCookie(req, '', 0));
}

function extractSessionToken(req: Request): { token: string; source: 'bearer' | 'cookie' } | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    if (token) return { token, source: 'bearer' };
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME]?.trim();
  if (cookieToken) {
    return { token: cookieToken, source: 'cookie' };
  }
  return null;
}

function passesCookieCsrfCheck(req: Request): boolean {
  const requestedWith = String(req.headers['x-requested-with'] || '').trim();
  if (requestedWith) return true;

  const origin = String(req.headers.origin || '').trim();
  if (!origin) return false;
  try {
    const originHost = new URL(origin).hostname.toLowerCase();
    const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
    const rawHost = forwardedHost || String(req.headers.host || '').trim();
    const expectedHost = rawHost.split(':')[0].toLowerCase();
    return Boolean(originHost && expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const extracted = extractSessionToken(req);
  if (!extracted) {
    res.status(401).json({ message: 'Autentikasi admin diperlukan.' });
    return;
  }
  if (
    extracted.source === 'cookie' &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase()) &&
    !passesCookieCsrfCheck(req)
  ) {
    res.status(403).json({ message: 'Permintaan lintas-situs tidak diizinkan.' });
    return;
  }
  const payload = verifyPersistentSession(extracted.token);
  if (!payload) {
    res.status(401).json({ message: 'Sesi admin telah berakhir atau token tidak valid.' });
    return;
  }
  req.adminUser = payload;
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const uploadsDir = getUploadsBaseDir();
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use(
    '/uploads',
    express.static(uploadsDir, {
      dotfiles: 'deny',
      index: false,
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=604800');
      },
    })
  );

  const api = express.Router();

  /* ---------- PUBLIC ENDPOINTS ---------- */
  api.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'LBH Ansor Tangerang Selatan API',
      runtime: 'Express + Vite (Kontrak API selaras Laravel 12+)',
      version: 'v1',
    });
  });

  api.get('/public/bootstrap', (_req, res) => {
    res.json(store.getPublicBootstrap());
  });

  api.post('/consultations', (req, res) => {
    const ip = req.ip || 'unknown';
    const rate = consultationLimiter.consume(`cons:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      res.status(429).json({
        message: 'Terlalu banyak pengiriman permohonan dalam waktu singkat. Silakan coba kembali sebentar lagi.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const input = {
      fullName: typeof body.fullName === 'string' ? body.fullName : '',
      whatsapp: typeof body.whatsapp === 'string' ? body.whatsapp : '',
      email: typeof body.email === 'string' ? body.email : '',
      category: typeof body.category === 'string' ? body.category : '',
      subject: typeof body.subject === 'string' ? body.subject : '',
      description: typeof body.description === 'string' ? body.description : '',
      privacyAccepted: Boolean(body.privacyAccepted),
    };

    const validation = validateConsultationForm(input);
    if (!validation.isValid) {
      res.status(422).json({
        message: 'Data formulir belum memenuhi ketentuan validasi.',
        errors: validation.errors,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    let createdRecord: ConsultationRequest | null = null;

    store.mutate((draft) => {
      const registrationNumber = generateRegistrationNumber(draft.consultations.length);
      createdRecord = {
        id: `cons-${Date.now()}`,
        registrationNumber,
        fullName: sanitizeText(input.fullName),
        whatsapp: sanitizeText(input.whatsapp).replace(/[\s\-()]/g, ''),
        email: sanitizeText(input.email).toLowerCase(),
        category: sanitizeText(input.category),
        subject: sanitizeText(input.subject),
        description: sanitizeMultilineText(input.description),
        privacyAccepted: true,
        submittedAt: nowIso,
        status: 'Baru Masuk',
        internalNotes: '',
        history: [
          {
            id: `log-${Date.now()}`,
            status: 'Baru Masuk',
            note: 'Permohonan dicatat melalui endpoint resmi API website.',
            updatedBy: 'Pemohon (Portal Publik)',
            updatedAt: nowIso,
          },
        ],
      };
      draft.consultations.unshift(createdRecord);
      store.appendLog(draft, 'Portal Publik', 'Permohonan konsultasi baru masuk', registrationNumber);
    });

    if (!createdRecord) {
      res.status(500).json({ message: 'Gagal menyimpan permohonan.' });
      return;
    }

    const result = createdRecord as ConsultationRequest;
    res.status(201).json({
      registrationNumber: result.registrationNumber,
      submittedAt: result.submittedAt,
      status: result.status,
      message: 'Permohonan konsultasi berhasil dikirim dan dicatat.',
    });
  });

  /* ---------- AUTH ENDPOINTS ---------- */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  api.use('/auth', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Vary', 'Cookie, Authorization');
    next();
  });

  api.get('/auth/status', (req, res) => {
    const state = store.getState();
    const envManaged = isEnvPasscodeSet();
    const configured = envManaged || Boolean(state.adminPasswordHash && state.adminEmail);
    const extracted = extractSessionToken(req);
    const payload = extracted ? verifyPersistentSession(extracted.token) : null;
    const user = payload
      ? {
          id: payload.sub,
          name: payload.name,
          email: payload.email || state.adminEmail || '',
          role: payload.role,
        }
      : null;
    res.json({ configured, envManaged, user });
  });

  api.post('/auth/setup', async (req, res) => {
    const ip = req.ip || 'unknown';
    const rate = authLimiter.consume(`setup:${ip}`);
    if (!rate.allowed) {
      res.status(429).json({ message: 'Terlalu banyak percobaan. Silakan coba kembali.' });
      return;
    }

    const state = store.getState();
    if (isEnvPasscodeSet() || (state.adminPasswordHash && state.adminEmail)) {
      res.status(409).json({
        message: 'Akun admin sudah dikonfigurasi. Silakan masuk melalui formulir login.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? sanitizeText(body.name) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const passwordConfirmation =
      typeof body.passwordConfirmation === 'string' ? body.passwordConfirmation : '';

    if (!name) {
      res.status(422).json({ message: 'Nama lengkap administrator wajib diisi.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(422).json({ message: 'Format email administrator tidak valid.' });
      return;
    }
    if (password.length < 8) {
      res.status(422).json({ message: 'Kata sandi admin minimal terdiri dari 8 karakter.' });
      return;
    }
    if (password !== passwordConfirmation) {
      res.status(422).json({ message: 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    const hashed = await hashPassword(password);
    store.mutate((draft) => {
      draft.adminName = name;
      draft.adminEmail = email;
      draft.adminPasswordHash = hashed;
      draft.users = [
        {
          id: 'usr-1',
          name,
          email,
          role: 'Super Admin',
          status: 'Aktif',
          lastLogin: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' WIB',
        },
        ...draft.users.filter((u) => u.id !== 'usr-1' && u.email.toLowerCase() !== email),
      ];
      store.appendLog(draft, name, 'Aktivasi awal akun Super Admin CMS', email);
    });

    const user = { id: 'usr-1', name, email, role: 'Super Admin' };
    const token = issuePersistentSession(user);
    setSessionCookie(res, req, token);
    res.status(201).json({ token, user });
  });

  api.post('/auth/login', async (req, res) => {
    const ip = req.ip || 'unknown';
    const rate = authLimiter.consume(`login:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      res.status(429).json({ message: 'Terlalu banyak percobaan login. Silakan tunggu sebentar.' });
      return;
    }

    const state = store.getState();
    const envManaged = isEnvPasscodeSet();
    if (!envManaged && (!state.adminPasswordHash || !state.adminEmail)) {
      res.status(409).json({
        message: 'Admin CMS belum diaktivasi. Silakan buat akun admin awal terlebih dahulu.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const rawIdentifier =
      (typeof body.identifier === 'string' && body.identifier.trim()) ||
      (typeof body.username === 'string' && body.username.trim()) ||
      (typeof body.email === 'string' && body.email.trim()) ||
      '';
    const identifier = rawIdentifier.toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!identifier || identifier.length > 150 || !password) {
      res.status(422).json({ message: 'Email atau username dan kata sandi wajib diisi.' });
      return;
    }

    const expectedEmail = (
      process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
      state.adminEmail?.trim().toLowerCase() ||
      ''
    );
    const expectedUsername = process.env.ADMIN_USERNAME?.trim().toLowerCase() || '';
    const expectedName = state.adminName?.trim().toLowerCase() || '';
    const allowedIdentifiers = new Set(
      [expectedEmail, expectedUsername, expectedName].filter(Boolean)
    );

    const identifierMatches =
      allowedIdentifiers.size > 0 ? allowedIdentifiers.has(identifier) : envManaged;
    const valid = identifierMatches && (await verifyAdminPasscode(password, state.adminPasswordHash));
    if (!valid) {
      res.status(401).json({ message: 'Email/username atau kata sandi tidak valid.' });
      return;
    }

    const name = state.adminName || 'Administrator CMS';
    const resolvedEmail = expectedEmail || (EMAIL_REGEX.test(identifier) ? identifier : '');
    const user = { id: 'usr-1', name, email: resolvedEmail, role: 'Super Admin' };
    const token = issuePersistentSession(user);
    setSessionCookie(res, req, token);
    res.json({ token, user });
  });

  api.get('/auth/me', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    const state = store.getState();
    const payload = req.adminUser!;
    res.json({
      user: {
        id: payload.sub,
        name: payload.name,
        email: payload.email || state.adminEmail || '',
        role: payload.role,
      },
    });
  });

  api.post('/auth/logout', requireAdminAuth, (req, res) => {
    const extracted = extractSessionToken(req);
    if (extracted?.token) {
      revokePersistentSession(extracted.token);
    }
    clearSessionCookie(res, req);
    res.json({ message: 'Sesi admin berhasil diakhiri.' });
  });

  /* ---------- PROTECTED ADMIN CMS ROUTES ---------- */
  const admin = express.Router();
  admin.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Vary', 'Cookie, Authorization');
    next();
  });
  admin.use(requireAdminAuth);

  admin.get('/bootstrap', (_req, res) => {
    res.json(store.getAdminBootstrap());
  });

  admin.put('/profile', (req: AuthenticatedRequest, res) => {
    const payload = req.body as OrganizationProfile;
    if (!payload || typeof payload.name !== 'string' || !payload.name.trim()) {
      res.status(422).json({ message: 'Nama organisasi wajib diisi.' });
      return;
    }
    const nextDb = store.mutate((draft) => {
      draft.profile = payload;
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Memperbarui profil organisasi', payload.name);
    });
    res.json({ profile: nextDb.profile, logs: nextDb.logs });
  });

  admin.post('/services', (req: AuthenticatedRequest, res) => {
    const payload = req.body as LegalService;
    if (!payload || typeof payload.name !== 'string' || !payload.name.trim()) {
      res.status(422).json({ message: 'Nama layanan wajib diisi.' });
      return;
    }
    const nextDb = store.mutate((draft) => {
      const normalized: LegalService = {
        ...payload,
        id: payload.id || `srv-${Date.now()}`,
        slug: payload.slug || slugify(payload.name),
      };
      const exists = draft.services.some((s) => s.id === normalized.id);
      draft.services = exists
        ? draft.services.map((s) => (s.id === normalized.id ? normalized : s))
        : [...draft.services, normalized];
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        exists ? 'Mengubah layanan hukum' : 'Menambahkan layanan hukum',
        normalized.name
      );
    });
    res.status(201).json({ services: nextDb.services, logs: nextDb.logs });
  });

  admin.put('/services/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const payload = req.body as LegalService;
    const nextDb = store.mutate((draft) => {
      const exists = draft.services.some((s) => s.id === id);
      const updated: LegalService = {
        ...payload,
        id,
        slug: payload.slug || slugify(payload.name),
      };
      draft.services = exists
        ? draft.services.map((s) => (s.id === id ? updated : s))
        : [...draft.services, updated];
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Mengubah layanan hukum', updated.name);
    });
    res.json({ services: nextDb.services, logs: nextDb.logs });
  });

  admin.patch('/services/:id/toggle', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const nextDb = store.mutate((draft) => {
      const target = draft.services.find((s) => s.id === id);
      if (!target) return;
      target.isActive = !target.isActive;
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        target.isActive ? 'Mengaktifkan layanan hukum' : 'Menonaktifkan layanan hukum',
        target.name
      );
    });
    res.json({ services: nextDb.services, logs: nextDb.logs });
  });

  admin.delete('/services/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const nextDb = store.mutate((draft) => {
      const target = draft.services.find((s) => s.id === id);
      draft.services = draft.services.filter((s) => s.id !== id);
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menghapus layanan hukum', target?.name || id);
    });
    res.json({ services: nextDb.services, logs: nextDb.logs });
  });

  admin.post('/team', (req: AuthenticatedRequest, res) => {
    const payload = req.body as TeamMember;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.name !== 'string' || payload.name.trim().length < 2) {
      errors.name = ['Nama anggota tim minimal 2 karakter.'];
    }
    if (!payload || typeof payload.role !== 'string' || !payload.role.trim()) {
      errors.role = ['Jabatan wajib diisi.'];
    }
    if (payload?.photoUrl && !isSafeImageUrl(payload.photoUrl)) {
      errors.photoUrl = ['URL/path foto tidak valid.'];
    }
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }

    let previousPhotoUrl = '';
    const nextDb = store.mutate((draft) => {
      const normalized: TeamMember = {
        ...payload,
        id: payload.id || `team-${Date.now()}`,
        slug: payload.slug || slugify(payload.name),
        name: sanitizeText(payload.name),
        role: sanitizeText(payload.role),
        photoUrl: (payload.photoUrl || '').trim(),
      };
      const existing = draft.team.find((t) => t.id === normalized.id);
      if (existing) previousPhotoUrl = existing.photoUrl;
      draft.team = existing
        ? draft.team.map((t) => (t.id === normalized.id ? normalized : t))
        : [...draft.team, normalized];
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        existing ? 'Mengubah profil tim' : 'Menambahkan anggota tim',
        normalized.name
      );
    });

    if (
      previousPhotoUrl &&
      previousPhotoUrl !== (payload.photoUrl || '').trim() &&
      !store.isImageUrlReferenced(previousPhotoUrl, nextDb)
    ) {
      deleteLocalUploadFile(previousPhotoUrl);
    }

    res.status(201).json({ team: nextDb.team, logs: nextDb.logs });
  });

  admin.put('/team/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const payload = req.body as TeamMember;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.name !== 'string' || payload.name.trim().length < 2) {
      errors.name = ['Nama anggota tim minimal 2 karakter.'];
    }
    if (!payload || typeof payload.role !== 'string' || !payload.role.trim()) {
      errors.role = ['Jabatan wajib diisi.'];
    }
    if (payload?.photoUrl && !isSafeImageUrl(payload.photoUrl)) {
      errors.photoUrl = ['URL/path foto tidak valid.'];
    }
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }

    let previousPhotoUrl = '';
    let found = false;
    const nextDb = store.mutate((draft) => {
      const existing = draft.team.find((t) => t.id === id);
      if (!existing) return;
      found = true;
      previousPhotoUrl = existing.photoUrl;
      draft.team = draft.team.map((t) =>
        t.id === id
          ? {
              ...payload,
              id,
              name: sanitizeText(payload.name),
              role: sanitizeText(payload.role),
              photoUrl: (payload.photoUrl || '').trim(),
            }
          : t
      );
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Mengubah profil tim', payload.name);
    });

    if (!found) {
      res.status(404).json({ message: 'Data anggota tim tidak ditemukan.' });
      return;
    }

    if (
      previousPhotoUrl &&
      previousPhotoUrl !== (payload.photoUrl || '').trim() &&
      !store.isImageUrlReferenced(previousPhotoUrl, nextDb)
    ) {
      deleteLocalUploadFile(previousPhotoUrl);
    }

    res.json({ team: nextDb.team, logs: nextDb.logs });
  });

  admin.delete('/team/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    let removedPhotoUrl = '';
    const nextDb = store.mutate((draft) => {
      const target = draft.team.find((t) => t.id === id);
      removedPhotoUrl = target?.photoUrl || '';
      draft.team = draft.team.filter((t) => t.id !== id);
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menghapus anggota tim', target?.name || id);
    });
    if (removedPhotoUrl && !store.isImageUrlReferenced(removedPhotoUrl, nextDb)) {
      deleteLocalUploadFile(removedPhotoUrl);
    }
    res.json({ team: nextDb.team, logs: nextDb.logs });
  });

  admin.post('/activities', (req: AuthenticatedRequest, res) => {
    const payload = req.body as ActivityItem;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.title !== 'string' || payload.title.trim().length < 3) {
      errors.title = ['Judul kegiatan minimal 3 karakter.'];
    }
    if (!payload || typeof payload.date !== 'string' || !payload.date.trim()) {
      errors.date = ['Tanggal kegiatan wajib diisi.'];
    }
    if (!payload || typeof payload.location !== 'string' || !payload.location.trim()) {
      errors.location = ['Lokasi kegiatan wajib diisi.'];
    }
    if (!payload?.imageUrl || !isSafeImageUrl(payload.imageUrl)) {
      errors.imageUrl = ['Unggah gambar utama kegiatan terlebih dahulu.'];
    }
    const cleanGallery = Array.isArray(payload?.galleryUrls)
      ? payload.galleryUrls.filter((u) => typeof u === 'string' && isSafeImageUrl(u))
      : [];
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }

    let previousUrls: string[] = [];
    const nextDb = store.mutate((draft) => {
      const normalized: ActivityItem = {
        ...payload,
        id: payload.id || `act-${Date.now()}`,
        slug: payload.slug || slugify(payload.title),
        title: sanitizeText(payload.title),
        location: sanitizeText(payload.location),
        imageUrl: payload.imageUrl.trim(),
        galleryUrls: cleanGallery,
      };
      const existing = draft.activities.find((a) => a.id === normalized.id);
      if (existing) {
        previousUrls = [existing.imageUrl, ...(existing.galleryUrls || [])].filter(Boolean);
      }
      draft.activities = existing
        ? draft.activities.map((a) => (a.id === normalized.id ? normalized : a))
        : [normalized, ...draft.activities];
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        existing ? 'Memperbarui kegiatan' : 'Menambahkan kegiatan',
        normalized.title
      );
    });

    const retained = new Set([payload.imageUrl.trim(), ...cleanGallery]);
    for (const oldUrl of previousUrls) {
      if (!retained.has(oldUrl) && !store.isImageUrlReferenced(oldUrl, nextDb)) {
        deleteLocalUploadFile(oldUrl);
      }
    }

    res.status(201).json({ activities: nextDb.activities, logs: nextDb.logs });
  });

  admin.put('/activities/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const payload = req.body as ActivityItem;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.title !== 'string' || payload.title.trim().length < 3) {
      errors.title = ['Judul kegiatan minimal 3 karakter.'];
    }
    if (!payload || typeof payload.date !== 'string' || !payload.date.trim()) {
      errors.date = ['Tanggal kegiatan wajib diisi.'];
    }
    if (!payload || typeof payload.location !== 'string' || !payload.location.trim()) {
      errors.location = ['Lokasi kegiatan wajib diisi.'];
    }
    if (!payload?.imageUrl || !isSafeImageUrl(payload.imageUrl)) {
      errors.imageUrl = ['Unggah gambar utama kegiatan terlebih dahulu.'];
    }
    const cleanGallery = Array.isArray(payload?.galleryUrls)
      ? payload.galleryUrls.filter((u) => typeof u === 'string' && isSafeImageUrl(u))
      : [];
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }

    let previousUrls: string[] = [];
    let found = false;
    const nextDb = store.mutate((draft) => {
      const existing = draft.activities.find((a) => a.id === id);
      if (!existing) return;
      found = true;
      previousUrls = [existing.imageUrl, ...(existing.galleryUrls || [])].filter(Boolean);
      draft.activities = draft.activities.map((a) =>
        a.id === id
          ? {
              ...payload,
              id,
              title: sanitizeText(payload.title),
              location: sanitizeText(payload.location),
              imageUrl: payload.imageUrl.trim(),
              galleryUrls: cleanGallery,
            }
          : a
      );
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Memperbarui kegiatan', payload.title);
    });

    if (!found) {
      res.status(404).json({ message: 'Data kegiatan tidak ditemukan.' });
      return;
    }

    const retained = new Set([payload.imageUrl.trim(), ...cleanGallery]);
    for (const oldUrl of previousUrls) {
      if (!retained.has(oldUrl) && !store.isImageUrlReferenced(oldUrl, nextDb)) {
        deleteLocalUploadFile(oldUrl);
      }
    }

    res.json({ activities: nextDb.activities, logs: nextDb.logs });
  });

  admin.delete('/activities/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    let removedUrls: string[] = [];
    const nextDb = store.mutate((draft) => {
      const target = draft.activities.find((a) => a.id === id);
      if (target) {
        removedUrls = [target.imageUrl, ...(target.galleryUrls || [])].filter(Boolean);
      }
      draft.activities = draft.activities.filter((a) => a.id !== id);
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menghapus dokumentasi kegiatan', target?.title || id);
    });
    for (const oldUrl of removedUrls) {
      if (!store.isImageUrlReferenced(oldUrl, nextDb)) {
        deleteLocalUploadFile(oldUrl);
      }
    }
    res.json({ activities: nextDb.activities, logs: nextDb.logs });
  });

  admin.post('/article-categories', (req: AuthenticatedRequest, res) => {
    const payload = req.body as ArticleCategory;
    const nextDb = store.mutate((draft) => {
      const normalized: ArticleCategory = {
        ...payload,
        id: payload.id || `cat-${Date.now()}`,
        slug: payload.slug || slugify(payload.name),
      };
      const exists = draft.articleCategories.some((c) => c.id === normalized.id);
      draft.articleCategories = exists
        ? draft.articleCategories.map((c) => (c.id === normalized.id ? normalized : c))
        : [...draft.articleCategories, normalized];
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        exists ? 'Mengubah kategori artikel' : 'Menambahkan kategori artikel',
        normalized.name
      );
    });
    res.status(201).json({ articleCategories: nextDb.articleCategories, logs: nextDb.logs });
  });

  admin.put('/article-categories/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const payload = req.body as ArticleCategory;
    const nextDb = store.mutate((draft) => {
      const normalized: ArticleCategory = {
        ...payload,
        id,
        slug: payload.slug || slugify(payload.name),
      };
      draft.articleCategories = draft.articleCategories.map((c) =>
        c.id === id ? normalized : c
      );
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Mengubah kategori artikel', normalized.name);
    });
    res.json({ articleCategories: nextDb.articleCategories, logs: nextDb.logs });
  });

  admin.delete('/article-categories/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const nextDb = store.mutate((draft) => {
      const target = draft.articleCategories.find((c) => c.id === id);
      draft.articleCategories = draft.articleCategories.filter((c) => c.id !== id);
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menghapus kategori artikel', target?.name || id);
    });
    res.json({ articleCategories: nextDb.articleCategories, logs: nextDb.logs });
  });

  admin.post('/articles', (req: AuthenticatedRequest, res) => {
    const payload = req.body as ArticleItem;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.title !== 'string' || payload.title.trim().length < 5) {
      errors.title = ['Judul artikel minimal 5 karakter.'];
    }
    if (!payload || typeof payload.summary !== 'string' || payload.summary.trim().length < 10) {
      errors.summary = ['Ringkasan artikel minimal 10 karakter.'];
    }
    if (!payload?.imageUrl || !isSafeImageUrl(payload.imageUrl)) {
      errors.imageUrl = ['Unggah gambar utama (thumbnail) artikel terlebih dahulu.'];
    }
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }

    let previousImageUrl = '';
    const nextDb = store.mutate((draft) => {
      const normalized: ArticleItem = {
        ...payload,
        id: payload.id || `art-${Date.now()}`,
        slug: payload.slug || slugify(payload.title),
        title: sanitizeText(payload.title),
        imageUrl: payload.imageUrl.trim(),
      };
      const existing = draft.articles.find((a) => a.id === normalized.id);
      if (existing) previousImageUrl = existing.imageUrl;
      draft.articles = existing
        ? draft.articles.map((a) => (a.id === normalized.id ? normalized : a))
        : [normalized, ...draft.articles];
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        existing ? 'Memperbarui artikel' : 'Menerbitkan artikel baru',
        normalized.title
      );
    });

    if (
      previousImageUrl &&
      previousImageUrl !== payload.imageUrl.trim() &&
      !store.isImageUrlReferenced(previousImageUrl, nextDb)
    ) {
      deleteLocalUploadFile(previousImageUrl);
    }

    res.status(201).json({ articles: nextDb.articles, logs: nextDb.logs });
  });

  admin.put('/articles/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const payload = req.body as ArticleItem;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.title !== 'string' || payload.title.trim().length < 5) {
      errors.title = ['Judul artikel minimal 5 karakter.'];
    }
    if (!payload || typeof payload.summary !== 'string' || payload.summary.trim().length < 10) {
      errors.summary = ['Ringkasan artikel minimal 10 karakter.'];
    }
    if (!payload?.imageUrl || !isSafeImageUrl(payload.imageUrl)) {
      errors.imageUrl = ['Unggah gambar utama (thumbnail) artikel terlebih dahulu.'];
    }
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }

    let previousImageUrl = '';
    let found = false;
    const nextDb = store.mutate((draft) => {
      const existing = draft.articles.find((a) => a.id === id);
      if (!existing) return;
      found = true;
      previousImageUrl = existing.imageUrl;
      draft.articles = draft.articles.map((a) =>
        a.id === id
          ? {
              ...payload,
              id,
              title: sanitizeText(payload.title),
              imageUrl: payload.imageUrl.trim(),
            }
          : a
      );
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Memperbarui artikel', payload.title);
    });

    if (!found) {
      res.status(404).json({ message: 'Artikel tidak ditemukan.' });
      return;
    }

    if (
      previousImageUrl &&
      previousImageUrl !== payload.imageUrl.trim() &&
      !store.isImageUrlReferenced(previousImageUrl, nextDb)
    ) {
      deleteLocalUploadFile(previousImageUrl);
    }

    res.json({ articles: nextDb.articles, logs: nextDb.logs });
  });

  admin.delete('/articles/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    let removedImageUrl = '';
    const nextDb = store.mutate((draft) => {
      const target = draft.articles.find((a) => a.id === id);
      removedImageUrl = target?.imageUrl || '';
      draft.articles = draft.articles.filter((a) => a.id !== id);
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menghapus artikel', target?.title || id);
    });
    if (removedImageUrl && !store.isImageUrlReferenced(removedImageUrl, nextDb)) {
      deleteLocalUploadFile(removedImageUrl);
    }
    res.json({ articles: nextDb.articles, logs: nextDb.logs });
  });

  admin.patch('/consultations/:id/status', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const body = req.body as {
      status?: ConsultationStatus;
      internalNotes?: string;
      logNote?: string;
    };

    if (!body.status || !CONSULTATION_STATUS_LIST.includes(body.status)) {
      res.status(422).json({ message: 'Status konsultasi tidak valid.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let found = false;
    const nextDb = store.mutate((draft) => {
      const target = draft.consultations.find((c) => c.id === id);
      if (!target) return;
      found = true;
      target.status = body.status!;
      target.internalNotes = sanitizeMultilineText(body.internalNotes ?? '');
      target.history = [
        {
          id: `log-${Date.now()}`,
          status: body.status!,
          note: sanitizeText(body.logNote ?? '') || `Status diperbarui menjadi ${body.status}.`,
          updatedBy: req.adminUser?.name || 'Administrator CMS',
          updatedAt: nowIso,
        },
        ...target.history,
      ];
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        `Mengubah status konsultasi ${target.registrationNumber}`,
        `Status: ${body.status}`
      );
    });

    if (!found) {
      res.status(404).json({ message: 'Permohonan konsultasi tidak ditemukan.' });
      return;
    }

    res.json({ consultations: nextDb.consultations, logs: nextDb.logs });
  });

  admin.delete('/consultations/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const nextDb = store.mutate((draft) => {
      const target = draft.consultations.find((c) => c.id === id);
      draft.consultations = draft.consultations.filter((c) => c.id !== id);
      store.appendLog(
        draft,
        req.adminUser?.name || 'Admin',
        'Menghapus arsip konsultasi',
        target?.registrationNumber || id
      );
    });
    res.json({ consultations: nextDb.consultations, logs: nextDb.logs });
  });

  admin.post('/uploads', async (req: AuthenticatedRequest, res) => {
    const parsed = await readMultipartRequest(req);
    if (!parsed.ok) {
      res.status(parsed.status).json({ message: parsed.message });
      return;
    }

    const file = parsed.data.files.find((f) => f.fieldName === 'image') || parsed.data.files[0];
    if (!file) {
      res.status(422).json({ message: 'Pilih file gambar untuk diunggah.' });
      return;
    }

    const stored = saveValidatedImageToDisk(file, parsed.data.fields.folder);
    if (!stored.ok) {
      res.status(stored.status).json({ message: stored.message });
      return;
    }

    res.status(201).json(stored.info);
  });

  admin.delete('/uploads', (req: AuthenticatedRequest, res) => {
    const body = req.body as { url?: string };
    const url = typeof body?.url === 'string' ? body.url.trim() : '';
    if (!url) {
      res.status(422).json({ message: 'Path file gambar wajib disertakan.' });
      return;
    }
    if (store.isImageUrlReferenced(url)) {
      res.json({ deleted: false, reason: 'File masih digunakan oleh konten lain.' });
      return;
    }
    const deleted = deleteLocalUploadFile(url);
    res.json({ deleted });
  });

  admin.post('/media', (req: AuthenticatedRequest, res) => {
    const payload = req.body as MediaAsset;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.title !== 'string' || !payload.title.trim()) {
      errors.title = ['Judul dokumentasi wajib diisi.'];
    }
    if (!payload?.url || !isSafeImageUrl(payload.url)) {
      errors.url = ['Unggah file gambar yang valid terlebih dahulu.'];
    }
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }
    const nextDb = store.mutate((draft) => {
      const normalized: MediaAsset = {
        ...payload,
        id: payload.id || `med-${Date.now()}`,
        title: sanitizeText(payload.title),
        url: payload.url.trim(),
        category: sanitizeText(payload.category || 'Kegiatan'),
        caption: sanitizeText(payload.caption || payload.title),
        uploadedAt: payload.uploadedAt || new Date().toISOString().slice(0, 10),
      };
      draft.media = [normalized, ...draft.media];
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menambahkan aset media', normalized.title);
    });
    res.status(201).json({ media: nextDb.media, logs: nextDb.logs });
  });

  admin.put('/media/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const payload = req.body as MediaAsset;
    const errors: Record<string, string[]> = {};
    if (!payload || typeof payload.title !== 'string' || !payload.title.trim()) {
      errors.title = ['Judul dokumentasi wajib diisi.'];
    }
    if (!payload?.url || !isSafeImageUrl(payload.url)) {
      errors.url = ['Unggah file gambar yang valid terlebih dahulu.'];
    }
    if (Object.keys(errors).length > 0) {
      res.status(422).json({ message: Object.values(errors)[0][0], errors });
      return;
    }

    let previousUrl = '';
    let found = false;
    const nextDb = store.mutate((draft) => {
      const existing = draft.media.find((m) => m.id === id);
      if (!existing) return;
      found = true;
      previousUrl = existing.url;
      draft.media = draft.media.map((m) =>
        m.id === id
          ? {
              ...m,
              title: sanitizeText(payload.title),
              url: payload.url.trim(),
              category: sanitizeText(payload.category || m.category),
              caption: sanitizeText(payload.caption || payload.title),
              fileName: payload.fileName ?? m.fileName,
              fileSize: payload.fileSize ?? m.fileSize,
              mimeType: payload.mimeType ?? m.mimeType,
            }
          : m
      );
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Memperbarui aset media', payload.title);
    });

    if (!found) {
      res.status(404).json({ message: 'Aset media tidak ditemukan.' });
      return;
    }

    if (previousUrl && previousUrl !== payload.url.trim() && !store.isImageUrlReferenced(previousUrl, nextDb)) {
      deleteLocalUploadFile(previousUrl);
    }

    res.json({ media: nextDb.media, logs: nextDb.logs });
  });

  admin.delete('/media/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    let removedUrl = '';
    const nextDb = store.mutate((draft) => {
      const target = draft.media.find((m) => m.id === id);
      removedUrl = target?.url || '';
      draft.media = draft.media.filter((m) => m.id !== id);
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menghapus aset media', target?.title || id);
    });
    if (removedUrl && !store.isImageUrlReferenced(removedUrl, nextDb)) {
      deleteLocalUploadFile(removedUrl);
    }
    res.json({ media: nextDb.media, logs: nextDb.logs });
  });

  admin.put('/contact', (req: AuthenticatedRequest, res) => {
    const payload = req.body as ContactInfo;
    const nextDb = store.mutate((draft) => {
      draft.contact = payload;
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Memperbarui informasi kontak', payload.email);
    });
    res.json({ contact: nextDb.contact, logs: nextDb.logs });
  });

  admin.put('/settings', (req: AuthenticatedRequest, res) => {
    const payload = req.body as WebsiteSettings;
    const nextDb = store.mutate((draft) => {
      draft.settings = payload;
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Memperbarui pengaturan website', payload.siteTitle);
    });
    res.json({ settings: nextDb.settings, logs: nextDb.logs });
  });

  admin.post('/users', (req: AuthenticatedRequest, res) => {
    const body = req.body as Partial<AdminUser> & { password?: string };
    const name = typeof body.name === 'string' ? sanitizeText(body.name) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!name || !EMAIL_REGEX.test(email)) {
      res.status(422).json({ message: 'Nama lengkap dan email valid wajib diisi.' });
      return;
    }
    if (password.length < 10) {
      res.status(422).json({ message: 'Kata sandi pengguna baru minimal 10 karakter.' });
      return;
    }
    const existingDuplicate = store
      .getState()
      .users.some((u) => u.email.toLowerCase() === email);
    if (existingDuplicate) {
      res.status(422).json({ message: 'Email tersebut sudah terdaftar.' });
      return;
    }

    const nextDb = store.mutate((draft) => {
      const normalized: AdminUser = {
        id: body.id || `usr-${Date.now()}`,
        name,
        email,
        role: body.role || 'Editor Konten',
        status: body.status || 'Aktif',
        lastLogin: '-',
      };
      draft.users = [...draft.users, normalized];
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menambahkan akun admin', normalized.email);
    });
    res.status(201).json({ users: nextDb.users, logs: nextDb.logs });
  });

  admin.put('/users/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const body = req.body as Partial<AdminUser> & { password?: string };
    const name = typeof body.name === 'string' ? sanitizeText(body.name) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!name || !EMAIL_REGEX.test(email)) {
      res.status(422).json({ message: 'Nama lengkap dan email valid wajib diisi.' });
      return;
    }
    if (body.password && body.password.length > 0 && body.password.length < 10) {
      res.status(422).json({ message: 'Kata sandi minimal 10 karakter.' });
      return;
    }
    const nextDb = store.mutate((draft) => {
      draft.users = draft.users.map((u) =>
        u.id === id
          ? {
              ...u,
              name,
              email,
              role: body.role || u.role,
              status: body.status || u.status,
            }
          : u
      );
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Mengubah akun admin', email);
    });
    res.json({ users: nextDb.users, logs: nextDb.logs });
  });

  admin.delete('/users/:id', (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const nextDb = store.mutate((draft) => {
      const target = draft.users.find((u) => u.id === id);
      draft.users = draft.users.filter((u) => u.id !== id);
      store.appendLog(draft, req.adminUser?.name || 'Admin', 'Menghapus akun admin', target?.email || id);
    });
    res.json({ users: nextDb.users, logs: nextDb.logs });
  });

  admin.post('/reset-demo', (_req, res) => {
    const resetState = store.resetDemoDataPreservingAuth();
    res.json(resetState);
  });

  api.use('/admin', admin);
  app.use('/api/v1', api);

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LBH Ansor Tangsel server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
