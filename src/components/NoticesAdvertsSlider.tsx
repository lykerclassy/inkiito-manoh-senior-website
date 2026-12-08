import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Pause,
  Play,
} from 'lucide-react';
import type { PageRoute, SchoolAnnouncement } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface NoticesAdvertsSliderProps {
  announcements: SchoolAnnouncement[];
  onOpenModal: (announcement: SchoolAnnouncement) => void;
  onNavigate: (route: PageRoute) => void;
}

const SLIDE_INTERVAL_MS = 5500;

export function NoticesAdvertsSlider({
  announcements,
  onOpenModal,
  onNavigate,
}: NoticesAdvertsSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = announcements.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const currentNotice = announcements[safeIndex];

  useEffect(() => {
    if (count <= 1) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isPaused || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  if (!currentNotice) return null;

  const goPrevious = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goNext();
      else goPrevious();
    }
    touchStartX.current = null;
  };

  return (
    <section
      aria-label="School notices and adverts slider"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="border-b border-slate-200 bg-white py-5 sm:py-6"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          {/* Active Slide Info */}
          <div className="flex min-w-0 flex-1 items-start gap-4">
            {currentNotice.posterImage ? (
              <button
                type="button"
                onClick={() => onOpenModal(currentNotice)}
                aria-label={`View poster for ${currentNotice.title}`}
                className="mt-0.5 h-16 w-20 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-[#F8FAFC] transition-opacity hover:opacity-90 sm:h-20 sm:w-28"
              >
                <ImageWithFallback
                  src={currentNotice.posterImage}
                  alt={currentNotice.posterAlt || `${currentNotice.title} poster`}
                  className="h-full w-full object-cover"
                />
              </button>
            ) : (
              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#7A1C24] text-white">
                <Megaphone className="h-4 w-4" aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
                <span className="font-semibold text-[#7A1C24]">{currentNotice.kind}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{currentNotice.effectiveDate}</span>
                <span aria-hidden="true">·</span>
                <span>{currentNotice.audience}</span>
              </div>

              <button
                type="button"
                onClick={() => onOpenModal(currentNotice)}
                className="mt-1 block text-left font-serif text-lg font-bold text-[#0B1F3A] transition-colors hover:text-[#7A1C24] sm:text-xl"
              >
                {currentNotice.title}
              </button>

              <p className="mt-1 line-clamp-2 max-w-3xl text-sm text-slate-600">
                {currentNotice.body}
              </p>
            </div>
          </div>

          {/* Actions + Slider Controls */}
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenModal(currentNotice)}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-4 py-2 text-xs font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
            >
              <span>View Popup Notice</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('announcements')}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-md bg-[#7A1C24] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5E131A]"
            >
              <span>Post Advert / All Notices</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {count > 1 && (
              <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3">
                <span className="mr-1 font-mono text-xs font-medium text-slate-500 tabular-nums">
                  {String(safeIndex + 1).padStart(2, '0')}/{String(count).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? 'Resume notices slider' : 'Pause notices slider'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#0B1F3A] transition-colors hover:bg-slate-50"
                >
                  {isPaused ? (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={goPrevious}
                  aria-label="Previous notice"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#0B1F3A] transition-colors hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next notice"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-[#0B1F3A] transition-colors hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Progress Tabs */}
        {count > 1 && (
          <div
            role="tablist"
            aria-label="Select notice or advert slide"
            className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-4"
          >
            {announcements.slice(0, 4).map((item, idx) => {
              const selected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={`flex flex-col rounded px-2 py-1.5 text-left transition-colors ${
                    selected
                      ? 'bg-[#F8FAFC] text-[#0B1F3A]'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-[#0B1F3A]'
                  }`}
                >
                  <span className="truncate text-xs font-semibold">
                    {item.kind} · {item.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-1 h-0.5 w-full ${
                      selected ? 'bg-[#7A1C24]' : 'bg-slate-200'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
