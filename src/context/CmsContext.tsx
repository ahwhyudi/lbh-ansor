import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ARTICLE_CATEGORIES,
  INITIAL_ARTICLES,
  INITIAL_CONTACT,
  INITIAL_PROFILE,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_TEAM,
} from '../data/seedData';
import type {
  ActivityItem,
  AdminActivityLog,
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
} from '../types/cms';
import type { ConsultationFormInput } from '../utils/validation';

interface CmsState {
  profile: OrganizationProfile;
  services: LegalService[];
  team: TeamMember[];
  activities: ActivityItem[];
  articleCategories: ArticleCategory[];
  articles: ArticleItem[];
  consultations: ConsultationRequest[];
  media: MediaAsset[];
  contact: ContactInfo;
  settings: WebsiteSettings;
  users: AdminUser[];
  logs: AdminActivityLog[];
}

export interface AuthStatusState {
  configured: boolean;
  envManaged: boolean;
  checked: boolean;
}

export interface AuthenticatedAdminUser {
  id: string;
  name: string;
  email?: string;
  role: string;
}

export type AdminUserInput = AdminUser & { password?: string };

export interface ActionResult {
  ok: boolean;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface UploadedImageMeta {
  url: string;
  path: string;
  originalName: string;
  mimeType: string;
  size: number;
  folder: 'media' | 'articles' | 'activities' | 'team';
  uploadedAt: string;
}

export interface UploadResult extends ActionResult {
  data?: UploadedImageMeta;
}

export interface ConsultationSubmissionResult {
  registrationNumber: string;
  submittedAt: string;
  status: ConsultationStatus;
  message: string;
}

interface CmsContextValue extends CmsState {
  isBootstrapping: boolean;
  authStatus: AuthStatusState;
  isAdminAuthenticated: boolean;
  adminUser: AuthenticatedAdminUser | null;
  setupAdminAccount: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => Promise<ActionResult>;
  loginAdmin: (identifier: string, password: string) => Promise<ActionResult>;
  logoutAdmin: () => Promise<void>;
  refreshAdminBootstrap: () => Promise<void>;
  uploadImage: (
    file: File,
    folder: UploadedImageMeta['folder'],
    onProgress?: (percent: number) => void
  ) => Promise<UploadResult>;
  deleteUploadedFile: (url: string) => Promise<ActionResult>;
  updateProfile: (profile: OrganizationProfile) => Promise<ActionResult>;
  upsertService: (service: LegalService) => Promise<ActionResult>;
  deleteService: (id: string) => Promise<ActionResult>;
  toggleServiceActive: (id: string) => Promise<ActionResult>;
  upsertTeamMember: (member: TeamMember) => Promise<ActionResult>;
  deleteTeamMember: (id: string) => Promise<ActionResult>;
  upsertActivity: (activity: ActivityItem) => Promise<ActionResult>;
  deleteActivity: (id: string) => Promise<ActionResult>;
  upsertArticleCategory: (category: ArticleCategory) => Promise<ActionResult>;
  deleteArticleCategory: (id: string) => Promise<ActionResult>;
  upsertArticle: (article: ArticleItem) => Promise<ActionResult>;
  deleteArticle: (id: string) => Promise<ActionResult>;
  submitConsultation: (input: ConsultationFormInput) => Promise<ConsultationSubmissionResult>;
  updateConsultationStatus: (
    id: string,
    status: ConsultationStatus,
    internalNotes: string,
    logNote: string
  ) => Promise<ActionResult>;
  deleteConsultation: (id: string) => Promise<ActionResult>;
  addMediaAsset: (asset: MediaAsset) => Promise<ActionResult>;
  updateMediaAsset: (asset: MediaAsset) => Promise<ActionResult>;
  deleteMediaAsset: (id: string) => Promise<ActionResult>;
  updateContact: (contact: ContactInfo) => Promise<ActionResult>;
  updateSettings: (settings: WebsiteSettings) => Promise<ActionResult>;
  upsertUser: (user: AdminUserInput) => Promise<ActionResult>;
  deleteUser: (id: string) => Promise<ActionResult>;
  resetDemoData: () => Promise<ActionResult>;
}

const INITIAL_PUBLIC_STATE: CmsState = {
  profile: INITIAL_PROFILE,
  services: INITIAL_SERVICES,
  team: INITIAL_TEAM,
  activities: INITIAL_ACTIVITIES,
  articleCategories: INITIAL_ARTICLE_CATEGORIES,
  articles: INITIAL_ARTICLES,
  consultations: [],
  media: [],
  contact: INITIAL_CONTACT,
  settings: INITIAL_SETTINGS,
  users: [],
  logs: [],
};

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) || '').replace(
  /\/$/,
  ''
);

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function readResult(res: Response, fallback: string): Promise<ActionResult> {
  if (res.ok) {
    return { ok: true };
  }
  let message = fallback;
  let errors: Record<string, string[]> | undefined;

  if (res.status === 413) {
    message = 'Ukuran file terlalu besar. Maksimal 5 MB per gambar.';
  } else if (res.status === 403) {
    message = 'Anda tidak memiliki akses untuk melakukan tindakan ini.';
  } else if (res.status === 429) {
    message = 'Terlalu banyak permintaan. Silakan coba beberapa saat lagi.';
  } else if (res.status >= 500) {
    message = 'Terjadi gangguan pada server. Silakan coba lagi.';
  }

  try {
    const data = (await res.json()) as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    if (data.errors && typeof data.errors === 'object') {
      errors = data.errors;
    }
    const firstFieldError = errors
      ? Object.values(errors)
          .flat()
          .find((msg) => typeof msg === 'string' && msg.trim().length > 0)
      : undefined;
    if (firstFieldError) {
      message = firstFieldError;
    } else if (data.message && typeof data.message === 'string' && res.status < 500) {
      message = data.message;
    }
  } catch {
    // Keep friendly status-based fallback message
  }

  return { ok: false, error: message, errors };
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CmsState>(INITIAL_PUBLIC_STATE);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [adminUser, setAdminUser] = useState<AuthenticatedAdminUser | null>(null);
  const adminTokenRef = useRef<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusState>({
    configured: false,
    envManaged: false,
    checked: false,
  });

  const loadPublicBootstrap = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('/api/v1/public/bootstrap'), {
        credentials: 'omit',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<CmsState>;
      setState((prev) => ({
        ...prev,
        profile: data.profile ?? prev.profile,
        services: data.services ?? prev.services,
        team: data.team ?? prev.team,
        activities: data.activities ?? prev.activities,
        articleCategories: data.articleCategories ?? prev.articleCategories,
        articles: data.articles ?? prev.articles,
        contact: data.contact ?? prev.contact,
        settings: data.settings ?? prev.settings,
      }));
    } catch {
      // Fall back to safe static initial public content if offline
    }
  }, []);

  const clearAdminSession = useCallback(() => {
    adminTokenRef.current = null;
    setAdminUser(null);
    setState((prev) => ({
      ...prev,
      consultations: [],
      media: [],
      users: [],
      logs: [],
    }));
  }, []);

  const buildAuthHeaders = useCallback(
    (extra: HeadersInit = {}, tokenOverride?: string | null): Record<string, string> => {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (extra instanceof Headers) {
        extra.forEach((value, key) => {
          headers[key] = value;
        });
      } else if (Array.isArray(extra)) {
        for (const [key, value] of extra) {
          headers[key] = value;
        }
      } else {
        Object.assign(headers, extra);
      }
      const token = tokenOverride !== undefined ? tokenOverride : adminTokenRef.current;
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      return headers;
    },
    []
  );

  const loadAdminBootstrap = useCallback(
    async (tokenOverride?: string | null): Promise<boolean> => {
      const res = await fetch(apiUrl('/api/v1/admin/bootstrap'), {
        credentials: 'include',
        cache: 'no-store',
        headers: buildAuthHeaders({}, tokenOverride),
      });
      if (res.status === 401) {
        clearAdminSession();
        return false;
      }
      if (!res.ok) return false;
      const data = (await res.json()) as Partial<CmsState>;
      setState((prev) => ({
        ...prev,
        profile: data.profile ?? prev.profile,
        services: data.services ?? prev.services,
        team: data.team ?? prev.team,
        activities: data.activities ?? prev.activities,
        articleCategories: data.articleCategories ?? prev.articleCategories,
        articles: data.articles ?? prev.articles,
        consultations: data.consultations ?? prev.consultations,
        media: data.media ?? prev.media,
        contact: data.contact ?? prev.contact,
        settings: data.settings ?? prev.settings,
        users: data.users ?? prev.users,
        logs: data.logs ?? prev.logs,
      }));
      return true;
    },
    [buildAuthHeaders, clearAdminSession]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      await Promise.all([
        loadPublicBootstrap(),
        (async () => {
          try {
            const res = await fetch(apiUrl('/api/v1/auth/status'), {
              credentials: 'include',
              cache: 'no-store',
              headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
              },
            });
            if (!res.ok) return;
            const data = (await res.json()) as {
              configured?: boolean;
              envManaged?: boolean;
              user?: AuthenticatedAdminUser | null;
            };
            if (!active) return;
            setAuthStatus({
              configured: Boolean(data.configured),
              envManaged: Boolean(data.envManaged),
              checked: true,
            });
            if (data.user) {
              setAdminUser(data.user);
              await loadAdminBootstrap();
            }
          } catch {
            // Keep defaults when offline
          } finally {
            if (active) {
              setAuthStatus((prev) => ({ ...prev, checked: true }));
            }
          }
        })(),
      ]);
      if (active) setIsBootstrapping(false);
    })();
    return () => {
      active = false;
    };
  }, [loadPublicBootstrap, loadAdminBootstrap]);

  const adminFetch = useCallback(
    async (path: string, init: RequestInit = {}): Promise<Response | null> => {
      if (!adminUser) return null;
      const res = await fetch(apiUrl(path), {
        ...init,
        credentials: 'include',
        cache: 'no-store',
        headers: buildAuthHeaders({
          'Content-Type': 'application/json',
          ...(init.headers || {}),
        }),
      });
      if (res.status === 401) {
        clearAdminSession();
        return null;
      }
      return res;
    },
    [adminUser, buildAuthHeaders, clearAdminSession]
  );

  const runAdminMutation = useCallback(
    async (
      path: string,
      init: RequestInit,
      fallbackError: string
    ): Promise<ActionResult> => {
      if (!adminUser) {
        return { ok: false, error: 'Sesi admin telah berakhir. Silakan masuk kembali.' };
      }
      try {
        const res = await adminFetch(path, init);
        if (!res) {
          return { ok: false, error: 'Sesi admin telah berakhir. Silakan masuk kembali.' };
        }
        const result = await readResult(res, fallbackError);
        if (result.ok) {
          await loadAdminBootstrap();
        }
        return result;
      } catch {
        return {
          ok: false,
          error: 'Tidak dapat terhubung ke server. Periksa koneksi Anda dan coba lagi.',
        };
      }
    },
    [adminFetch, adminUser, loadAdminBootstrap]
  );

  const uploadImage = useCallback(
    (
      file: File,
      folder: UploadedImageMeta['folder'],
      onProgress?: (percent: number) => void
    ): Promise<UploadResult> => {
      if (!adminUser) {
        return Promise.resolve({
          ok: false,
          error: 'Sesi admin telah berakhir. Silakan masuk kembali.',
        });
      }

      return new Promise((resolve) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('folder', folder);
        formData.append('image', file);

        xhr.open('POST', apiUrl('/api/v1/admin/uploads'), true);
        xhr.withCredentials = true;
        xhr.setRequestHeader('Accept', 'application/json');
        xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
        if (adminTokenRef.current) {
          xhr.setRequestHeader('Authorization', `Bearer ${adminTokenRef.current}`);
        }

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && onProgress) {
            const percent = Math.min(99, Math.max(5, Math.round((event.loaded / event.total) * 100)));
            onProgress(percent);
          }
        };

        xhr.onerror = () => {
          resolve({
            ok: false,
            error: 'Gagal mengunggah gambar. Periksa koneksi Anda dan coba lagi.',
          });
        };

        xhr.ontimeout = () => {
          resolve({
            ok: false,
            error: 'Waktu unggah gambar habis. Coba lagi dengan koneksi yang stabil.',
          });
        };

        xhr.onload = () => {
          let payload: Partial<UploadedImageMeta> & {
            message?: string;
            errors?: Record<string, string[]>;
          } = {};
          try {
            payload = JSON.parse(xhr.responseText || '{}') as typeof payload;
          } catch {
            payload = {};
          }

          if (xhr.status === 401) {
            clearAdminSession();
            resolve({
              ok: false,
              error: 'Sesi admin telah berakhir. Silakan masuk kembali.',
            });
            return;
          }

          if (xhr.status === 413) {
            resolve({
              ok: false,
              error: 'Ukuran file melebihi batas maksimal 5 MB.',
            });
            return;
          }

          if (xhr.status >= 200 && xhr.status < 300 && payload.url) {
            onProgress?.(100);
            resolve({
              ok: true,
              data: {
                url: payload.url,
                path: payload.path || payload.url,
                originalName: payload.originalName || file.name,
                mimeType: payload.mimeType || file.type,
                size: typeof payload.size === 'number' ? payload.size : file.size,
                folder: payload.folder || folder,
                uploadedAt: payload.uploadedAt || new Date().toISOString().slice(0, 10),
              },
            });
            return;
          }

          const firstFieldErr = payload.errors
            ? Object.values(payload.errors)
                .flat()
                .find((msg) => typeof msg === 'string' && msg.trim().length > 0)
            : undefined;
          const fallback =
            xhr.status >= 500
              ? 'Server gagal memproses gambar. Silakan coba lagi.'
              : 'Gagal mengunggah gambar. Pastikan format JPG, PNG, atau WebP (maks. 5 MB).';
          resolve({
            ok: false,
            error: firstFieldErr || (xhr.status < 500 ? payload.message : undefined) || fallback,
            errors: payload.errors,
          });
        };

        xhr.timeout = 60000;
        xhr.send(formData);
      });
    },
    [adminUser, clearAdminSession]
  );

  const deleteUploadedFile = useCallback(
    async (url: string): Promise<ActionResult> => {
      if (!url) return { ok: true };
      return runAdminMutation(
        '/api/v1/admin/uploads',
        {
          method: 'DELETE',
          body: JSON.stringify({ url }),
        },
        'Gagal menghapus file gambar dari server.'
      );
    },
    [runAdminMutation]
  );

  const setupAdminAccount = async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ): Promise<ActionResult> => {
    try {
      const res = await fetch(apiUrl('/api/v1/auth/setup'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          passwordConfirmation,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthenticatedAdminUser;
        message?: string;
        errors?: Record<string, string[]>;
      };
      if (!res.ok || !data.user) {
        const firstErr = data.errors
          ? Object.values(data.errors).flat().find(Boolean)
          : undefined;
        return {
          ok: false,
          error: firstErr || data.message || 'Gagal mengaktifkan akun admin.',
          errors: data.errors,
        };
      }
      adminTokenRef.current = data.token || null;
      setAdminUser(data.user);
      setAuthStatus((prev) => ({ ...prev, configured: true, checked: true }));
      const bootstrapped = await loadAdminBootstrap(data.token || null);
      if (!bootstrapped) {
        clearAdminSession();
        return {
          ok: false,
          error: 'Sesi admin gagal diverifikasi oleh server. Silakan masuk kembali.',
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Tidak dapat terhubung ke server API.' };
    }
  };

  const loginAdmin = async (identifier: string, password: string): Promise<ActionResult> => {
    try {
      const cleanId = identifier.trim();
      const res = await fetch(apiUrl('/api/v1/auth/login'), {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          identifier: cleanId,
          email: cleanId,
          password,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthenticatedAdminUser;
        message?: string;
        errors?: Record<string, string[]>;
      };
      if (!res.ok || !data.user) {
        const firstErr = data.errors
          ? Object.values(data.errors).flat().find(Boolean)
          : undefined;
        return {
          ok: false,
          error: firstErr || data.message || 'Email/username atau kata sandi tidak valid.',
          errors: data.errors,
        };
      }
      adminTokenRef.current = data.token || null;
      setAdminUser(data.user);
      const bootstrapped = await loadAdminBootstrap(data.token || null);
      if (!bootstrapped) {
        clearAdminSession();
        return {
          ok: false,
          error: 'Sesi admin gagal diverifikasi oleh server. Silakan coba masuk kembali.',
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Tidak dapat terhubung ke server API.' };
    }
  };

  const logoutAdmin = async (): Promise<void> => {
    try {
      await fetch(apiUrl('/api/v1/auth/logout'), {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
      });
    } catch {
      // Ignore network errors on logout
    }
    clearAdminSession();
    await loadPublicBootstrap();
  };

  const refreshAdminBootstrap = async (): Promise<void> => {
    if (adminUser) {
      await loadAdminBootstrap();
    }
  };

  const updateProfile = (profile: OrganizationProfile): Promise<ActionResult> =>
    runAdminMutation(
      '/api/v1/admin/profile',
      {
        method: 'PUT',
        body: JSON.stringify(profile),
      },
      'Gagal menyimpan profil organisasi.'
    );

  const upsertService = (service: LegalService): Promise<ActionResult> => {
    const exists = state.services.some((s) => s.id === service.id);
    return runAdminMutation(
      exists
        ? `/api/v1/admin/services/${encodeURIComponent(service.id)}`
        : '/api/v1/admin/services',
      {
        method: exists ? 'PUT' : 'POST',
        body: JSON.stringify(service),
      },
      'Gagal menyimpan layanan hukum.'
    );
  };

  const deleteService = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/services/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus layanan hukum.'
    );

  const toggleServiceActive = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/services/${encodeURIComponent(id)}/toggle`,
      { method: 'PATCH' },
      'Gagal mengubah status ketersediaan layanan.'
    );

  const upsertTeamMember = (member: TeamMember): Promise<ActionResult> => {
    const exists = state.team.some((t) => t.id === member.id);
    return runAdminMutation(
      exists
        ? `/api/v1/admin/team/${encodeURIComponent(member.id)}`
        : '/api/v1/admin/team',
      {
        method: exists ? 'PUT' : 'POST',
        body: JSON.stringify(member),
      },
      'Gagal menyimpan data anggota tim.'
    );
  };

  const deleteTeamMember = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/team/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus anggota tim.'
    );

  const upsertActivity = (activity: ActivityItem): Promise<ActionResult> => {
    const exists = state.activities.some((a) => a.id === activity.id);
    return runAdminMutation(
      exists
        ? `/api/v1/admin/activities/${encodeURIComponent(activity.id)}`
        : '/api/v1/admin/activities',
      {
        method: exists ? 'PUT' : 'POST',
        body: JSON.stringify(activity),
      },
      'Gagal menyimpan dokumentasi kegiatan.'
    );
  };

  const deleteActivity = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/activities/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus kegiatan.'
    );

  const upsertArticleCategory = (category: ArticleCategory): Promise<ActionResult> => {
    const exists = state.articleCategories.some((c) => c.id === category.id);
    return runAdminMutation(
      exists
        ? `/api/v1/admin/article-categories/${encodeURIComponent(category.id)}`
        : '/api/v1/admin/article-categories',
      {
        method: exists ? 'PUT' : 'POST',
        body: JSON.stringify(category),
      },
      'Gagal menyimpan kategori artikel.'
    );
  };

  const deleteArticleCategory = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/article-categories/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus kategori artikel.'
    );

  const upsertArticle = (article: ArticleItem): Promise<ActionResult> => {
    const exists = state.articles.some((a) => a.id === article.id);
    return runAdminMutation(
      exists
        ? `/api/v1/admin/articles/${encodeURIComponent(article.id)}`
        : '/api/v1/admin/articles',
      {
        method: exists ? 'PUT' : 'POST',
        body: JSON.stringify(article),
      },
      'Gagal menyimpan artikel.'
    );
  };

  const deleteArticle = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/articles/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus artikel.'
    );

  const submitConsultation = async (
    input: ConsultationFormInput
  ): Promise<ConsultationSubmissionResult> => {
    const res = await fetch(apiUrl('/api/v1/consultations'), {
      method: 'POST',
      credentials: 'omit',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as Partial<ConsultationSubmissionResult> & {
      message?: string;
      errors?: Record<string, string[]>;
    };
    if (!res.ok || !data.registrationNumber) {
      const firstErr = data.errors
        ? Object.values(data.errors).flat().find(Boolean)
        : undefined;
      throw new Error(firstErr || data.message || 'Gagal mengirim permohonan konsultasi.');
    }
    if (adminUser) {
      await loadAdminBootstrap();
    }
    return {
      registrationNumber: data.registrationNumber,
      submittedAt: data.submittedAt || new Date().toISOString(),
      status: data.status || 'Baru Masuk',
      message: data.message || 'Permohonan konsultasi berhasil dikirim.',
    };
  };

  const updateConsultationStatus = (
    id: string,
    status: ConsultationStatus,
    internalNotes: string,
    logNote: string
  ): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/consultations/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, internalNotes, logNote }),
      },
      'Gagal memperbarui status permohonan konsultasi.'
    );

  const deleteConsultation = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/consultations/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus permohonan konsultasi.'
    );

  const addMediaAsset = (asset: MediaAsset): Promise<ActionResult> =>
    runAdminMutation(
      '/api/v1/admin/media',
      {
        method: 'POST',
        body: JSON.stringify(asset),
      },
      'Gagal menyimpan media.'
    );

  const updateMediaAsset = (asset: MediaAsset): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/media/${encodeURIComponent(asset.id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(asset),
      },
      'Gagal memperbarui media.'
    );

  const deleteMediaAsset = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/media/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus media.'
    );

  const updateContact = (contact: ContactInfo): Promise<ActionResult> =>
    runAdminMutation(
      '/api/v1/admin/contact',
      {
        method: 'PUT',
        body: JSON.stringify(contact),
      },
      'Gagal menyimpan informasi kontak.'
    );

  const updateSettings = (settings: WebsiteSettings): Promise<ActionResult> =>
    runAdminMutation(
      '/api/v1/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify(settings),
      },
      'Gagal menyimpan pengaturan website.'
    );

  const upsertUser = (user: AdminUserInput): Promise<ActionResult> => {
    const exists = state.users.some((u) => u.id === user.id);
    return runAdminMutation(
      exists
        ? `/api/v1/admin/users/${encodeURIComponent(user.id)}`
        : '/api/v1/admin/users',
      {
        method: exists ? 'PUT' : 'POST',
        body: JSON.stringify(user),
      },
      'Gagal menyimpan akun pengguna.'
    );
  };

  const deleteUser = (id: string): Promise<ActionResult> =>
    runAdminMutation(
      `/api/v1/admin/users/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Gagal menghapus akun pengguna.'
    );

  const resetDemoData = async (): Promise<ActionResult> => {
    if (!adminUser) {
      return { ok: false, error: 'Sesi admin telah berakhir.' };
    }
    try {
      const res = await adminFetch('/api/v1/admin/reset-demo', {
        method: 'POST',
      });
      if (!res) {
        return { ok: false, error: 'Sesi admin telah berakhir.' };
      }
      if (res.status === 404) {
        return {
          ok: false,
          error: 'Reset data demo tidak tersedia pada backend Laravel produksi.',
        };
      }
      const result = await readResult(res, 'Gagal mereset data demo.');
      if (result.ok) {
        await loadAdminBootstrap();
      }
      return result;
    } catch {
      return { ok: false, error: 'Tidak dapat terhubung ke server API.' };
    }
  };

  return (
    <CmsContext.Provider
      value={{
        ...state,
        isBootstrapping,
        authStatus,
        isAdminAuthenticated: Boolean(adminUser),
        adminUser,
        setupAdminAccount,
        loginAdmin,
        logoutAdmin,
        refreshAdminBootstrap,
        uploadImage,
        deleteUploadedFile,
        updateProfile,
        upsertService,
        deleteService,
        toggleServiceActive,
        upsertTeamMember,
        deleteTeamMember,
        upsertActivity,
        deleteActivity,
        upsertArticleCategory,
        deleteArticleCategory,
        upsertArticle,
        deleteArticle,
        submitConsultation,
        updateConsultationStatus,
        deleteConsultation,
        addMediaAsset,
        updateMediaAsset,
        deleteMediaAsset,
        updateContact,
        updateSettings,
        upsertUser,
        deleteUser,
        resetDemoData,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within CmsProvider');
  }
  return ctx;
}
