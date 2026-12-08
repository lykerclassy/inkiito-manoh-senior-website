import type { PageRoute } from '../types/school';

interface PageHeaderProps {
  kicker: string;
  title: string;
  description: string;
  currentPageLabel: string;
  onNavigate: (route: PageRoute) => void;
}

export function PageHeader({
  kicker,
  title,
  description,
  currentPageLabel,
  onNavigate,
}: PageHeaderProps) {
  return (
    <section className="border-b border-slate-200 bg-[#0B1F3A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs font-medium text-slate-300">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home');
            }}
            className="hover:text-white"
          >
            Home
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-white">{currentPageLabel}</span>
        </nav>

        <p className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
          {kicker}
        </p>

        <h1 className="mt-3 max-w-3xl font-serif text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.12] font-bold tracking-tight text-white">
          {title}
        </h1>

        <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-slate-200 sm:text-lg">
          {description}
        </p>
      </div>
      <div aria-hidden="true" className="h-1.5 w-full bg-[#7A1C24]" />
    </section>
  );
}
