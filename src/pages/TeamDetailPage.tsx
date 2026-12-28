import { ArrowLeft, Briefcase, GraduationCap, Shield, User } from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { InstitutionalImage } from '../components/common/InstitutionalImage';
import { PageHero } from '../components/common/PageHero';
import { Button } from '../components/ui';
import { useCms } from '../context/CmsContext';

interface TeamDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function TeamDetailPage({ slug, onNavigate }: TeamDetailPageProps) {
  const { team } = useCms();
  const member = team.find((m) => m.slug === slug && m.status === 'published');

  if (!member) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="type-page text-[#1F2421]">Profil Anggota Tidak Ditemukan</h1>
        <p className="text-[14.5px] text-[#525B56]">
          Data anggota tim yang Anda cari belum tersedia atau berstatus draf.
        </p>
        <Button onClick={() => onNavigate('/tim')} className="mt-2">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Halaman Tim</span>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHero
        eyebrow={member.role}
        title={member.name}
        description={member.shortBio}
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Tim Kami', href: '/tim' },
          { label: member.name },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="md:col-span-4">
              <div className="aspect-square rounded-xl overflow-hidden border border-[#E3E8E3] bg-[#EAF1E8] flex items-center justify-center">
                {member.photoUrl ? (
                  <InstitutionalImage
                    src={member.photoUrl}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center text-[#154A14]">
                    <div className="w-24 h-24 rounded-full bg-white border border-[#E3E8E3] flex items-center justify-center mb-3">
                      <User className="w-12 h-12" aria-hidden="true" />
                    </div>
                    <span className="text-[12.5px] font-medium">Foto Profil Placeholder</span>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-8 space-y-6">
              <div className="p-6 bg-[#F7F9F6] border border-[#E3E8E3] rounded-xl space-y-4">
                <div className="flex items-start gap-3">
                  <GraduationCap
                    className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-[12.5px] font-semibold text-[#66706A]">
                      Pendidikan
                    </h2>
                    <p className="mt-1 text-[15px] text-[#1F2421]">{member.education}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E3E8E3] flex items-start gap-3">
                  <Shield className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-[12.5px] font-semibold text-[#66706A]">
                      Bidang Keahlian
                    </h2>
                    <p className="mt-1 text-[15px] text-[#1F2421]">{member.specialization}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E3E8E3] flex items-start gap-3">
                  <Briefcase
                    className="w-5 h-5 text-[#154A14] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-[12.5px] font-semibold text-[#66706A]">
                      Pengalaman Profesional
                    </h2>
                    <p className="mt-1 text-[15px] text-[#1F2421] leading-relaxed">
                      {member.experience}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/tim')}
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#154A14] hover:text-[#10380F] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Daftar Tim</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
