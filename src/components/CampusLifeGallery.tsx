import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { CAMPUS_GALLERY_ITEMS } from '../data/schoolData';
import type { CampusGalleryItem } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';
import { ScrollReveal } from './ScrollReveal';

type GalleryCategory = 'All' | CampusGalleryItem['category'];

interface CampusLifeGalleryProps {
  items?: CampusGalleryItem[];
  onExploreMore?: () => void;
  kickerLabel?: string;
}

export function CampusLifeGallery({
  items = CAMPUS_GALLERY_ITEMS,
  onExploreMore,
  kickerLabel = '05. Campus Life Gallery',
}: CampusLifeGalleryProps) {
  const [category, setCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomScale, setZoomScale] = useState<1 | 1.6>(1);

  const filteredItems =
    category === 'All' ? items : items.filter((item) => item.category === category);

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
    <section
      id="campus-life"
      aria-labelledby="campus-life-heading"
      className="border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20 lg:py-24"
    >
      <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              {kickerLabel}
            </p>
            <h2
              id="campus-life-heading"
              className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0B1F3A]"
            >
              Inside Our Facilities, Laboratories &amp; Sports Grounds
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter campus life gallery by area"
              className="flex flex-wrap gap-1.5 self-start rounded-lg border border-slate-200 bg-white p-1"
            >
              {(
                ['All', 'School Facilities', 'Student Labs', 'Sports & Activities'] as const
              ).map((tab) => {
                const isSelected = category === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setCategory(tab);
                      setLightboxIndex(null);
                    }}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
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
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
              >
                <span>Full Photo Gallery</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Responsive Gallery Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredItems.map((item, idx) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => openLightbox(idx)}
                aria-label={`Zoom image: ${item.title}`}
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
                  className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#0B1F3A]/85 text-white opacity-90 transition-opacity group-hover:bg-[#7A1C24] group-hover:opacity-100"
                >
                  <ZoomIn className="h-4 w-4" />
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    <span className="font-semibold text-[#7A1C24]">{item.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{item.location}</span>
                  </p>
                  <h3 className="mt-1.5 font-serif text-base font-bold leading-snug text-[#0B1F3A]">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {item.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </ScrollReveal>

      {/* Accessible Lightbox Zoom Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-image-title"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#071426]/95 p-4 text-white backdrop-blur-xs sm:p-6"
        >
          {/* Top Bar Controls */}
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
                id="lightbox-image-title"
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

          {/* Center Image Stage with Zoom Support */}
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

          {/* Caption Bar */}
          <div className="mx-auto w-full max-w-4xl border-t border-white/15 pt-3 text-center">
            <p className="text-sm leading-relaxed text-slate-200">{activeItem.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
}
