export type PublishStatus = 'published' | 'draft';

export type ConsultationStatus =
  | 'Baru Masuk'
  | 'Dalam Peninjauan'
  | 'Dihubungi'
  | 'Dijadwalkan'
  | 'Selesai'
  | 'Ditolak';

export interface OrganizationProfile {
  name: string;
  tagline: string;
  shortDescription: string;
  historyTitle: string;
  historyContent: string;
  profileContent: string;
  vision: string;
  missions: string[];
  values: {
    id: string;
    title: string;
    description: string;
  }[];
  communityCommitment: string;
  legalNote: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface LegalService {
  id: string;
  slug: string;
  name: string;
  category: string;
  iconName: string;
  shortDescription: string;
  fullDescription: string;
  scope: string[];
  consultableIssues: string[];
  procedures: string[];
  requiredDocuments: string[];
  faqs: ServiceFaq[];
  isActive: boolean;
  status: PublishStatus;
  order: number;
}

export interface TeamMember {
  id: string;
  slug: string;
  name: string;
  role: string;
  specialization: string;
  education: string;
  experience: string;
  shortBio: string;
  photoUrl: string;
  isPlaceholder: boolean;
  status: PublishStatus;
  order: number;
}

export type ActivityCategory =
  | 'Penyuluhan Hukum'
  | 'Seminar dan Diskusi'
  | 'Pendampingan Masyarakat'
  | 'Kegiatan Sosial'
  | 'Kegiatan Organisasi';

export interface ActivityItem {
  id: string;
  slug: string;
  title: string;
  category: ActivityCategory;
  date: string;
  location: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  galleryUrls?: string[];
  status: PublishStatus;
}

export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  author: string;
  publishedAt: string;
  readTimeMinutes: number;
  summary: string;
  imageUrl: string;
  sections: ArticleSection[];
  views: number;
  status: PublishStatus;
}

export interface ConsultationStatusLog {
  id: string;
  status: ConsultationStatus;
  note: string;
  updatedBy: string;
  updatedAt: string;
}

export interface ConsultationRequest {
  id: string;
  registrationNumber: string;
  fullName: string;
  whatsapp: string;
  email: string;
  category: string;
  subject: string;
  description: string;
  privacyAccepted: boolean;
  submittedAt: string;
  status: ConsultationStatus;
  internalNotes: string;
  history: ConsultationStatusLog[];
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  category: string;
  uploadedAt: string;
  caption: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
}

export interface ContactInfo {
  address: string;
  cityRegion: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  operationalHours: string[];
  latitude: number;
  longitude: number;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
}

export interface WebsiteSettings {
  siteTitle: string;
  metaDescription: string;
  heroHeadline: string;
  heroSubheadline: string;
  ctaHeadline: string;
  ctaDescription: string;
  demoNoticeVisible: boolean;
  laravelApiBaseUrl: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Editor Konten' | 'Petugas Konsultasi';
  status: 'Aktif' | 'Nonaktif';
  lastLogin: string;
}

export interface AdminActivityLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}
