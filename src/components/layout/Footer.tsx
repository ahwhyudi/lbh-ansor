import { Mail, MapPin, Phone, Scale, ShieldCheck } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { formatWhatsAppLink } from '../../utils/validation';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { profile, contact } = useCms();

  const handleLink = (path: string) => {
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#F7F9F6] border-t border-[#E3E8E3] text-[#1F2421]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Kolom 1: Identitas Organisasi */}
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/');
              }}
              className="inline-flex items-center gap-2.5 rounded-lg"
            >
              <span className="w-9 h-9 rounded-lg bg-[#154A14] text-white flex items-center justify-center shrink-0">
                <Scale className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span className="font-heading font-semibold text-[15px] text-[#1F2421]">
                {profile.name}
              </span>
            </a>
            <p className="mt-4 text-[14px] text-[#525B56] leading-relaxed">
              {profile.shortDescription}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] font-medium text-[#154A14]">
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-[#CBD3CB]">
                ·
              </span>
              <a
                href={contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Facebook
              </a>
              <span aria-hidden="true" className="text-[#CBD3CB]">
                ·
              </span>
              <a
                href={contact.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Kolom 2: Navigasi Website */}
          <div>
            <h3 className="font-heading font-semibold text-[14px] text-[#1F2421] mb-4">
              Navigasi Website
            </h3>
            <ul className="space-y-2.5 text-[14px] text-[#525B56]">
              {[
                { label: 'Beranda', path: '/' },
                { label: 'Profil Kami', path: '/profil' },
                { label: 'Layanan Hukum', path: '/layanan' },
                { label: 'Tim Kami', path: '/tim' },
                { label: 'Kegiatan', path: '/kegiatan' },
                { label: 'Artikel & Berita', path: '/artikel' },
                { label: 'Kontak & Konsultasi', path: '/kontak' },
              ].map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLink(item.path);
                    }}
                    className="hover:text-[#154A14] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Informasi Kontak */}
          <div>
            <h3 className="font-heading font-semibold text-[14px] text-[#1F2421] mb-4">
              Informasi Kontak
            </h3>
            <ul className="space-y-3.5 text-[14px] text-[#525B56]">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#154A14] mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <span className="block text-[12.5px] text-[#66706A]">WhatsApp Layanan</span>
                  <a
                    href={formatWhatsAppLink(contact.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1F2421] font-medium hover:text-[#154A14]"
                  >
                    {contact.whatsappDisplay}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#154A14] mt-1 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[12.5px] text-[#66706A]">Email Resmi</span>
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-[#1F2421] font-medium hover:text-[#154A14] break-all"
                  >
                    {contact.email}
                  </a>
                </div>
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-[#E3E8E3]">
              <p className="text-[12.5px] font-medium text-[#1F2421] mb-1">Jam Operasional</p>
              {contact.operationalHours.map((line, i) => (
                <p key={i} className="text-[12.5px] text-[#525B56] leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          </div>

          {/* Kolom 4: Alamat Kantor & Portal Admin */}
          <div>
            <h3 className="font-heading font-semibold text-[14px] text-[#1F2421] mb-4">
              Alamat Kantor
            </h3>
            <div className="flex items-start gap-2.5 text-[14px] text-[#525B56]">
              <MapPin className="w-4 h-4 text-[#154A14] mt-1 shrink-0" aria-hidden="true" />
              <div>
                <p className="leading-relaxed">{contact.address}</p>
                <p className="mt-1 text-[12.5px] text-[#66706A]">{contact.cityRegion}</p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E3E8E3]">
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  handleLink('/admin');
                }}
                className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#154A14] hover:text-[#10380F] transition-colors"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Portal Admin CMS</span>
              </a>
              <p className="mt-1.5 text-[12.5px] text-[#525B56] leading-relaxed">
                Pengelolaan konten layanan, artikel, kegiatan, dan permohonan konsultasi.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E3E8E3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[12.5px] text-[#525B56]">
          <p>
            &copy; {new Date().getFullYear()} {profile.name}. Seluruh hak cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="/sitemap"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/sitemap');
              }}
              className="hover:text-[#154A14] transition-colors"
            >
              Peta Situs
            </a>
            <span aria-hidden="true" className="text-[#CBD3CB]">
              ·
            </span>
            <a
              href="/kontak"
              onClick={(e) => {
                e.preventDefault();
                handleLink('/kontak');
              }}
              className="hover:text-[#154A14] transition-colors"
            >
              Kebijakan Privasi Konsultasi
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
