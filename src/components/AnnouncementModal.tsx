import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SCHOOL_INFO, SCHOOL_LOGO_PATH } from '../data/schoolData';
import type { PageRoute, SchoolAnnouncement } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface AnnouncementModalProps {
  announcements: SchoolAnnouncement[];
  activeId: string | null;
  onSelectId: (id: string) => void;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function AnnouncementModal({
  announcements,
  activeId,
  onSelectId,
  onClose,
  onNavigate,
}: AnnouncementModalProps) {
  const touchStartX = useRef<number | null>(null);
  const [posterExpanded, setPosterExpanded] = useState(false);

  const activeIndex = activeId
    ? announcements.findIndex((item) => item.id === activeId)
    : -1;
  const activeItem = activeIndex >= 0 ? announcements[activeIndex] : null;

  useEffect(() => {
    setPosterExpanded(false);
  }, [activeId]);

  useEffect(() => {
    if (!activeItem) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && announcements.length > 1) {
        const nextIdx = (activeIndex + 1) % announcements.length;
        onSelectId(announcements[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && announcements.length > 1) {
        const prevIdx = (activeIndex - 1 + announcements.length) % announcements.length;
        onSelectId(announcements[prevIdx].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeItem, activeIndex, announcements, onClose, onSelectId]);

  if (!activeItem) return null;

  const handlePrevious = () => {
    if (announcements.length <= 1) return;
    const prevIdx = (activeIndex - 1 + announcements.length) % announcements.length;
    onSelectId(announcements[prevIdx].id);
  };

  const handleNext = () => {
    if (announcements.length <= 1) return;
    const nextIdx = (activeIndex + 1) % announcements.length;
    onSelectId(announcements[nextIdx].id);
  };

  const handleActionClick = (route: PageRoute) => {
    onClose();
    onNavigate(route);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || announcements.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 52) {
      if (delta < 0) {
        handleNext();
      } else {
        handlePrevious();
      }
    }
    touchStartX.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#071426]/75 p-2.5 backdrop-blur-xs sm:items-center sm:p-6"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex max-h-[calc(100dvh-1.25rem)] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
      >
        {/* Pinned Official Navy Header Band */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/15 bg-[#0B1F3A] px-4 py-3 text-white sm:px-6 sm:py-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <ImageWithFallback
              src={SCHOOL_LOGO_PATH}
              alt="Inkiito Manoh Senior School crest"
              className="h-9 w-9 shrink-0 rounded-full bg-white object-contain p-0.5"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold tracking-wider text-slate-200 uppercase">
                {SCHOOL_INFO.name}
              </p>
              <p className="truncate text-xs text-slate-300">
                Official Bulletin &amp; Notice Desk
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcement popup"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div aria-hidden="true" className="h-1 w-full shrink-0 bg-[#7A1C24]" />

        {/* Scrollable Notice Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#7A1C24]">
              <Megaphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{activeItem.kind}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{activeItem.effectiveDate}</span>
            <span aria-hidden="true">·</span>
            <span>{activeItem.audience}</span>
          </div>

          <h2
            id="announcement-modal-title"
            className="mt-3 font-serif text-xl leading-snug font-bold text-[#0B1F3A] sm:text-2xl"
          >
            {activeItem.title}
          </h2>

          {/* Attached Poster / Flyer Image (uncropped full-poster view with optional expand toggle) */}
          {activeItem.posterImage && (
            <div className="mt-4 overflow-hidden rounded-md border border-slate-200 bg-[#F8FAFC]">
              <div className="relative flex items-center justify-center bg-[#F1F5F9]">
                <ImageWithFallback
                  src={activeItem.posterImage}
                  alt={activeItem.posterAlt || `${activeItem.title} poster`}
                  fallbackTitle={activeItem.title}
                  className={`w-full transition-all duration-200 ${
                    posterExpanded
                      ? 'max-h-[65vh] object-contain'
                      : 'max-h-56 object-contain sm:max-h-72'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setPosterExpanded((prev) => !prev)}
                  aria-label={posterExpanded ? 'Shrink poster view' : 'Expand poster view'}
                  className="absolute right-2.5 bottom-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#0B1F3A]/85 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#7A1C24]"
                >
                  {posterExpanded ? (
                    <>
                      <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Compact</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View Full Poster</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <p className="mt-4 text-sm leading-[1.7] text-slate-600 sm:text-base">
            {activeItem.body}
          </p>

          <p className="mt-4 text-xs text-slate-500 tabular-nums">
            Published: {activeItem.publishedDate}
          </p>

          {/* Responsive Primary Actions (Stacked full-width on mobile, inline on tablet+) */}
          <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:flex-wrap sm:items-center">
            {activeItem.ctaLabel && activeItem.targetRoute && (
              <button
                type="button"
                onClick={() => handleActionClick(activeItem.targetRoute!)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A] sm:w-auto"
              >
                <span>{activeItem.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleActionClick('announcements')}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#0B1F3A] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white sm:w-auto"
            >
              All Notices &amp; Post Advert
            </button>
          </div>
        </div>

        {/* Pinned Responsive Modal Slide Stepper Footer */}
        {announcements.length > 1 && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-[#F8FAFC] px-4 py-3 sm:px-6">
            <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
              Notice {String(activeIndex + 1).padStart(2, '0')} of{' '}
              {String(announcements.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevious}
                aria-label="Previous notice"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 bg-white text-[#0B1F3A] transition-colors hover:bg-slate-100"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next notice"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-slate-300 bg-white text-[#0B1F3A] transition-colors hover:bg-slate-100"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
