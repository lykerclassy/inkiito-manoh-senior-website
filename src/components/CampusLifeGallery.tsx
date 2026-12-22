import { useMemo, useState } from 'react';
import { ArrowRight, ZoomIn } from 'lucide-react';
import type { CampusShowcaseItem } from '../types/school';
import { GalleryLightboxModal } from './GalleryLightboxModal';
import { ImageWithFallback } from './ImageWithFallback';
import { ScrollReveal } from './ScrollReveal';

interface CampusLifeGalleryProps {
  items: CampusShowcaseItem[];
  onExploreMore?: () => void;
  kickerLabel?: string;
  headingTitle?: string;
  ctaLabel?: string;
  showFullDescription?: boolean;
}

export function CampusLifeGallery({
  items,
  onExploreMore,
  kickerLabel = 'Campus Life & Facilities',
  headingTitle = 'Inside Our Facilities, Laboratories & Sports Grounds',
  ctaLabel = 'Explore Campus Life',
  showFullDescription = false,
}: CampusLifeGalleryProps) {
  const [category, setCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique: string[] = [];
    for (const item of items) {
      const cat = item.category?.trim();
      if (cat && !unique.includes(cat)) {
        unique.push(cat);
      }
    }
    return unique;
  }, [items]);

  const filteredItems =
    category === 'All' ? items : items.filter((item) => item.category === category);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  return (
    <section
      id="campus-life"
      aria-labelledby="campus-life-heading"
      className="border-t border-[#E4DFD5] bg-[#F2EFE9] py-16 sm:py-20 lg:py-24"
    >
      <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              {kickerLabel}
            </p>
            <h2
              id="campus-life-heading"
              className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0E233F]"
            >
              {headingTitle}
            </h2>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto">
            <div
              role="group"
              aria-label="Filter campus life showcase by area"
              className="scrollbar-none flex w-full snap-x flex-nowrap gap-1.5 overflow-x-auto rounded-lg border border-[#E4DFD5] bg-white p-1 sm:w-auto sm:flex-wrap sm:overflow-visible"
            >
              {(['All', ...categories] as const).map((tab) => {
                const isSelected = category === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setCategory(tab);
                      setLightboxIndex(null);
                    }}
                    className={`min-h-[44px] shrink-0 snap-start rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-[40px] ${
                      isSelected
                        ? 'bg-[#0E233F] text-white'
                        : 'text-[#4E5968] hover:text-[#0E233F]'
                    }`}
                  >
                    {tab === 'All' ? 'All Campus' : tab}
                  </button>
                );
              })}
            </div>

            {onExploreMore && (
              <button
                type="button"
                onClick={onExploreMore}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white sm:w-auto"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="mt-10 rounded-lg border border-[#E4DFD5] bg-white p-8 text-center">
            <p className="font-serif text-lg font-bold text-[#0E233F]">
              No campus life highlights in this view
            </p>
            <p className="mt-2 text-sm text-[#4E5968]">
              Select another campus area above to read student life highlights and view photographs.
            </p>
          </div>
        ) : (
          <div
            className={`mt-10 grid grid-cols-1 gap-6 ${
              showFullDescription ? 'md:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {filteredItems.map((item, idx) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-white"
              >
                <button
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={`Zoom image: ${item.title}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF8F5] text-left focus-visible:z-10"
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={item.imageAlt}
                    fallbackTitle={item.title}
                    loading={idx < 4 ? 'eager' : 'lazy'}
                    className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.04]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#0E233F]/85 text-white opacity-90 transition-opacity group-hover:bg-[#7D1D25] group-hover:opacity-100"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </button>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <p className="text-xs font-medium text-[#4E5968]">
                      <span className="font-semibold text-[#7D1D25]">{item.category}</span>
                      {item.location && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{item.location}</span>
                        </>
                      )}
                    </p>
                    <h3 className="mt-1.5 font-serif text-base font-bold leading-snug text-[#0E233F]">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-2 text-xs font-medium leading-relaxed text-[#17202E]">
                        {item.caption}
                      </p>
                    )}
                  </div>
                  {item.description && (
                    <p
                      className={`mt-2 text-xs leading-relaxed text-[#4E5968] ${
                        showFullDescription ? '' : 'line-clamp-3'
                      }`}
                    >
                      {item.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </ScrollReveal>

      <GalleryLightboxModal
        items={filteredItems}
        activeIndex={lightboxIndex}
        showMetadata
        onSelectIndex={setLightboxIndex}
      />
    </section>
  );
}
