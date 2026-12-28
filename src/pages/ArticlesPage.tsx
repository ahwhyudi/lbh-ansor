import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Calendar, Search } from 'lucide-react';
import { ConsultationCtaBanner } from '../components/common/ConsultationCtaBanner';
import { InstitutionalImage } from '../components/common/InstitutionalImage';
import { PageHero } from '../components/common/PageHero';
import {
  Button,
  EmptyState,
  FilterTabs,
  Input,
  Pagination,
  buttonClasses,
} from '../components/ui';
import { useCms } from '../context/CmsContext';
import { filterArticles, formatIndonesianDate, paginateItems } from '../utils/validation';

interface ArticlesPageProps {
  onNavigate: (path: string) => void;
}

export function ArticlesPage({ onNavigate }: ArticlesPageProps) {
  const { articles, articleCategories } = useCms();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [page, setPage] = useState(1);

  const categoryOptions = useMemo(
    () => ['Semua', ...articleCategories.map((cat) => cat.name)],
    [articleCategories]
  );

  const filtered = useMemo(() => {
    return filterArticles(articles, searchQuery, selectedCategory, true).sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt)
    );
  }, [articles, searchQuery, selectedCategory]);

  const popularArticles = useMemo(() => {
    return [...articles]
      .filter((a) => a.status === 'published')
      .sort((a, b) => b.views - a.views)
      .slice(0, 4);
  }, [articles]);

  const paginated = paginateItems(filtered, page, 4);

  return (
    <div>
      <PageHero
        eyebrow="Publikasi & Edukasi"
        title="Artikel dan Berita Hukum"
        description="Wawasan hukum praktis, ulasan peraturan perundang-undangan, serta kabar pengabdian masyarakat LBH Ansor Tangerang Selatan."
        breadcrumbs={[
          { label: 'Beranda', href: '/' },
          { label: 'Artikel & Berita' },
        ]}
        onNavigate={onNavigate}
      />

      <section className="bg-white border-b border-[#E3E8E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Main Editorial Feed */}
            <div className="lg:col-span-8 space-y-8">
              <div className="space-y-4">
                <div className="relative">
                  <label htmlFor="article-search-input" className="sr-only">
                    Cari artikel hukum
                  </label>
                  <Search
                    className="w-4 h-4 text-[#66706A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <Input
                    id="article-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Cari topik, judul artikel, atau kata kunci hukum..."
                    className="pl-10"
                  />
                </div>

                <FilterTabs
                  options={categoryOptions}
                  value={selectedCategory}
                  onChange={(val) => {
                    setSelectedCategory(val);
                    setPage(1);
                  }}
                  ariaLabel="Filter kategori artikel"
                />
              </div>

              {paginated.items.length === 0 ? (
                <EmptyState
                  title="Tidak ada artikel yang sesuai dengan pencarian Anda"
                  description="Coba kata kunci lain atau kembalikan filter kategori ke semua topik."
                  action={
                    <Button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('Semua');
                        setPage(1);
                      }}
                    >
                      Reset Pencarian
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-6">
                  {paginated.items.map((article) => (
                    <article
                      key={article.id}
                      className="surface-card-interactive grid grid-cols-1 sm:grid-cols-12 overflow-hidden"
                    >
                      <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#F7F9F6]">
                        <InstitutionalImage
                          src={article.imageUrl}
                          alt={article.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[#66706A] mb-2">
                            <span className="font-semibold text-[#154A14]">{article.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                              {formatIndonesianDate(article.publishedAt)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                              {article.readTimeMinutes} mnt baca
                            </span>
                          </div>

                          <h2 className="type-card text-[18px] text-[#1F2421] leading-snug">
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
                          </h2>
                          <p className="mt-2.5 text-[14px] text-[#525B56] leading-relaxed">
                            {article.summary}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#E3E8E3] flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[12.5px] text-[#66706A]">{article.author}</span>
                          <a
                            href={`/artikel/${article.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(`/artikel/${article.slug}`);
                            }}
                            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#154A14] hover:text-[#10380F]"
                          >
                            <span>Baca Selengkapnya</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}

                  <Pagination
                    currentPage={paginated.currentPage}
                    totalPages={paginated.totalPages}
                    totalItems={paginated.totalItems}
                    shownCount={paginated.items.length}
                    itemLabel="artikel"
                    onPageChange={setPage}
                  />
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <div className="p-6 bg-[#F7F9F6] border border-[#E3E8E3] rounded-xl">
                <h2 className="type-card text-[#1F2421] mb-4">
                  Artikel Populer
                </h2>
                <div className="divide-y divide-[#E3E8E3]">
                  {popularArticles.map((item, idx) => (
                    <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                      <p className="text-[12px] text-[#154A14] font-medium mb-1 font-mono-tabular">
                        0{idx + 1}. {item.category}
                      </p>
                      <a
                        href={`/artikel/${item.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/artikel/${item.slug}`);
                        }}
                        className="text-[14px] font-semibold text-[#1F2421] hover:text-[#154A14] leading-snug block transition-colors"
                      >
                        {item.title}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-[#EAF1E8] border border-[#C6D8C2] rounded-xl">
                <h2 className="type-card text-[#1F2421]">
                  Punya Pertanyaan Hukum?
                </h2>
                <p className="mt-2 text-[14px] text-[#1F2421]/85 leading-relaxed">
                  Jika Anda membutuhkan penjelasan lebih lanjut terkait persoalan hukum yang sedang
                  dihadapi, silakan ajukan konsultasi awal.
                </p>
                <a
                  href="/kontak"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/kontak');
                  }}
                  className={buttonClasses('primary', 'md', 'mt-4')}
                >
                  <span>Ajukan Konsultasi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ConsultationCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
