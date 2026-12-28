import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';

interface PageHeroProps {
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  eyebrow?: string;
}

export function PageHero({
  title,
  description,
  breadcrumbs,
  onNavigate,
  eyebrow,
}: PageHeroProps) {
  return (
    <section className="bg-[#F7F9F6] border-b border-[#E3E8E3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16">
        <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
        {eyebrow && (
          <p className="text-[13px] font-semibold text-[#154A14] mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="type-page text-[#1F2421] max-w-3xl">
          {title}
        </h1>
        <p className="mt-3.5 text-[15px] sm:text-[16px] text-[#525B56] max-w-2xl leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}
