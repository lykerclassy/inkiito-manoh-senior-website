import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import type { CampusGalleryItem, PageRoute } from '../types/school';
import { GalleryLightboxModal } from '../components/GalleryLightboxModal';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface GalleryPageProps {
  items: CampusGalleryItem[];
  onNavigate: (route: PageRoute) => void;
}

type GalleryFilter = 'All' | CampusGalleryItem['category'];

export function GalleryPage({ items, onNavigate }: GalleryPageProps) {
  const [category, setCategory] = useState<GalleryFilter>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems =
    category === 'All' ? items : items.filter((item) => item.category === category);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  return (
    <div>
      <PageHeader
        kicker="Visual Archive · Facilities & Student Life"
        title="Official School Photo Gallery"
        description="Explore photographs across our academic blocks, chemistry and robotics laboratories, boarding quarters, cultural stages, and athletics grounds."
        currentPageLabel="Gallery"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-6 lg:flex-row lg:items-center">
            <div
              role="group"
              aria-label="Filter gallery photos by category"
              className="flex flex-wrap gap-1.5 self-start rounded-lg bg-[#F2EFE9] p-1"
            >
              {(
                ['All', 'School Facilities', 'Student Labs', 'Sports & Activities'] as const
              ).map((tab) => {
                const active = category === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setCategory(tab);
                      setLightboxIndex(null);
                    }}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0E233F] text-white'
                        : 'text-[#4E5968] hover:text-[#0E233F]'
                    }`}
                  >
                    {tab === 'All' ? 'All Photos' : tab}
                  </button>
                );
              })}
            </div>

            <p className="text-xs font-medium text-[#4E5968] tabular-nums">
              {filteredItems.length} {filteredItems.length === 1 ? 'photograph' : 'photographs'} ·
              Select any photograph to expand
            </p>
          </div>

          {filteredItems.length === 0 ? (
            <div className="mt-8 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-8 text-center">
              <p className="font-serif text-lg font-bold text-[#0E233F]">
                No photographs in this category
              </p>
              <button
                type="button"
                onClick={() => setCategory('All')}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-md bg-[#0E233F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#16355E]"
              >
                Show All Photos
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    aria-label={`View photograph: ${item.title}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EFE9] text-left focus-visible:z-10"
                  >
                    <ImageWithFallback
                      src={item.image}
                      alt={item.imageAlt}
                      fallbackTitle={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#0E233F]/85 text-white opacity-90 transition-opacity group-hover:bg-[#7D1D25] group-hover:opacity-100"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs font-medium text-[#4E5968]">
                        <span className="font-semibold text-[#7D1D25]">{item.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.location}</span>
                      </p>
                      <h2 className="mt-1.5 font-serif text-lg font-bold leading-snug text-[#0E233F]">
                        {item.title}
                      </h2>
                    </div>
                    {item.caption && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4E5968]">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <GalleryLightboxModal
        items={filteredItems}
        activeIndex={lightboxIndex}
        showMetadata
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}
