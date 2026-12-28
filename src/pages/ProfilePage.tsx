import { CheckCircle2 } from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { InstitutionalImage } from '../components/common/InstitutionalImage';
import { PageHero } from '../components/common/PageHero';
import { Alert, Card } from '../components/ui';
import { useCms } from '../context/CmsContext';
import { IMAGE_ASSETS } from '../data/seedData';

interface ProfilePageProps {
  onNavigate: (path: string) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { profile, activities } = useCms();
  const docs = activities.filter((a) => a.status === 'published').slice(0, 3);

  return (
    <div>
      <PageHero
        eyebrow="Tentang Organisasi"
        title="Profil LBH Ansor Tangerang Selatan"
        description="Informasi kelembagaan, visi, misi, nilai dasar, serta komitmen pelayanan bantuan hukum bagi masyarakat di wilayah Tangerang Selatan."
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Profil Kami' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <Alert tone="info">{profile.legalNote}</Alert>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div>
                <h2 className="type-section text-[#1F2421]">
                  {profile.historyTitle}
                </h2>
                <p className="mt-4 text-[15px] text-[#1F2421] leading-relaxed">
                  {profile.historyContent}
                </p>
              </div>

              <div className="pt-8 border-t border-[#E3E8E3]">
                <h2 className="type-section text-[#1F2421]">
                  Peran dan Fungsi Kelembagaan
                </h2>
                <p className="mt-4 text-[15px] text-[#1F2421] leading-relaxed">
                  {profile.profileContent}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Card padding="none" className="overflow-hidden">
                <div className="aspect-[4/3] bg-[#F7F9F6]">
                  <InstitutionalImage
                    src={IMAGE_ASSETS.orgMeeting}
                    alt="Koordinasi kelembagaan LBH Ansor Tangerang Selatan"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 bg-white border-t border-[#E3E8E3]">
                  <p className="text-[12.5px] font-semibold text-[#154A14]">
                    Dokumentasi Kelembagaan
                  </p>
                  <p className="mt-1 text-[14px] text-[#525B56] leading-relaxed">
                    Koordinasi program edukasi hukum dan layanan konsultasi masyarakat di Tangerang Selatan.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="bg-[#F7F9F6] border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <Card padding="lg" className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-[13px] font-semibold text-[#154A14] mb-2">
                  Arah Pengabdian
                </p>
                <h2 className="type-section text-[#1F2421]">Visi Organisasi</h2>
                <p className="mt-4 text-[15px] text-[#1F2421] leading-relaxed">
                  {profile.vision}
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-[#E3E8E3] text-[12.5px] text-[#66706A]">
                Dapat disesuaikan melalui Dashboard Admin &gt; Profil Organisasi.
              </p>
            </Card>

            <Card padding="lg" className="lg:col-span-7">
              <p className="text-[13px] font-semibold text-[#154A14] mb-2">
                Langkah Strategis
              </p>
              <h2 className="type-section text-[#1F2421]">Misi Organisasi</h2>
              <ul className="mt-5 space-y-4">
                {profile.missions.map((mission, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="text-[14.5px] sm:text-[15px] text-[#1F2421] leading-relaxed">
                      {mission}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Nilai & Prinsip + Komitmen Masyarakat */}
      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="type-page text-[#1F2421]">
              Nilai dan Prinsip Organisasi
            </h2>
            <p className="mt-3 text-[15px] text-[#525B56] leading-relaxed">
              Landasan etika yang menjadi pegangan dalam berinteraksi dengan masyarakat pemohon layanan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {profile.values.map((val, idx) => (
              <div
                key={val.id}
                className="p-6 bg-[#F7F9F6] border border-[#E3E8E3] rounded-xl"
              >
                <p className="font-mono-tabular text-[13px] font-semibold text-[#154A14] mb-2">
                  0{idx + 1}.
                </p>
                <h3 className="type-card text-[#1F2421]">
                  {val.title}
                </h3>
                <p className="mt-2 text-[14px] text-[#525B56] leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 p-6 sm:p-8 bg-[#EAF1E8] border border-[#C6D8C2] rounded-xl">
            <h2 className="type-section text-[#1F2421]">
              Komitmen terhadap Masyarakat
            </h2>
            <p className="mt-3 text-[15px] text-[#1F2421] leading-relaxed max-w-4xl">
              {profile.communityCommitment}
            </p>
          </div>
        </div>
      </section>

      {/* Dokumentasi Organisasi */}
      <section className="bg-[#F7F9F6] border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="type-section text-[#1F2421]">Dokumentasi Organisasi</h2>
              <p className="mt-1.5 text-[14px] text-[#525B56]">
                Cuplikan kegiatan penyuluhan, diskusi hukum, dan konsultasi masyarakat.
              </p>
            </div>
            <a
              href="/kegiatan"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/kegiatan');
              }}
              className="text-[14px] font-semibold text-[#154A14] hover:underline"
            >
              Lihat Galeri Lengkap
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {docs.map((item) => (
              <Card key={item.id} padding="none" className="overflow-hidden">
                <div className="aspect-[4/3] bg-[#F7F9F6]">
                  <InstitutionalImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-[12.5px] text-[#154A14] font-medium">{item.category}</p>
                  <h3 className="mt-1 type-card text-[#1F2421]">
                    {item.title}
                  </h3>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
