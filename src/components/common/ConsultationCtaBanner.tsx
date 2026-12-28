import { ArrowRight } from 'lucide-react';
import { useCms } from '../../context/CmsContext';

interface ConsultationCtaBannerProps {
  onNavigate: (path: string) => void;
}

export function ConsultationCtaBanner({ onNavigate }: ConsultationCtaBannerProps) {
  const { settings } = useCms();

  return (
    <section className="bg-[#154A14] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="type-page text-white">
              {settings.ctaHeadline}
            </h2>
            <p className="mt-3.5 text-[15px] sm:text-[16px] text-white/85 leading-relaxed">
              {settings.ctaDescription}
            </p>
          </div>
          <div className="shrink-0">
            <a
              href="/kontak"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/kontak');
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 bg-white text-[#154A14] font-semibold text-[14px] rounded-lg hover:bg-[#EAF1E8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#154A14]"
            >
              <span>Hubungi Kami</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
