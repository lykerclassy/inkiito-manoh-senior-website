import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CAMPUS_GALLERY_ITEMS } from '../data/schoolData';
import type { CampusGalleryItem, PageRoute } from '../types/school';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface GalleryPageProps {
  items?: CampusGalleryItem[];
  onNavigate: (route: PageRoute) => void;
}

type GalleryFilter = 'All' | CampusGalleryItem['category'];

export function GalleryPage({
  items = CAMPUS_GALLERY_ITEMS,
  onNavigate,
}: GalleryPageProps) {
  const [category, setCategory] = useState<GalleryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomScale, setZoomScale] = useState<1 | 1.6>(1);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const matchesSearch =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.location.toLowerCase().includes(normalizedQuery) ||
      item.caption.toLowerCase().includes(normalizedQuery);
    return matchesCat && matchesSearch;
  });

  const activeItem =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setZoomScale(1);
      } else if (e.key === 'ArrowRight') {
        setZoomScale(1);
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setZoomScale(1);
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const openLightbox = (index: number) => {
    setZoomScale(1);
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setZoomScale(1);
    setLightboxIndex(null);
  };

  const goPrevious = () => {
    setZoomScale(1);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
    );
  };

  const goNext = () => {
    setZoomScale(1);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % filteredItems.length
    );
  };

  return (
    <div>
      <PageHeader
        kicker="School Photo Archive"
        title="Campus Gallery — Facilities, Laboratories & Athletics"
        description="Explore photographs across Inkiito Manoh Senior School: academic reading halls, STEM laboratories, varsity sports grounds, and annual cultural celebrations."
        currentPageLabel="Gallery"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Toolbar: Filter Tabs + Search + Campus Life Link */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center">
            <div
              role="group"
              aria-label="Filter gallery photos by category"
              className="flex flex-wrap gap-1.5 self-start rounded-lg bg-[#F1F5F9] p-1"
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
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {tab === 'All' ? 'All Photos' : tab}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setLightboxIndex(null);
                  }}
                  aria-label="Search gallery photos"
                  placeholder="Filter by facility or lab..."
                  className="block min-h-[44px] w-full rounded-md border border-slate-300 bg-white pr-3.5 pl-10 text-sm text-[#0B1F3A] placeholder:text-slate-400"
                />
              </div>

              <button
                type="button"
                onClick={() => onNavigate('campus-life')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
              >
                <span>Boarding &amp; Houses</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Count Indicator */}
          <p className="mt-6 text-xs font-medium text-slate-500 tabular-nums">
            Showing {filteredItems.length} of {items.length} campus photographs ·
            Click any image to open lightbox zoom
          </p>

          {/* Photo Grid */}
          {filteredItems.length === 0 ? (
            <div className="mt-8 rounded-lg border border-slate-200 bg-[#F8FAFC] p-8 text-center">
              <p className="font-serif text-lg font-bold text-[#0B1F3A]">
                No matching gallery photographs
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Try clearing your search input or selecting All Photos.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-md bg-[#0B1F3A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#132D54]"
              >
                Show All Photos
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC]"
                >
                  <button
                    type="button"
                    onClick={() => openLightbox(idx)}
                    aria-label={`Open lightbox zoom for ${item.title}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left focus-visible:z-10"
                  >
                    <ImageWithFallback
                      src={item.image}
                      alt={item.imageAlt}
                      fallbackTitle={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.04]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#0B1F3A]/85 text-white transition-colors group-hover:bg-[#7A1C24]"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        <span className="font-semibold text-[#7A1C24]">{item.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.location}</span>
                      </p>
                      <h2 className="mt-1.5 font-serif text-xl font-bold leading-snug text-[#0B1F3A]">
                        {item.title}
                      </h2>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {item.caption}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Zoom Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-page-lightbox-title"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#071426]/95 p-4 text-white backdrop-blur-xs sm:p-6"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-300">
                <span className="font-semibold text-white">{activeItem.category}</span>
                <span aria-hidden="true"> · </span>
                <span>{activeItem.location}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums">
                  {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                  {String(filteredItems.length).padStart(2, '0')}
                </span>
              </p>
              <h3
                id="gallery-page-lightbox-title"
                className="mt-0.5 truncate font-serif text-lg font-bold text-white sm:text-xl"
              >
                {activeItem.title}
              </h3>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomScale((z) => (z === 1 ? 1.6 : 1))}
                aria-label={zoomScale === 1 ? 'Zoom in photo' : 'Reset zoom'}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/25 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
              >
                {zoomScale === 1 ? (
                  <>
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Zoom In</span>
                  </>
                ) : (
                  <>
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Reset (1x)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close lightbox"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/25 bg-[#7A1C24] text-white transition-colors hover:bg-[#5E131A]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center overflow-auto">
            <button
              type="button"
              onClick={goPrevious}
              aria-label="Previous photo"
              className="fixed left-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/25 bg-[#0B1F3A]/85 text-white transition-colors hover:bg-[#7A1C24] sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex max-h-[70vh] w-full items-center justify-center overflow-auto rounded-lg">
              <div
                onClick={() => setZoomScale((z) => (z === 1 ? 1.6 : 1))}
                className={`transition-transform duration-200 ease-out ${
                  zoomScale > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
                style={{ transform: `scale(${zoomScale})`, transformOrigin: 'center center' }}
              >
                <ImageWithFallback
                  src={activeItem.image}
                  alt={activeItem.imageAlt}
                  fallbackTitle={activeItem.title}
                  className="max-h-[68vh] w-auto max-w-full rounded-md object-contain"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="fixed right-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/25 bg-[#0B1F3A]/85 text-white transition-colors hover:bg-[#7A1C24] sm:right-6"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mx-auto w-full max-w-4xl border-t border-white/15 pt-3 text-center">
            <p className="text-sm leading-relaxed text-slate-200">{activeItem.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
}
