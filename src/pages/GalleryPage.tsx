import { useMemo, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { GALLERY_CATEGORIES } from '../data/schoolData';
import type { CampusGalleryItem, PageRoute } from '../types/school';
import { GalleryLightboxModal } from '../components/GalleryLightboxModal';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface GalleryPageProps {
  items: CampusGalleryItem[];
  onNavigate: (route: PageRoute) => void;
}

export function GalleryPage({ items, onNavigate }: GalleryPageProps) {
  const [category, setCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const cat = item.category?.trim();
      if (!cat) continue;
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts;
  }, [items]);

  const allCategories = useMemo(() => {
    const seen = new Set<string>(GALLERY_CATEGORIES);
    const extras: string[] = [];
    for (const item of items) {
      const cat = item.category?.trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        extras.push(cat);
      }
    }
    return [...GALLERY_CATEGORIES, ...extras];
  }, [items]);

  const filteredItems =
    category === 'All' ? items : items.filter((item) => item.category === category);

  return (
    <div>
      <PageHeader
        kicker="Visual Archive · Categorised Photography"
        title="Official School Photo Gallery"
        description="Browse campus photography organised by area — from laboratories, libraries, and boarding houses to athletics, clubs, and cultural life."
        currentPageLabel="Gallery"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-4 border-b border-[#E4DFD5] pb-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Select Category ({allCategories.length} categories)
              </p>
              <p className="text-xs font-medium text-[#4E5968] tabular-nums">
                {filteredItems.length} {filteredItems.length === 1 ? 'photograph' : 'photographs'} ·
                Click any photo to view full size
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter gallery photos by category"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setLightboxIndex(null);
                }}
                className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  category === 'All'
                    ? 'border-[#0E233F] bg-[#0E233F] text-white'
                    : 'border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F] hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]'
                }`}
              >
                <span>All Photos</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    category === 'All' ? 'text-slate-200' : 'text-[#64748B]'
                  }`}
                >
                  {items.length}
                </span>
              </button>

              {allCategories.map((cat) => {
                const count = categoryCounts.get(cat) ?? 0;
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setLightboxIndex(null);
                    }}
                    className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#0E233F] bg-[#0E233F] text-white'
                        : count > 0
                        ? 'border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F] hover:border-[#0E233F]/40 hover:bg-[#F2EFE9]'
                        : 'border-[#EAE6DD] bg-white text-[#64748B] hover:border-[#D4CEC2] hover:text-[#0E233F]'
                    }`}
                  >
                    <span>{cat}</span>
                    {count > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-slate-200' : 'text-[#7D1D25]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="mt-8 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-10 text-center">
              <p className="font-serif text-lg font-bold text-[#0E233F]">
                No photographs added under “{category}” yet
              </p>
              <p className="mt-1.5 text-xs text-[#4E5968]">
                Administrators can upload photographs directly into this category from the Photo
                Gallery dashboard.
              </p>
              <button
                type="button"
                onClick={() => setCategory('All')}
                className="mt-5 inline-flex min-h-[42px] items-center rounded-md bg-[#0E233F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#16355E]"
              >
                Show All Photos
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View ${item.category} photograph`}
                  className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] text-left focus-visible:z-10"
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={item.imageAlt}
                    fallbackTitle={item.category}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#0E233F]/85 text-white opacity-90 transition-colors group-hover:bg-[#7D1D25] group-hover:opacity-100"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <GalleryLightboxModal
        items={filteredItems}
        activeIndex={lightboxIndex}
        showMetadata={false}
        onSelectIndex={setLightboxIndex}
      />
    </div>
  );
}
