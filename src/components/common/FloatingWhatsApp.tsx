import { MessageCircle } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { formatWhatsAppLink } from '../../utils/validation';

export function FloatingWhatsApp() {
  const { contact } = useCms();
  const waHref = formatWhatsAppLink(
    contact.whatsappNumber,
    'Halo LBH Ansor Tangerang Selatan, saya ingin menanyakan informasi layanan konsultasi hukum.'
  );

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Konsultasi via WhatsApp LBH Ansor Tangerang Selatan"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 inline-flex items-center justify-center gap-2.5 min-h-[48px] min-w-[48px] px-3.5 sm:px-4 py-3 bg-[#154A14] hover:bg-[#10380F] text-white text-[14px] font-semibold rounded-full border border-white/15 shadow-[var(--shadow-md)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#154A14] focus-visible:ring-offset-2"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Layanan</span>
    </a>
  );
}
