import { PageHero } from '../components/common/PageHero';
import { Card } from '../components/ui';
import { useCms } from '../context/CmsContext';
import { getPublicServices } from '../utils/validation';

interface SitemapPageProps {
  onNavigate: (path: string) => void;
}

export function SitemapPage({ onNavigate }: SitemapPageProps) {
  const { services, articles } = useCms();
  const publicServices = getPublicServices(services);
  const publicArticles = articles.filter((a) => a.status === 'published');

  const mainRoutes = [
    { label: 'Beranda', path: '/' },
    { label: 'Profil Kami', path: '/profil' },
    { label: 'Layanan Hukum', path: '/layanan' },
    { label: 'Tim Kami', path: '/tim' },
    { label: 'Kegiatan', path: '/kegiatan' },
    { label: 'Artikel & Berita', path: '/artikel' },
    { label: 'Kontak & Konsultasi', path: '/kontak' },
    { label: 'Portal Admin CMS', path: '/admin' },
  ];

  return (
    <div>
      <PageHero
        eyebrow="Struktur Navigasi"
        title="Peta Situs Website"
        description="Daftar lengkap halaman publik dan tautan SEO-friendly LBH Ansor Tangerang Selatan."
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Peta Situs' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <h2 className="type-card text-[#1F2421] mb-4">
                Halaman Utama
              </h2>
              <ul className="space-y-2.5 text-[14px] text-[#154A14]">
                {mainRoutes.map((r) => (
                  <li key={r.path}>
                    <a
                      href={r.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(r.path);
                      }}
                      className="hover:underline"
                    >
                      {r.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <h2 className="type-card text-[#1F2421] mb-4">
                Detail Layanan Hukum
              </h2>
              <ul className="space-y-2.5 text-[14px] text-[#154A14]">
                {publicServices.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`/layanan/${s.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/layanan/${s.slug}`);
                      }}
                      className="hover:underline"
                    >
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <h2 className="type-card text-[#1F2421] mb-4">
                Artikel &amp; Publikasi
              </h2>
              <ul className="space-y-2.5 text-[14px] text-[#154A14]">
                {publicArticles.map((a) => (
                  <li key={a.id}>
                    <a
                      href={`/artikel/${a.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/artikel/${a.slug}`);
                      }}
                      className="hover:underline"
                    >
                      {a.title}
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
