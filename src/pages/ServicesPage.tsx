import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { PageHero } from '../components/common/PageHero';
import { Alert, EmptyState, FilterTabs, buttonClasses } from '../components/ui';
import { useCms } from '../context/CmsContext';
import { getServiceIcon } from '../utils/icons';
import { getPublicServices } from '../utils/validation';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
}

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const { services } = useCms();
  const activeServices = getPublicServices(services);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(activeServices.map((s) => s.category)));
    return ['Semua', ...unique];
  }, [activeServices]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'Semua') return activeServices;
    return activeServices.filter((s) => s.category === selectedCategory);
  }, [activeServices, selectedCategory]);

  return (
    <div>
      <PageHero
        eyebrow="Bidang Bantuan Hukum"
        title="Layanan Hukum Masyarakat"
        description="Informasi ruang lingkup konsultasi, edukasi, dan pendampingan hukum yang tersedia untuk membantu warga memahami hak serta prosedur hukum yang tepat."
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Layanan Hukum' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
          <Alert tone="info">
            Kategori layanan di bawah ini dikelola secara dinamis oleh administrator berdasarkan
            kewenangan serta kapasitas penanganan organisasi. Klik{' '}
            <strong className="font-semibold">Lihat Detail</strong> untuk membaca prosedur pengajuan
            dan daftar dokumen awal.
          </Alert>

          <FilterTabs
            options={categories}
            value={selectedCategory}
            onChange={setSelectedCategory}
            ariaLabel="Filter kategori layanan"
          />

          {filteredServices.length === 0 ? (
            <EmptyState
              title="Belum ada layanan aktif pada kategori ini"
              description="Pilih kategori lain atau aktifkan layanan melalui Dashboard Admin."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => {
                const Icon = getServiceIcon(service.iconName);
                return (
                  <article
                    key={service.id}
                    className="surface-card-interactive flex flex-col justify-between p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="w-11 h-11 rounded-lg bg-[#EAF1E8] text-[#154A14] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="text-[12.5px] font-medium text-[#66706A]">
                          {service.category}
                        </span>
                      </div>
                      <h2 className="type-card text-[#1F2421]">
                        {service.name}
                      </h2>
                      <p className="mt-2.5 text-[14px] text-[#525B56] leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#E3E8E3] flex items-center justify-between gap-3">
                      <a
                        href={`/layanan/${service.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/layanan/${service.slug}`);
                        }}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#154A14] hover:text-[#10380F]"
                      >
                        <span>Lihat Detail</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                      <a
                        href={`/kontak?kategori=${encodeURIComponent(service.name)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/kontak?kategori=${encodeURIComponent(service.name)}`);
                        }}
                        className={buttonClasses('soft', 'sm')}
                      >
                        Konsultasi
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
