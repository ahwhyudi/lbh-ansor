import { useState } from 'react';
import { ArrowLeft, BookOpen, Calendar, Check, Copy, Share2, User } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { InstitutionalImage } from '../components/common/InstitutionalImage';
import { Button, buttonClasses } from '../components/ui';
import { useCms } from '../context/CmsContext';
import { formatIndonesianDate } from '../utils/validation';

interface ArticleDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ArticleDetailPage({ slug, onNavigate }: ArticleDetailPageProps) {
  const { articles } = useCms();
  const [copied, setCopied] = useState(false);

  const article = articles.find((a) => a.slug === slug && a.status === 'published');

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="type-page text-[#1F2421]">Artikel Tidak Ditemukan</h1>
        <p className="text-[14.5px] text-[#525B56]">
          Artikel yang Anda cari belum tersedia atau berstatus draf.
        </p>
        <Button onClick={() => onNavigate('/artikel')} className="mt-2">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Artikel &amp; Berita</span>
        </Button>
      </div>
    );
  }

  const related = articles
    .filter((a) => a.id !== article.id && a.status === 'published')
    .sort((a, b) =>
      a.category === article.category ? -1 : b.publishedAt.localeCompare(a.publishedAt)
    )
    .slice(0, 3);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${article.title} — LBH Ansor Tangerang Selatan (${window.location.href})`
  )}`;

  return (
    <div>
      <article className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
          <Breadcrumbs
            items={[
              { label: 'Beranda', href: '/' },
              { label: 'Artikel & Berita', href: '/artikel' },
              { label: article.category },
            ]}
            onNavigate={onNavigate}
          />

          <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-[#66706A] mb-3">
            <span className="font-semibold text-[#154A14]">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {formatIndonesianDate(article.publishedAt)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              {article.readTimeMinutes} menit baca
            </span>
          </div>

          <h1 className="type-display text-[#1F2421]">
            {article.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E3E8E3]">
            <div className="inline-flex items-center gap-2 text-[14px] text-[#525B56]">
              <User className="w-4 h-4 text-[#154A14]" aria-hidden="true" />
              <span>{article.author}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleCopyLink}>
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#154A14]" aria-hidden="true" />
                    <span>Tautan Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salin Tautan</span>
                  </>
                )}
              </Button>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('soft', 'sm')}
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bagikan</span>
              </a>
            </div>
          </div>

          <div className="mt-8 aspect-[16/9] rounded-xl overflow-hidden border border-[#E3E8E3] bg-[#F7F9F6]">
            <InstitutionalImage
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
              priority
            />
          </div>

          {article.sections.length >= 2 && (
            <nav
              aria-label="Daftar Isi Artikel"
              className="mt-8 p-5 bg-[#F7F9F6] border border-[#E3E8E3] rounded-xl"
            >
              <h2 className="font-heading font-semibold text-[14px] text-[#1F2421] mb-2.5">
                Daftar Isi Artikel
              </h2>
              <ol className="space-y-1.5 text-[14px] text-[#154A14] list-decimal list-inside">
                {article.sections.map((sec) => (
                  <li key={sec.id}>
                    <a href={`#${sec.id}`} className="hover:underline">
                      {sec.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="mt-8 max-w-prose space-y-8">
            <p className="text-[16px] sm:text-[17.5px] text-[#1F2421] leading-relaxed font-medium">
              {article.summary}
            </p>

            {article.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-4">
                <h2 className="type-section text-[#1F2421]">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[15.5px] text-[#1F2421] leading-[1.8]">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-[#E3E8E3]">
            <button
              type="button"
              onClick={() => onNavigate('/artikel')}
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#154A14] hover:text-[#10380F] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Daftar Artikel</span>
            </button>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-[#F7F9F6] border-b border-[#E3E8E3]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <h2 className="type-section text-[#1F2421] mb-6">
              Artikel Terkait
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <article
                  key={item.id}
                  className="surface-card-interactive overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#F7F9F6] border-b border-[#E3E8E3]">
                    <InstitutionalImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[12.5px] font-medium text-[#154A14] mb-1.5">
                        {item.category}
                      </p>
                      <h3 className="type-card text-[#1F2421] leading-snug">
                        <a
                          href={`/artikel/${item.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/artikel/${item.slug}`);
                          }}
                          className="hover:text-[#154A14]"
                        >
                          {item.title}
                        </a>
                      </h3>
                    </div>
                    <p className="mt-3 text-[12.5px] text-[#66706A]">
                      {formatIndonesianDate(item.publishedAt)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
