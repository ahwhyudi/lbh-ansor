import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  HeartHandshake,
  MapPin,
  Scale,
  ShieldCheck,
  User,
} from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { InstitutionalImage } from '../components/common/InstitutionalImage';
import { EmptyState, buttonClasses } from '../components/ui';
import { useCms } from '../context/CmsContext';
import { IMAGE_ASSETS } from '../data/seedData';
import { getServiceIcon } from '../utils/icons';
import { formatIndonesianDate, getPublicServices } from '../utils/validation';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { profile, services, team, activities, articles, settings } = useCms();

  const publicServices = getPublicServices(services);
  const publicTeam = [...team]
    .filter((m) => m.status === 'published')
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);
  const publicActivities = activities.filter((a) => a.status === 'published').slice(0, 4);
  const latestArticles = [...articles]
    .filter((a) => a.status === 'published')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);

  const valueIcons = [ShieldCheck, Scale, HeartHandshake, Compass];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] font-semibold text-[#154A14] mb-3">
                Lembaga Bantuan Hukum · Tangerang Selatan, Banten
              </p>
              <h1 className="type-display text-[#1F2421]">
                {settings.heroHeadline}
              </h1>
              <p className="mt-5 text-[15px] sm:text-[16.5px] text-[#525B56] leading-relaxed max-w-xl">
                {settings.heroSubheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="/kontak"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/kontak');
                  }}
                  className={buttonClasses('primary', 'lg')}
                >
                  <span>Ajukan Konsultasi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="/layanan"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/layanan');
                  }}
                  className={buttonClasses('secondary', 'lg')}
                >
                  Pelajari Layanan Kami
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] sm:min-h-[360px] rounded-xl overflow-hidden border border-[#E3E8E3] bg-[#F7F9F6] shadow-[var(--shadow-xs)]">
                <InstitutionalImage
                  src={IMAGE_ASSETS.heroConsultation}
                  alt="Sesi konsultasi dan pendampingan hukum masyarakat di LBH Ansor Tangerang Selatan"
                  className="w-full h-full object-cover"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Introduction Section */}
      <section className="bg-[#F7F9F6] border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E3E8E3] bg-white shadow-[var(--shadow-xs)]">
                <InstitutionalImage
                  src={IMAGE_ASSETS.orgMeeting}
                  alt="Diskusi dan telaah dokumen hukum tim LBH Ansor Tangerang Selatan"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 order-1 lg:order-2">
              <p className="text-[13px] font-semibold text-[#154A14] mb-2">
                Profil Lembaga
              </p>
              <h2 className="type-page text-[#1F2421]">
                Tentang LBH Ansor Tangerang Selatan
              </h2>
              <p className="mt-4 text-[15px] sm:text-[16px] text-[#1F2421] leading-relaxed">
                Kenali lebih dekat LBH Ansor Tangerang Selatan, komitmen kami dalam memberikan akses
                terhadap keadilan, serta peran kami dalam membantu masyarakat memahami dan memperoleh
                perlindungan hukum.
              </p>
              <p className="mt-4 text-[14.5px] text-[#525B56] leading-relaxed">
                Dengan pendekatan yang terbuka, humanis, dan berpegang pada koridor peraturan
                perundang-undangan Indonesia, kami berupaya menjembatani warga yang membutuhkan
                kejelasan informasi hukum serta pendampingan penyelesaian persoalan secara bermartabat.
              </p>
              <div className="mt-7">
                <a
                  href="/profil"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/profil');
                  }}
                  className={buttonClasses('primary', 'md')}
                >
                  <span>Selengkapnya</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Legal Services Section */}
      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-[#154A14] mb-2">
                Bidang Layanan
              </p>
              <h2 className="type-page text-[#1F2421]">
                Layanan Bantuan Hukum
              </h2>
              <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-[#525B56] leading-relaxed">
                Daftar layanan di bawah ini merupakan kategori layanan yang dikelola secara dinamis
                sesuai kewenangan dan kapasitas tim organisasi.
              </p>
            </div>
            <a
              href="/layanan"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/layanan');
              }}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#154A14] hover:text-[#10380F] whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua Layanan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {publicServices.length === 0 ? (
            <EmptyState
              title="Belum ada layanan hukum aktif"
              description="Layanan yang diaktifkan administrator akan tampil secara otomatis di sini."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {publicServices.map((service) => {
                const Icon = getServiceIcon(service.iconName);
                return (
                  <article
                    key={service.id}
                    className="surface-card-interactive flex flex-col justify-between p-6"
                  >
                    <div>
                      <div className="w-11 h-11 rounded-lg bg-[#EAF1E8] text-[#154A14] flex items-center justify-center mb-4">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <p className="text-[12.5px] text-[#66706A] mb-1">{service.category}</p>
                      <h3 className="type-card text-[#1F2421]">
                        {service.name}
                      </h3>
                      <p className="mt-2 text-[14px] text-[#525B56] leading-relaxed line-clamp-3">
                        {service.shortDescription}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#E3E8E3]">
                      <a
                        href={`/layanan/${service.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/layanan/${service.slug}`);
                        }}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#154A14] hover:text-[#10380F]"
                      >
                        <span>Detail Layanan</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. Why Choose Us */}
      <section className="bg-[#EAF1E8] border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-[13px] font-semibold text-[#154A14] mb-2">
              Prinsip Kerja
            </p>
            <h2 className="type-page text-[#1F2421]">
              Mengapa Memilih LBH Ansor Tangerang Selatan?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {profile.values.map((val, idx) => {
              const Icon = valueIcons[idx % valueIcons.length];
              return (
                <div
                  key={val.id}
                  className="surface-card p-6 flex flex-col"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#154A14] text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="type-card text-[#1F2421]">
                    {val.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] text-[#525B56] leading-relaxed">
                    {val.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Our Activities */}
      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-[#154A14] mb-2">
                Dokumentasi Program
              </p>
              <h2 className="type-page text-[#1F2421]">
                Kegiatan dan Pengabdian Masyarakat
              </h2>
              <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-[#525B56] leading-relaxed">
                Rangkaian penyuluhan hukum, diskusi tematik, layanan konsultasi warga, dan kegiatan
                sosial kelembagaan di Tangerang Selatan.
              </p>
            </div>
            <a
              href="/kegiatan"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/kegiatan');
              }}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#154A14] hover:text-[#10380F] whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua Kegiatan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {publicActivities.map((act) => (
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
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#66706A] mb-2">
                      <span className="font-medium text-[#154A14]">{act.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatIndonesianDate(act.date)}</span>
                    </div>
                    <h3 className="type-card text-[#1F2421] leading-snug">
                      {act.title}
                    </h3>
                    <p className="mt-2 text-[14px] text-[#525B56] leading-relaxed line-clamp-2">
                      {act.shortDescription}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#E3E8E3] flex items-center gap-1.5 text-[12.5px] text-[#66706A]">
                    <MapPin className="w-3.5 h-3.5 text-[#154A14] shrink-0" aria-hidden="true" />
                    <span className="truncate">{act.location}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Our Team */}
      <section className="bg-[#F7F9F6] border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-[#154A14] mb-2">
                Struktur &amp; Personel
              </p>
              <h2 className="type-page text-[#1F2421]">
                Tim Profesional Kami
              </h2>
              <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-[#525B56] leading-relaxed">
                Susunan tim pelaksana layanan konsultasi dan advokasi. Data placeholder dapat
                diperbarui melalui dashboard admin sesuai struktur resmi pengurus.
              </p>
            </div>
            <a
              href="/tim"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tim');
              }}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#154A14] hover:text-[#10380F] whitespace-nowrap shrink-0"
            >
              <span>Lihat Profil Tim</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {publicTeam.map((member) => (
              <article
                key={member.id}
                className="surface-card-interactive overflow-hidden flex flex-col"
              >
                <div className="aspect-square bg-[#EAF1E8] border-b border-[#E3E8E3] flex items-center justify-center">
                  {member.photoUrl ? (
                    <InstitutionalImage
                      src={member.photoUrl}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-[#154A14] p-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-white border border-[#E3E8E3] flex items-center justify-center mb-3">
                        <User className="w-8 h-8 text-[#154A14]" aria-hidden="true" />
                      </div>
                      <span className="text-[12.5px] font-medium text-[#154A14]/85">
                        Foto Resmi (Placeholder)
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="type-card text-[#1F2421]">
                      {member.name}
                    </h3>
                    <p className="mt-1 text-[13px] font-medium text-[#154A14]">{member.role}</p>
                    <p className="mt-2.5 text-[13px] text-[#525B56] leading-relaxed">
                      Spesialisasi: {member.specialization}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#E3E8E3]">
                    <a
                      href={`/tim/${member.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/tim/${member.slug}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#154A14] hover:text-[#10380F]"
                    >
                      <span>Lihat Profil</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Latest Articles */}
      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold text-[#154A14] mb-2">
                Publikasi &amp; Literasi
              </p>
              <h2 className="type-page text-[#1F2421]">
                Informasi dan Wawasan Hukum
              </h2>
              <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-[#525B56] leading-relaxed">
                Artikel edukasi hukum praktis dan catatan kegiatan untuk membantu masyarakat
                memahami hak serta prosedur hukum sehari-hari.
              </p>
            </div>
            <a
              href="/artikel"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/artikel');
              }}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#154A14] hover:text-[#10380F] whitespace-nowrap shrink-0"
            >
              <span>Semua Artikel</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestArticles.map((article) => (
              <article
                key={article.id}
                className="surface-card-interactive overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#F7F9F6] border-b border-[#E3E8E3]">
                  <InstitutionalImage
                    src={article.imageUrl}
                    alt={article.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#66706A] mb-2.5">
                      <span className="font-medium text-[#154A14]">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {formatIndonesianDate(article.publishedAt)}
                      </span>
                    </div>
                    <h3 className="type-card text-[#1F2421] leading-snug">
                      <a
                        href={`/artikel/${article.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/artikel/${article.slug}`);
                        }}
                        className="hover:text-[#154A14] transition-colors"
                      >
                        {article.title}
                      </a>
                    </h3>
                    <p className="mt-2.5 text-[14px] text-[#525B56] leading-relaxed line-clamp-3">
                      {article.summary}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E3E8E3] flex items-center justify-between">
                    <a
                      href={`/artikel/${article.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/artikel/${article.slug}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#154A14] hover:text-[#10380F]"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <span className="inline-flex items-center gap-1 text-[12.5px] text-[#66706A]">
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      {article.readTimeMinutes} mnt
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Consultation CTA */}
      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
