import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Megaphone,
  Printer,
  X,
} from 'lucide-react';
import { SCHOOL_LOGO_PATH, SCHOOL_PROFILE } from '../data/schoolData';
import { useLiveClock } from '../hooks/useLiveClock';
import type { PageRoute, SchoolAnnouncement, SchoolProfile } from '../types/school';
import {
  downloadNoticePoster,
  getAnnouncementRealtimeStatus,
} from '../utils/schoolUtils';
import { ImageWithFallback } from './ImageWithFallback';

interface AnnouncementModalProps {
  schoolProfile?: SchoolProfile;
  announcements: SchoolAnnouncement[];
  activeId: string | null;
  isPromotedPopup?: boolean;
  onSelectId: (id: string) => void;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function AnnouncementModal({
  schoolProfile = SCHOOL_PROFILE,
  announcements,
  activeId,
  isPromotedPopup = false,
  onSelectId,
  onClose,
  onNavigate,
}: AnnouncementModalProps) {
  const touchStartX = useRef<number | null>(null);
  const [downloadingPoster, setDownloadingPoster] = useState(false);
  const [posterSaved, setPosterSaved] = useState(false);
  const nowMs = useLiveClock(30_000);

  const activeIndex = activeId
    ? announcements.findIndex((item) => item.id === activeId)
    : -1;
  const activeItem = activeIndex >= 0 ? announcements[activeIndex] : null;
  const allowGalleryNav = !isPromotedPopup && announcements.length > 1;

  useEffect(() => {
    setPosterSaved(false);
  }, [activeId]);

  useEffect(() => {
    if (!activeItem) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && allowGalleryNav) {
        const nextIdx = (activeIndex + 1) % announcements.length;
        onSelectId(announcements[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && allowGalleryNav) {
        const prevIdx = (activeIndex - 1 + announcements.length) % announcements.length;
        onSelectId(announcements[prevIdx].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeItem, activeIndex, announcements, allowGalleryNav, onClose, onSelectId]);

  if (!activeItem) return null;

  const realtime = getAnnouncementRealtimeStatus(activeItem, nowMs);
  const hasPoster = Boolean(activeItem.posterImage?.trim());

  const handleDownloadPoster = async () => {
    if (downloadingPoster) return;
    setDownloadingPoster(true);
    const res = await downloadNoticePoster(activeItem, schoolProfile);
    setDownloadingPoster(false);
    if (res.ok) {
      setPosterSaved(true);
      window.setTimeout(() => setPosterSaved(false), 2600);
    }
  };

  const handlePrevious = () => {
    if (!allowGalleryNav) return;
    const prevIdx = (activeIndex - 1 + announcements.length) % announcements.length;
    onSelectId(announcements[prevIdx].id);
  };

  const handleNext = () => {
    if (!allowGalleryNav) return;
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
    if (touchStartX.current === null || !allowGalleryNav) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 52) {
      if (delta < 0) handleNext();
      else handlePrevious();
    }
    touchStartX.current = null;
  };

  // Clean poster-only lightbox when an announcement includes a real uploaded poster
  if (hasPoster) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeItem.title}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#08162B]/80 p-3 backdrop-blur-xs sm:p-6 print:static print:bg-white print:p-0"
      >
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative flex max-h-[calc(100dvh-1.5rem)] w-fit max-w-full flex-col items-center sm:max-h-[calc(100dvh-3rem)]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close poster"
            className="no-print fixed top-3 right-3 z-50 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#0E233F]/90 text-white shadow-lg transition-colors hover:bg-[#7D1D25] sm:top-5 sm:right-5"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {allowGalleryNav && (
            <>
              <button
                type="button"
                onClick={handlePrevious}
                aria-label="Previous notice"
                className="no-print fixed top-1/2 left-2 z-50 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0E233F]/80 text-white shadow-lg transition-colors hover:bg-[#7D1D25] sm:left-5 sm:inline-flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next notice"
                className="no-print fixed top-1/2 right-2 z-50 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0E233F]/80 text-white shadow-lg transition-colors hover:bg-[#7D1D25] sm:right-5 sm:inline-flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}

          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                onClose();
              }
            }}
            className="flex min-h-0 flex-1 items-center justify-center"
          >
            <ImageWithFallback
              src={activeItem.posterImage!}
              alt={activeItem.posterAlt || activeItem.title}
              fallbackTitle={activeItem.title}
              className="max-h-[calc(100dvh-5.5rem)] w-auto max-w-full rounded-lg bg-white object-contain shadow-2xl sm:max-h-[calc(100dvh-7rem)] print:max-h-none print:rounded-none print:shadow-none"
            />
          </div>

          <div className="no-print mt-3 flex max-w-full flex-wrap items-center justify-center gap-2">
            {activeItem.ctaLabel && activeItem.targetRoute && !realtime.isClosed && (
              <button
                type="button"
                onClick={() => handleActionClick(activeItem.targetRoute!)}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-md transition-colors hover:bg-[#5F1319] sm:text-sm"
              >
                <span>{activeItem.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadPoster}
              disabled={downloadingPoster}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-white/25 bg-[#0E233F]/95 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-md transition-colors hover:bg-[#17365E] disabled:opacity-60 sm:text-sm"
            >
              {posterSaved ? (
                <>
                  <Check className="h-4 w-4 text-[#E5C17B]" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{downloadingPoster ? 'Saving...' : 'Download Poster'}</span>
                </>
              )}
            </button>

            {allowGalleryNav && (
              <div className="flex items-center gap-1 rounded-md border border-white/20 bg-[#0E233F]/90 p-1 sm:hidden">
                <button
                  type="button"
                  onClick={handlePrevious}
                  aria-label="Previous notice"
                  className="inline-flex h-9 w-9 items-center justify-center rounded text-white hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="px-1.5 font-mono text-xs text-slate-200 tabular-nums">
                  {activeIndex + 1}/{announcements.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next notice"
                  className="inline-flex h-9 w-9 items-center justify-center rounded text-white hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full institutional letterhead modal for text-only notices & tenders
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#08162B]/75 p-2.5 backdrop-blur-xs sm:items-center sm:p-6 print:static print:block print:bg-white print:p-0"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative flex max-h-[calc(100dvh-1.25rem)] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)] print:max-h-none print:max-w-none print:rounded-none print:border-0 print:shadow-none"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/15 bg-[#0E233F] px-4 py-3 text-white sm:px-6 sm:py-4 print:border-b-2 print:border-[#0E233F] print:bg-white print:text-[#0E233F]">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <ImageWithFallback
              src={SCHOOL_LOGO_PATH}
              alt={`${schoolProfile.name} crest`}
              className="h-9 w-9 shrink-0 rounded-full bg-white object-contain p-0.5"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold tracking-wider text-slate-200 uppercase print:text-[#0E233F]">
                {schoolProfile.name}
              </p>
              <p className="truncate text-xs text-slate-300 print:text-[#4E5968]">
                Official Bulletin &amp; Notice Desk · {schoolProfile.postalAddress}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcement popup"
            className="no-print inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div aria-hidden="true" className="h-1 w-full shrink-0 bg-[#7D1D25]" />

        <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-5 sm:p-8 print:overflow-visible">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#4E5968]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#7D1D25]">
              <Megaphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{activeItem.kind}</span>
            </span>
            {realtime.label && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-semibold ${
                    realtime.isClosed ? 'text-[#64748B]' : 'text-[#0F766E]'
                  }`}
                >
                  {realtime.label}
                </span>
              </>
            )}
            {realtime.countdownText && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[11px] font-medium text-[#0E233F] tabular-nums">
                  {realtime.countdownText}
                </span>
              </>
            )}
            {activeItem.effectiveDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeItem.effectiveDate}</span>
              </>
            )}
            {activeItem.audience && (
              <>
                <span aria-hidden="true">·</span>
                <span>{activeItem.audience}</span>
              </>
            )}
          </div>

          <h2
            id="announcement-modal-title"
            className="mt-3 font-serif text-xl leading-snug font-bold text-[#0E233F] sm:text-2xl"
          >
            {activeItem.title}
          </h2>

          {realtime.isTender && (
            <dl className="mt-4 grid gap-3 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4 text-xs sm:grid-cols-2">
              {activeItem.tenderRef && (
                <div>
                  <dt className="font-semibold text-[#4E5968]">Tender Reference</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[#0E233F]">
                    {activeItem.tenderRef}
                  </dd>
                </div>
              )}
              {activeItem.tenderCategory && (
                <div>
                  <dt className="font-semibold text-[#4E5968]">Category</dt>
                  <dd className="mt-0.5 font-medium text-[#0E233F]">
                    {activeItem.tenderCategory}
                  </dd>
                </div>
              )}
              {activeItem.effectiveDate && (
                <div>
                  <dt className="font-semibold text-[#4E5968]">Deadline / Closing Time (EAT)</dt>
                  <dd className="mt-0.5 font-medium text-[#0E233F] tabular-nums">
                    {activeItem.effectiveDate}
                    {realtime.countdownText ? ` (${realtime.countdownText})` : ''}
                  </dd>
                </div>
              )}
              {activeItem.submissionPlace && (
                <div>
                  <dt className="font-semibold text-[#4E5968]">Submission Desk</dt>
                  <dd className="mt-0.5 font-medium text-[#0E233F]">
                    {activeItem.submissionPlace}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {activeItem.body && (
            <p className="mt-4 max-w-[65ch] text-sm leading-[1.7] text-[#1E242B] sm:text-base">
              {activeItem.body}
            </p>
          )}

          <p className="mt-4 text-xs text-[#4E5968] tabular-nums">
            Published: {activeItem.publishedDate} · {schoolProfile.phone} ·{' '}
            {schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail}
          </p>

          <div className="no-print mt-6 flex flex-col gap-3 border-t border-[#E4DFD5] pt-5 sm:flex-row sm:flex-wrap sm:items-center">
            {activeItem.ctaLabel && activeItem.targetRoute && !realtime.isClosed && (
              <button
                type="button"
                onClick={() => handleActionClick(activeItem.targetRoute!)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5F1319] sm:w-auto"
              >
                <span>{activeItem.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:w-auto"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={() => handleActionClick('announcements')}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#D6CFC2] bg-white px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:w-auto"
            >
              All Notices
            </button>
          </div>
        </div>

        {allowGalleryNav && (
          <div className="no-print flex shrink-0 items-center justify-between gap-3 border-t border-[#E4DFD5] bg-[#FAF8F5] px-4 py-3 sm:px-6">
            <span className="font-mono text-xs font-medium text-[#4E5968] tabular-nums">
              Notice {String(activeIndex + 1).padStart(2, '0')} of{' '}
              {String(announcements.length).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevious}
                aria-label="Previous notice"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D6CFC2] bg-white text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next notice"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D6CFC2] bg-white text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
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
