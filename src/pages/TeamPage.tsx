import { ArrowRight, User } from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { InstitutionalImage } from '../components/common/InstitutionalImage';
import { PageHero } from '../components/common/PageHero';
import { Alert } from '../components/ui';
import { useCms } from '../context/CmsContext';

interface TeamPageProps {
  onNavigate: (path: string) => void;
}

export function TeamPage({ onNavigate }: TeamPageProps) {
  const { team } = useCms();
  const publicTeam = [...team]
    .filter((m) => m.status === 'published')
    .sort((a, b) => a.order - b.order);

  return (
    <div>
      <PageHero
        eyebrow="Personel & Pengurus"
        title="Tim LBH Ansor Tangerang Selatan"
        description="Struktur pelaksana layanan konsultasi, penyuluhan hukum, dan pendampingan masyarakat."
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Tim Kami' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
          <Alert tone="info">
            Seluruh entri di bawah ini menggunakan format{' '}
            <strong className="font-semibold">Placeholder</strong> sampai data asli (nama lengkap,
            foto resmi, pendidikan, lisensi profesi, dan pengalaman pengurus) dimasukkan melalui menu{' '}
            <strong>Admin &gt; Tim Kami</strong>.
          </Alert>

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
                      <div className="w-20 h-20 rounded-full bg-white border border-[#E3E8E3] flex items-center justify-center mb-3">
                        <User className="w-9 h-9 text-[#154A14]" aria-hidden="true" />
                      </div>
                      <span className="text-[12.5px] font-medium text-[#154A14]/85">
                        Foto Resmi Belum Diunggah
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="type-card text-[#1F2421]">
                      {member.name}
                    </h2>
                    <p className="mt-1 text-[13px] font-semibold text-[#154A14]">{member.role}</p>
                    <p className="mt-3 text-[13px] text-[#525B56] leading-relaxed">
                      <span className="font-medium text-[#1F2421]">Keahlian:</span>{' '}
                      {member.specialization}
                    </p>
                    <p className="mt-1.5 text-[13px] text-[#525B56] leading-relaxed">
                      <span className="font-medium text-[#1F2421]">Pendidikan:</span>{' '}
                      {member.education}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E3E8E3]">
                    <a
                      href={`/tim/${member.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/tim/${member.slug}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#154A14] hover:text-[#10380F]"
                    >
                      <span>Detail Profil</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
