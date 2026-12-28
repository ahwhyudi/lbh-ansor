import type { ArticleItem, ConsultationStatus, LegalService } from '../types/cms';

export interface ConsultationFormInput {
  fullName: string;
  whatsapp: string;
  email: string;
  category: string;
  subject: string;
  description: string;
  privacyAccepted: boolean;
}

export interface ValidationErrors {
  fullName?: string;
  whatsapp?: string;
  email?: string;
  category?: string;
  subject?: string;
  description?: string;
  privacyAccepted?: string;
}

/**
 * Basic input sanitization to strip unsafe HTML tags and trim whitespace.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sanitizeMultilineText(value: string): string {
  return value
    .replace(/[<>]/g, '')
    .trim();
}

export function validateConsultationForm(input: ConsultationFormInput): {
  isValid: boolean;
  errors: ValidationErrors;
} {
  const errors: ValidationErrors = {};

  const fullName = sanitizeText(input.fullName);
  if (fullName.length < 3) {
    errors.fullName = 'Nama lengkap minimal terdiri dari 3 karakter.';
  }

  const cleanWa = input.whatsapp.replace(/[\s\-()]/g, '');
  if (!/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(cleanWa)) {
    errors.whatsapp = 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 0812xxxxxxxx).';
  }

  const email = sanitizeText(input.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Masukkan alamat email yang valid.';
  }

  if (!input.category.trim()) {
    errors.category = 'Pilih kategori permasalahan hukum.';
  }

  const subject = sanitizeText(input.subject);
  if (subject.length < 5) {
    errors.subject = 'Subjek konsultasi minimal terdiri dari 5 karakter.';
  }

  const description = sanitizeMultilineText(input.description);
  if (description.length < 20) {
    errors.description = 'Jelaskan pokok permasalahan secara singkat (minimal 20 karakter) tanpa mencantumkan data rahasia.';
  }

  if (!input.privacyAccepted) {
    errors.privacyAccepted = 'Anda wajib menyetujui kebijakan privasi dan ketentuan kerahasiaan dasar.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateRegistrationNumber(
  existingCount: number,
  date: Date = new Date()
): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const seq = String(existingCount + 1).padStart(4, '0');
  return `KONS-${year}${month}-${seq}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function filterArticles(
  articles: ArticleItem[],
  query: string,
  category: string,
  onlyPublished = true
): ArticleItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return articles.filter((item) => {
    if (onlyPublished && item.status !== 'published') return false;
    if (category && category !== 'Semua' && item.category !== category) return false;
    if (!normalizedQuery) return true;
    const inTitle = item.title.toLowerCase().includes(normalizedQuery);
    const inSummary = item.summary.toLowerCase().includes(normalizedQuery);
    const inCategory = item.category.toLowerCase().includes(normalizedQuery);
    return inTitle || inSummary || inCategory;
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  perPage: number
): {
  items: T[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
} {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, perPage)));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    totalPages,
    currentPage: safePage,
    totalItems,
  };
}

export function getPublicServices(services: LegalService[]): LegalService[] {
  return [...services]
    .filter((s) => s.isActive && s.status === 'published')
    .sort((a, b) => a.order - b.order);
}

export function formatIndonesianDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export const CONSULTATION_STATUS_LIST: ConsultationStatus[] = [
  'Baru Masuk',
  'Dalam Peninjauan',
  'Dihubungi',
  'Dijadwalkan',
  'Selesai',
  'Ditolak',
];

export function formatWhatsAppLink(whatsappNumber: string, message?: string): string {
  const digits = whatsappNumber.replace(/[^0-9]/g, '');
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
      ? digits
      : `62${digits}`;
  const encodedMsg = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${normalized}${encodedMsg}`;
}
