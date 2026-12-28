import { useMemo, useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { InstitutionalImage } from '../components/common/InstitutionalImage';
import { PageHero } from '../components/common/PageHero';
import {
  Button,
  EmptyState,
  FilterTabs,
  Modal,
  Pagination,
} from '../components/ui';
import { useCms } from '../context/CmsContext';
import type { ActivityCategory, ActivityItem } from '../types/cms';
import { formatIndonesianDate, paginateItems } from '../utils/validation';

interface ActivitiesPageProps {
  onNavigate: (path: string) => void;
}

const ACTIVITY_CATEGORIES: Array<'Semua' | ActivityCategory> = [
  'Semua',
  'Penyuluhan Hukum',
  'Seminar dan Diskusi',
  'Pendampingan Masyarakat',
  'Kegiatan Sosial',
  'Kegiatan Organisasi',
];

export function ActivitiesPage({ onNavigate }: ActivitiesPageProps) {
  const { activities } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ActivityCategory>('Semua');
  const [page, setPage] = useState(1);
  const [activeDetail, setActiveDetail] = useState<ActivityItem | null>(null);

  const publishedActivities = useMemo(() => {
    return activities
      .filter((a) => a.status === 'published')
      .filter((a) => selectedCategory === 'Semua' || a.category === selectedCategory)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [activities, selectedCategory]);

  const paginated = paginateItems(publishedActivities, page, 6);

  return (
    <div>
      <PageHero
        eyebrow="Dokumentasi & Pengabdian"
        title="Kegiatan LBH Ansor Tangerang Selatan"
        description="Arsip dokumentasi penyuluhan hukum, seminar dan diskusi, pendampingan masyarakat, kegiatan sosial, serta agenda kelembagaan."
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Kegiatan' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
          <FilterTabs
            options={ACTIVITY_CATEGORIES}
            value={selectedCategory}
            onChange={(val) => {
              setSelectedCategory(val as 'Semua' | ActivityCategory);
              setPage(1);
            }}
            ariaLabel="Filter kategori kegiatan"
          />

          {paginated.items.length === 0 ? (
            <EmptyState
              title={`Belum ada dokumentasi pada kategori ${selectedCategory}`}
              description="Pilih kategori lain atau tambahkan dokumentasi kegiatan melalui Dashboard Admin."
              action={
                <Button
                  onClick={() => {
                    setSelectedCategory('Semua');
                    setPage(1);
                  }}
                >
                  Tampilkan Semua Kegiatan
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginated.items.map((act) => (
                  <article
                    key={act.id}
                    className="surface-card-interactive overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-[#F7F9F6] border-b border-[#E3E8E3]">
                      <InstitutionalImage
                        src={act.imageUrl}
                        alt={act.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#66706A] mb-2">
                          <span className="font-medium text-[#154A14]">{act.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                            {formatIndonesianDate(act.date)}
                          </span>
                        </div>
                        <h2 className="type-card text-[#1F2421] leading-snug">
                          {act.title}
                        </h2>
                        <p className="mt-2.5 text-[14px] text-[#525B56] leading-relaxed">
                          {act.shortDescription}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#E3E8E3] flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#66706A] truncate">
                          <MapPin
                            className="w-3.5 h-3.5 text-[#154A14] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{act.location}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveDetail(act)}
                          className="text-[13px] font-semibold text-[#154A14] hover:text-[#10380F] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Detail Kegiatan
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <Pagination
                currentPage={paginated.currentPage}
                totalPages={paginated.totalPages}
                totalItems={paginated.totalItems}
                shownCount={paginated.items.length}
                itemLabel="kegiatan"
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </section>

      <Modal
        open={Boolean(activeDetail)}
        onClose={() => setActiveDetail(null)}
        title={activeDetail?.title || 'Detail Kegiatan'}
        subtitle={activeDetail?.category}
        size="lg"
        footer={<Button onClick={() => setActiveDetail(null)}>Tutup</Button>}
      >
        {activeDetail && (
          <div className="space-y-5">
            <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#E3E8E3] bg-[#F7F9F6]">
              <InstitutionalImage
                src={activeDetail.imageUrl}
                alt={activeDetail.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#525B56]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#154A14]" aria-hidden="true" />
                {formatIndonesianDate(activeDetail.date)}
              </span>
              <span aria-hidden="true" className="text-[#CBD3CB]">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#154A14]" aria-hidden="true" />
                {activeDetail.location}
              </span>
            </div>
            <p className="text-[15px] text-[#1F2421] leading-relaxed">
              {activeDetail.fullDescription}
            </p>
            {activeDetail.galleryUrls && activeDetail.galleryUrls.length > 0 && (
              <div className="pt-4 border-t border-[#E3E8E3] space-y-3">
                <h3 className="font-heading font-semibold text-[14.5px] text-[#1F2421]">
                  Galeri Dokumentasi
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activeDetail.galleryUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="aspect-[4/3] rounded-lg overflow-hidden border border-[#E3E8E3] bg-[#F7F9F6]"
                    >
                      <InstitutionalImage
                        src={url}
                        alt={`${activeDetail.title} — dokumentasi ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
