export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function validateClientImageFile(file: {
  name: string;
  type: string;
  size: number;
}): { ok: true } | { ok: false; message: string } {
  if (file.size <= 0) {
    return { ok: false, message: 'File gambar kosong atau tidak dapat dibaca.' };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      message: `Ukuran file (${formatFileSize(file.size)}) melebihi batas maksimal 5 MB.`,
    };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasAllowedExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const rawMime = (file.type || '').toLowerCase().split(';')[0].trim();
  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const isGenericMime = !normalizedMime || normalizedMime === 'application/octet-stream';
  const hasAllowedMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(normalizedMime);

  if (!hasAllowedMime && !hasAllowedExt) {
    return {
      ok: false,
      message: 'Format file tidak didukung. Pilih gambar JPG, JPEG, PNG, atau WebP.',
    };
  }

  if (!isGenericMime && !hasAllowedMime) {
    return {
      ok: false,
      message: 'Format file tidak didukung. Pilih gambar JPG, JPEG, PNG, atau WebP.',
    };
  }

  return { ok: true };
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const DEFAULT_API_BASE = (
  (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL || ''
).replace(/\/$/, '');

export function resolveMediaUrl(url?: string, apiBase: string = DEFAULT_API_BASE): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('blob:')) {
    return trimmed;
  }
  if (!isSafeImageUrl(trimmed)) {
    return '';
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const cleanBase = (apiBase || '').replace(/\/$/, '');
  if (cleanBase && (trimmed.startsWith('/storage/') || trimmed.startsWith('/uploads/'))) {
    return `${cleanBase}${trimmed}`;
  }
  return trimmed;
}

export function extractFileNameFromUrl(url: string): string {
  if (!url) return '';
  const clean = url.split('?')[0].split('#')[0];
  const parts = clean.split('/');
  return parts[parts.length - 1] || clean;
}
