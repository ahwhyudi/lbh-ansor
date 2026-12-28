import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, FileText } from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { PageHero } from '../components/common/PageHero';
import { Button, Card, buttonClasses, cx } from '../components/ui';
import { useCms } from '../context/CmsContext';
import { getServiceIcon } from '../utils/icons';
import { getPublicServices } from '../utils/validation';

interface ServiceDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ServiceDetailPage({ slug, onNavigate }: ServiceDetailPageProps) {
  const { services } = useCms();
  const publicServices = getPublicServices(services);
  const service = publicServices.find((s) => s.slug === slug);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="type-page text-[#1F2421]">Layanan Tidak Ditemukan</h1>
        <p className="text-[14.5px] text-[#525B56]">
          Layanan yang Anda cari tidak tersedia atau sedang dinonaktifkan oleh administrator.
        </p>
        <Button onClick={() => onNavigate('/layanan')} className="mt-2">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Daftar Layanan</span>
        </Button>
      </div>
    );
  }

  const Icon = getServiceIcon(service.iconName);

  return (
    <div>
      <PageHero
        eyebrow={service.category}
        title={service.name}
        description={service.shortDescription}
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Layanan Hukum', href: '/layanan' },
          { label: service.name },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Konten Utama Layanan */}
            <div className="lg:col-span-8 space-y-10">
              <div>
                <div className="inline-flex items-center gap-2.5 mb-4 text-[#154A14]">
                  <span className="w-10 h-10 rounded-lg bg-[#EAF1E8] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-semibold">Gambaran Umum Layanan</span>
                </div>
                <p className="text-[15.5px] text-[#1F2421] leading-relaxed">
                  {service.fullDescription}
                </p>
              </div>

              <div className="pt-8 border-t border-[#E3E8E3]">
                <h2 className="type-section text-[#1F2421]">Ruang Lingkup Layanan</h2>
                <ul className="mt-4 space-y-3">
                  {service.scope.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-[15px] text-[#1F2421]">
                      <CheckCircle2
                        className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8 border-t border-[#E3E8E3]">
                <h2 className="type-section text-[#1F2421]">
                  Permasalahan yang Dapat Dikonsultasikan
                </h2>
                <ul className="mt-4 space-y-2.5 list-disc list-inside text-[15px] text-[#1F2421]">
                  {service.consultableIssues.map((issue, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8 border-t border-[#E3E8E3]">
                <h2 className="type-section text-[#1F2421]">Prosedur Pengajuan</h2>
                <ol className="mt-4 space-y-3">
                  {service.procedures.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-4 p-4 bg-[#F7F9F6] border border-[#E3E8E3] rounded-xl"
                    >
                      <span className="w-7 h-7 rounded-full bg-[#154A14] text-white text-[12.5px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-[14.5px] sm:text-[15px] text-[#1F2421] leading-relaxed">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-8 border-t border-[#E3E8E3]">
                <h2 className="type-section text-[#1F2421]">
                  Dokumen yang Perlu Disiapkan (Jika Relevan)
                </h2>
                <div className="mt-4 space-y-2.5">
                  {service.requiredDocuments.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3.5 border border-[#E3E8E3] rounded-xl text-[14.5px] text-[#1F2421]"
                    >
                      <FileText
                        className="w-4 h-4 text-[#154A14] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {service.faqs.length > 0 && (
                <div className="pt-8 border-t border-[#E3E8E3]">
                  <h2 className="type-section text-[#1F2421] mb-4">
                    Pertanyaan yang Sering Diajukan (FAQ)
                  </h2>
                  <div className="divide-y divide-[#E3E8E3] border border-[#E3E8E3] rounded-xl overflow-hidden">
                    {service.faqs.map((faq, idx) => {
                      const isOpen = openFaq === idx;
                      return (
                        <div key={idx} className="bg-white">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                            className="w-full flex items-center justify-between gap-4 p-4 sm:p-5 text-left bg-[#F7F9F6]/70 hover:bg-[#EAF1E8]/50 transition-colors cursor-pointer"
                          >
                            <span className="font-semibold text-[14.5px] text-[#1F2421]">
                              {faq.question}
                            </span>
                            <ChevronDown
                              className={cx(
                                'w-4 h-4 text-[#154A14] shrink-0 transition-transform duration-150',
                                isOpen && 'rotate-180'
                              )}
                              aria-hidden="true"
                            />
                          </button>
                          {isOpen && (
                            <div className="px-4 sm:px-5 py-4 bg-white text-[14.5px] text-[#525B56] leading-relaxed border-t border-[#E3E8E3]">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Konsultasi */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <div className="p-6 bg-[#EAF1E8] border border-[#C6D8C2] rounded-xl">
                <h3 className="type-card text-[#1F2421]">
                  Butuh Konsultasi Terkait {service.name}?
                </h3>
                <p className="mt-2.5 text-[14px] text-[#1F2421]/85 leading-relaxed">
                  Ajukan permohonan konsultasi awal melalui formulir resmi kami. Jangan melampirkan
                  dokumen rahasia pada tahap pengisian formulir publik.
                </p>
                <a
                  href={`/kontak?kategori=${encodeURIComponent(service.name)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/kontak?kategori=${encodeURIComponent(service.name)}`);
                  }}
                  className={buttonClasses('primary', 'lg', 'w-full mt-5')}
                >
                  <span>Ajukan Konsultasi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <Card>
                <h3 className="font-heading font-semibold text-[14px] text-[#1F2421] mb-3">
                  Layanan Hukum Lainnya
                </h3>
                <ul className="space-y-1 text-[14px]">
                  {publicServices
                    .filter((s) => s.id !== service.id)
                    .slice(0, 5)
                    .map((other) => (
                      <li key={other.id}>
                        <a
                          href={`/layanan/${other.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/layanan/${other.slug}`);
                          }}
                          className="block py-2 px-2.5 -mx-2.5 rounded-lg text-[#525B56] hover:text-[#154A14] hover:bg-[#F7F9F6] transition-colors"
                        >
                          {other.name}
                        </a>
                      </li>
                    ))}
                </ul>
              </Card>
            </aside>
          </div>
        </div>
      </section>

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
