import { ArrowLeft, Home } from 'lucide-react';
import { Button } from '../components/ui';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <section className="bg-white border-b border-[#E3E8E3]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <p className="font-mono-tabular text-[14px] font-semibold text-[#154A14]">404</p>
        <h1 className="mt-2 type-display text-[#1F2421]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-4 text-[15.5px] text-[#525B56] leading-relaxed">
          Maaf, halaman atau tautan yang Anda akses tidak tersedia atau telah dipindahkan.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" onClick={() => onNavigate('/')}>
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Button>
          <Button variant="secondary" size="lg" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Halaman Sebelumnya</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
