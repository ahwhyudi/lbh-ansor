import crypto from 'node:crypto';

export interface AdminTokenPayload {
  sub: string;
  name: string;
  email?: string;
  role: string;
  jti: string;
  iat: number;
  exp: number;
}

const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32);

function getSigningSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return crypto.createHash('sha256').update(configured, 'utf8').digest();
  }
  return EPHEMERAL_FALLBACK_SECRET;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derived = await new Promise<Buffer>((resolve, reject) => {
      crypto.scrypt(password, salt, 64, (err, key) => {
        if (err) reject(err);
        else resolve(key);
      });
    });
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function isEnvPasscodeSet(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

export async function verifyAdminPasscode(
  candidate: string,
  storedHash: string | null
): Promise<boolean> {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    const candidateDigest = crypto.createHash('sha256').update(candidate, 'utf8').digest();
    const expectedDigest = crypto.createHash('sha256').update(envPasscode, 'utf8').digest();
    return crypto.timingSafeEqual(candidateDigest, expectedDigest);
  }
  if (!storedHash) return false;
  return verifyPassword(candidate, storedHash);
}

export class TokenManager {
  private revokedJtis = new Set<string>();

  issue(
    subject: { id: string; name: string; email?: string; role: string },
    ttlSeconds = 8 * 60 * 60
  ): string {
    const now = Math.floor(Date.now() / 1000);
    const payload: AdminTokenPayload = {
      sub: subject.id,
      name: subject.name,
      email: subject.email,
      role: subject.role,
      jti: crypto.randomUUID(),
      iat: now,
      exp: now + ttlSeconds,
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(encoded)
      .digest('base64url');
    return `${encoded}.${sig}`;
  }

  verify(token: string): AdminTokenPayload | null {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, providedSig] = parts;
    if (!encoded || !providedSig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(encoded)
      .digest('base64url');

    const providedBuf = Buffer.from(providedSig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (providedBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

    try {
      const parsed = JSON.parse(
        Buffer.from(encoded, 'base64url').toString('utf8')
      ) as AdminTokenPayload;
      const now = Math.floor(Date.now() / 1000);
      if (!parsed.exp || parsed.exp < now) return null;
      if (!parsed.jti || this.revokedJtis.has(parsed.jti)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  revoke(token: string): void {
    const payload = this.verify(token);
    if (payload?.jti) {
      this.revokedJtis.add(payload.jti);
    }
  }
}

export class SlidingWindowRateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  consume(key: string, nowMs = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
    const cutoff = nowMs - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0] ?? nowMs;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - nowMs) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, retryAfterSeconds };
    }

    recent.push(nowMs);
    this.hits.set(key, recent);
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

export function generateOpaqueSessionToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken, 'utf8').digest('hex');
}
