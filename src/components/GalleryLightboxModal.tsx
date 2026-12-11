import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

export interface GalleryLightboxItem {
  id: string;
  category: string;
  image: string;
  imageAlt: string;
  title?: string;
  location?: string;
  caption?: string;
  description?: string;
}

interface GalleryLightboxModalProps {
  items: GalleryLightboxItem[];
  activeIndex: number | null;
  showMetadata?: boolean;
  onSelectIndex: (index: number | null) => void;
}

export function GalleryLightboxModal({
  items,
  activeIndex,
  showMetadata = true,
  onSelectIndex,
}: GalleryLightboxModalProps) {
  const [zoomScale, setZoomScale] = useState<1 | 1.6>(1);
  const touchStartX = useRef<number | null>(null);

  const activeItem =
    activeIndex !== null && items[activeIndex] ? items[activeIndex] : null;

  useEffect(() => {
    setZoomScale(1);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null || !activeItem) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomScale(1);
        onSelectIndex(null);
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        setZoomScale(1);
        onSelectIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        setZoomScale(1);
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, activeItem, items.length, onSelectIndex]);

  if (!activeItem || activeIndex === null) return null;

  const closeLightbox = () => {
    setZoomScale(1);
    onSelectIndex(null);
  };

  const goPrevious = () => {
    if (items.length <= 1) return;
    setZoomScale(1);
    onSelectIndex((activeIndex - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (items.length <= 1) return;
    setZoomScale(1);
    onSelectIndex((activeIndex + 1) % items.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (zoomScale > 1) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (zoomScale > 1 || touchStartX.current === null || items.length <= 1) {
      touchStartX.current = null;
      return;
    }
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goNext();
      else goPrevious();
    }
    touchStartX.current = null;
  };

  const hasTitle = showMetadata && Boolean(activeItem.title?.trim());

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={hasTitle ? 'lightbox-image-title' : undefined}
      aria-label={hasTitle ? undefined : `${activeItem.category} photo lightbox`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeLightbox();
        }
      }}
      className="fixed inset-0 z-50 flex h-dvh flex-col justify-between overflow-hidden bg-[#08162B]/95 p-3 text-white backdrop-blur-xs sm:p-6"
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl shrink-0 items-center justify-between gap-3">
        {showMetadata ? (
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-300">
              <span className="font-semibold text-white">{activeItem.category}</span>
              {activeItem.location && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{activeItem.location}</span>
                </>
              )}
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(items.length).padStart(2, '0')}
              </span>
            </p>
            {activeItem.title && (
              <h3
                id="lightbox-image-title"
                className="mt-0.5 truncate font-serif text-base font-bold text-white sm:text-xl"
              >
                {activeItem.title}
              </h3>
            )}
          </div>
        ) : (
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-wide text-slate-200 uppercase">
              {activeItem.category}
            </p>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomScale((z) => (z === 1 ? 1.6 : 1))}
            aria-label={zoomScale === 1 ? 'Zoom in photo' : 'Reset zoom'}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-white/25 bg-white/10 px-3.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/20"
          >
            {zoomScale === 1 ? (
              <>
                <ZoomIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Zoom In</span>
              </>
            ) : (
              <>
                <ZoomOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Reset (1x)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close lightbox"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/25 bg-[#7D1D25] text-white transition-colors hover:bg-[#5F1319]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Photo Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="mx-auto my-2 flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center gap-3 sm:my-4 sm:gap-4"
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrevious}
            aria-label="Previous photo"
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/25 bg-[#0E233F]/85 text-white transition-colors hover:bg-[#7D1D25] sm:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeLightbox();
            }
          }}
          className="flex h-full min-w-0 flex-1 items-center justify-center overflow-auto overscroll-contain rounded-lg"
        >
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
              fallbackTitle={showMetadata ? activeItem.title : activeItem.category}
              className="max-h-[calc(100dvh-12rem)] w-auto max-w-full rounded-md object-contain sm:max-h-[calc(100dvh-11.5rem)]"
            />
          </div>
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/25 bg-[#0E233F]/85 text-white transition-colors hover:bg-[#7D1D25] sm:inline-flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Caption/Description (only when showMetadata is enabled) & Mobile Controls */}
      <div className="mx-auto flex w-full max-w-4xl shrink-0 flex-col gap-2 border-t border-white/15 pt-2.5 sm:pt-3">
        {showMetadata && (activeItem.caption || activeItem.description) && (
          <div className="space-y-1 text-center">
            {activeItem.caption && (
              <p className="text-xs font-medium leading-relaxed text-white sm:text-sm">
                {activeItem.caption}
              </p>
            )}
            {activeItem.description && (
              <p className="mx-auto max-w-3xl text-xs leading-relaxed text-slate-300">
                {activeItem.description}
              </p>
            )}
          </div>
        )}

        {items.length > 1 && (
          <div className="flex items-center justify-between gap-3 sm:hidden">
            <button
              type="button"
              onClick={goPrevious}
              aria-label="Previous photo"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 text-xs font-semibold whitespace-nowrap text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <span className="shrink-0 font-mono text-xs text-slate-300 tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 text-xs font-semibold whitespace-nowrap text-white hover:bg-white/20"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
