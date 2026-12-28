import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterArticles,
  formatWhatsAppLink,
  generateRegistrationNumber,
  getPublicServices,
  paginateItems,
  sanitizeText,
  slugify,
  validateConsultationForm,
} from './validation';
import type { ArticleItem, LegalService } from '../types/cms';

test('validateConsultationForm rejects empty or invalid fields and accepts valid input', () => {
  const invalidResult = validateConsultationForm({
    fullName: 'Ab',
    whatsapp: '12345',
    email: 'not-an-email',
    category: '',
    subject: 'Hi',
    description: 'Terlalu singkat',
    privacyAccepted: false,
  });

  assert.equal(invalidResult.isValid, false);
  assert.ok(invalidResult.errors.fullName);
  assert.ok(invalidResult.errors.whatsapp);
  assert.ok(invalidResult.errors.email);
  assert.ok(invalidResult.errors.category);
  assert.ok(invalidResult.errors.subject);
  assert.ok(invalidResult.errors.description);
  assert.ok(invalidResult.errors.privacyAccepted);

  const validResult = validateConsultationForm({
    fullName: 'Budi Santoso',
    whatsapp: '081234567890',
    email: 'budi@contoh.id',
    category: 'Hukum Ketenagakerjaan',
    subject: 'Pertanyaan Hak Pesangon PHK',
    description: 'Saya ingin menanyakan hak normatif pekerja setelah mengalami pemutusan hubungan kerja.',
    privacyAccepted: true,
  });

  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.errors, {});
});

test('sanitizeText strips angle brackets and collapses whitespace', () => {
  assert.equal(sanitizeText('  <script>alert(1)</script>  Halo   Dunia '), 'scriptalert(1)/script Halo Dunia');
});

test('generateRegistrationNumber produces sequential deterministic IDs', () => {
  const fixedDate = new Date('2026-12-05T10:00:00Z');
  assert.equal(generateRegistrationNumber(0, fixedDate), 'KONS-202612-0001');
  assert.equal(generateRegistrationNumber(14, fixedDate), 'KONS-202612-0015');
});

test('slugify formats Indonesian titles cleanly', () => {
  assert.equal(slugify('Panduan Konsultasi Hukum Perdata & Keluarga!'), 'panduan-konsultasi-hukum-perdata-keluarga');
});

test('filterArticles filters by published status, category, and query', () => {
  const sampleArticles: ArticleItem[] = [
    {
      id: '1',
      slug: 'a-1',
      title: 'Memahami Hak Pekerja dalam Perjanjian Kerja',
      category: 'Edukasi Hukum',
      author: 'Tim Redaksi',
      publishedAt: '2026-11-01',
      readTimeMinutes: 4,
      summary: 'Ringkasan mengenai perjanjian kerja waktu tertentu.',
      imageUrl: '',
      sections: [],
      views: 100,
      status: 'published',
    },
    {
      id: '2',
      slug: 'a-2',
      title: 'Draf Internal Berita Organisasi',
      category: 'Berita Organisasi',
      author: 'Tim Redaksi',
      publishedAt: '2026-11-05',
      readTimeMinutes: 3,
      summary: 'Catatan internal rapat.',
      imageUrl: '',
      sections: [],
      views: 10,
      status: 'draft',
    },
  ];

  assert.equal(filterArticles(sampleArticles, '', 'Semua', true).length, 1);
  assert.equal(filterArticles(sampleArticles, 'Pekerja', 'Edukasi Hukum', true).length, 1);
  assert.equal(filterArticles(sampleArticles, 'Pekerja', 'Hukum Pidana', true).length, 0);
  assert.equal(filterArticles(sampleArticles, '', 'Semua', false).length, 2);
});

test('paginateItems handles boundaries gracefully', () => {
  const data = [1, 2, 3, 4, 5, 6, 7];
  const page1 = paginateItems(data, 1, 3);
  assert.deepEqual(page1.items, [1, 2, 3]);
  assert.equal(page1.totalPages, 3);

  const pageOverflow = paginateItems(data, 99, 3);
  assert.equal(pageOverflow.currentPage, 3);
  assert.deepEqual(pageOverflow.items, [7]);
});

test('getPublicServices only returns active published services sorted by order', () => {
  const services: LegalService[] = [
    {
      id: 's2',
      slug: 'b',
      name: 'B',
      category: 'Litigasi',
      iconName: 'Scale',
      shortDescription: '',
      fullDescription: '',
      scope: [],
      consultableIssues: [],
      procedures: [],
      requiredDocuments: [],
      faqs: [],
      isActive: true,
      status: 'published',
      order: 2,
    },
    {
      id: 's1',
      slug: 'a',
      name: 'A',
      category: 'Non-Litigasi',
      iconName: 'MessageSquare',
      shortDescription: '',
      fullDescription: '',
      scope: [],
      consultableIssues: [],
      procedures: [],
      requiredDocuments: [],
      faqs: [],
      isActive: true,
      status: 'published',
      order: 1,
    },
    {
      id: 's3',
      slug: 'c',
      name: 'C',
      category: 'Litigasi',
      iconName: 'Shield',
      shortDescription: '',
      fullDescription: '',
      scope: [],
      consultableIssues: [],
      procedures: [],
      requiredDocuments: [],
      faqs: [],
      isActive: false,
      status: 'published',
      order: 3,
    },
  ];

  const result = getPublicServices(services);
  assert.deepEqual(
    result.map((s) => s.id),
    ['s1', 's2']
  );
});

test('formatWhatsAppLink normalizes Indonesian phone format', () => {
  assert.equal(formatWhatsAppLink('0812-3456-7890'), 'https://wa.me/6281234567890');
});
