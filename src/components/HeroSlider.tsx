import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';
import type {
  HeroSlide,
  HeroSlideCropBox,
  PageRoute,
  SchoolEvent,
  SchoolProfile,
} from '../types/school';
import {
  getEventRealtimeStatus,
  getEventStartEndMs,
  isEventUpcoming,
} from '../utils/schoolUtils';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroSliderProps {
  slides: HeroSlide[];
  events?: SchoolEvent[];
  schoolProfile?: SchoolProfile;
  onNavigate: (route: PageRoute) => void;
}

const SLIDE_DURATION_MS = 6500;
const STUDIO_IMAGE_WIDTH = 1600;
const STUDIO_IMAGE_HEIGHT = 900;

const KNOWN_STUDIO_CROPS: Record<string, HeroSlideCropBox> = {
  '/assets/aistudio/main-hero_9643a1d8.jpeg': { x0: 0.61, x1: 0.95, y0: 0.05, y1: 0.98 },
  '/assets/aistudio/ict_f2e0d3c1.jpeg': { x0: 0.32, x1: 1.0, y0: 0.2, y1: 1.0 },
  '/assets/aistudio/prefects_ea0c52db.jpeg': { x0: 0.12, x1: 0.58, y0: 0.08, y1: 0.98 },
  '/assets/aistudio/grade-10-p.e-lessons_332f5f47.jpeg': { x0: 0.39, x1: 1.0, y0: 0.1, y1: 0.99 },
  '/assets/aistudio/sports-grade-10_43d50518.jpeg': { x0: 0.03, x1: 0.63, y0: 0.08, y1: 0.99 },
};

function isStudioSlide(slide: HeroSlide): boolean {
  return slide.layout === 'studio' || slide.image in KNOWN_STUDIO_CROPS;
}

function getStudioCropBox(slide: HeroSlide): HeroSlideCropBox {
  if (
    slide.cropBox &&
    slide.cropBox.x1 > slide.cropBox.x0 &&
    slide.cropBox.y1 > slide.cropBox.y0
  ) {
    return slide.cropBox;
  }
  return KNOWN_STUDIO_CROPS[slide.image] ?? { x0: 0, x1: 1, y0: 0, y1: 1 };
}

interface SlideTrackerState {
  active: number;
  prev: number | null;
  direction: 'next' | 'prev';
}

function HeroEventCountdown({
  events,
  onNavigate,
}: {
  events: SchoolEvent[];
  onNavigate: (route: PageRoute) => void;
}) {
  const hasEnabled = events.some((evt) => Boolean(evt.showInHeroCountdown));
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!hasEnabled) return;
    const sync = () => setNowMs(Date.now());
    const timer = window.setInterval(sync, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hasEnabled]);

  if (!hasEnabled) return null;

  const upcomingEnabled = events
    .filter((evt) => Boolean(evt.showInHeroCountdown) && isEventUpcoming(evt, nowMs))
    .map((evt) => ({ evt, ...getEventStartEndMs(evt) }))
    .sort((a, b) => {
      const aTime = a.startMs ?? Number.MAX_SAFE_INTEGER;
      const bTime = b.startMs ?? Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });

  const next = upcomingEnabled[0];
  if (!next) return null;

  const status = getEventRealtimeStatus(next.evt, nowMs);
  const diffSec =
    status.phase === 'upcoming' && next.startMs !== null
      ? Math.max(0, Math.floor((next.startMs - nowMs) / 1000))
      : null;

  const days = diffSec !== null ? Math.floor(diffSec / 86_400) : 0;
  const hours = diffSec !== null ? Math.floor((diffSec % 86_400) / 3600) : 0;
  const minutes = diffSec !== null ? Math.floor((diffSec % 3600) / 60) : 0;
  const seconds = diffSec !== null ? diffSec % 60 : 0;

  return (
    <div className="border-t border-white/10 bg-[#0E233F] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#E5C17B] uppercase">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{status.phase === 'ongoing' ? 'Happening Today' : 'Next Event'}</span>
          </span>
          <span className="truncate text-sm font-semibold text-white">{next.evt.title}</span>
          <span className="text-xs text-slate-300 tabular-nums">
            {next.evt.date} · {next.evt.venue}
          </span>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">
          {status.phase === 'ongoing' ? (
            <span className="font-mono text-xs font-semibold text-[#E5C17B]">
              In Progress Today
            </span>
          ) : diffSec !== null ? (
            <div
              aria-label={`Countdown: ${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds`}
              className="flex items-center gap-1.5 font-mono text-xs font-semibold text-white tabular-nums sm:text-sm"
            >
              {days > 0 && (
                <>
                  <span>{String(days).padStart(2, '0')}d</span>
                  <span className="text-slate-400">:</span>
                </>
              )}
              <span>{String(hours).padStart(2, '0')}h</span>
              <span className="text-slate-400">:</span>
              <span>{String(minutes).padStart(2, '0')}m</span>
              <span className="text-slate-400">:</span>
              <span>{String(seconds).padStart(2, '0')}s</span>
            </div>
          ) : (
            <span className="font-mono text-xs font-semibold text-[#E5C17B] tabular-nums">
              {status.countdownText}
            </span>
          )}

          <button
            type="button"
            onClick={() => onNavigate('events')}
            className="inline-flex min-h-[36px] items-center gap-1 whitespace-nowrap rounded border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-[#7D1D25] hover:border-[#7D1D25]"
          >
            <span>View Event</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function HeroSlider({
  slides,
  events = [],
  schoolProfile = SCHOOL_PROFILE,
  onNavigate,
}: HeroSliderProps) {
  const [tracker, setTracker] = useState<SlideTrackerState>({
    active: 0,
    prev: null,
    direction: 'next',
  });
  const [isPaused, setIsPaused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const totalSlides = slides.length;
  const clampedActive =
    totalSlides > 0 && tracker.active >= 0 && tracker.active < totalSlides ? tracker.active : 0;
  const clampedPrev =
    tracker.prev !== null &&
    totalSlides > 1 &&
    tracker.prev >= 0 &&
    tracker.prev < totalSlides &&
    tracker.prev !== clampedActive
      ? tracker.prev
      : null;

  const activeSlide = totalSlides > 0 ? slides[clampedActive] : undefined;

  useEffect(() => {
    if (totalSlides <= 1) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isPaused || prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setTracker((current) => {
        const currActive = current.active < totalSlides ? current.active : 0;
        const nextIndex = (currActive + 1) % totalSlides;
        return {
          active: nextIndex,
          prev: currActive,
          direction: 'next',
        };
      });
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  // Authentic static banner when an administrator intentionally clears all hero slides
  if (!activeSlide) {
    return (
      <section
        aria-label={`${schoolProfile.name} overview`}
        className="border-b border-[#E4DFD5] bg-[#0E233F] py-16 text-white sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#E5C17B] uppercase">
            {schoolProfile.category} · {schoolProfile.location}
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[1.08] font-bold tracking-tight text-white">
            {schoolProfile.name}
          </h1>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-slate-200 sm:text-lg">
            “{schoolProfile.mottoDisplay}” — {schoolProfile.mission}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319]"
            >
              <span>Placement &amp; Fee Guide</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap border-b border-white/50 pb-0.5 text-sm font-medium text-white transition-colors hover:border-white"
            >
              Explore CBE Pathways
            </button>
          </div>
        </div>
        <HeroEventCountdown events={events} onNavigate={onNavigate} />
      </section>
    );
  }

  const activeIsStudio = isStudioSlide(activeSlide);

  const goToPrevious = () => {
    setTracker((current) => {
      const currActive = current.active < totalSlides ? current.active : 0;
      const nextIndex = (currActive - 1 + totalSlides) % totalSlides;
      return {
        active: nextIndex,
        prev: currActive,
        direction: 'prev',
      };
    });
  };

  const goToNext = () => {
    setTracker((current) => {
      const currActive = current.active < totalSlides ? current.active : 0;
      const nextIndex = (currActive + 1) % totalSlides;
      return {
        active: nextIndex,
        prev: currActive,
        direction: 'next',
      };
    });
  };

  const selectSlideIndex = (targetIdx: number) => {
    if (targetIdx === clampedActive) return;
    setTracker((current) => {
      const currActive = current.active < totalSlides ? current.active : 0;
      return {
        active: targetIdx,
        prev: currActive,
        direction: targetIdx > currActive ? 'next' : 'prev',
      };
    });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!touchStart.current || totalSlides <= 1) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - touchStart.current.x;
    const deltaY = touch.clientY - touchStart.current.y;
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      if (deltaX < 0) goToNext();
      else goToPrevious();
    }
    touchStart.current = null;
  };

  return (
    <section
      aria-label="Inkiito Manoh Senior School featured highlights"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative overflow-x-clip border-b border-[#E4DFD5] transition-colors duration-200 [overflow-anchor:none] ${
        activeIsStudio ? 'bg-white text-[#0E233F]' : 'bg-[#0E233F] text-white'
      }`}
    >
      {/* Horizontal compositor-only slide stage (fixed responsive height for zero CLS) */}
      <div className="relative h-[590px] w-full overflow-hidden sm:h-[630px] md:h-[660px] lg:h-[520px] xl:h-[560px]">
        {slides.map((slide, index) => {
          const isCurrent = index === clampedActive;
          const isExiting = index === clampedPrev;
          const studioMode = isStudioSlide(slide);

          let layerClass = 'pointer-events-none invisible z-0';
          if (isCurrent) {
            if (clampedPrev !== null) {
              layerClass =
                tracker.direction === 'next'
                  ? 'z-20 hero-slide-in-right'
                  : 'z-20 hero-slide-in-left';
            } else {
              layerClass = 'z-20';
            }
          } else if (isExiting) {
            layerClass =
              tracker.direction === 'next'
                ? 'pointer-events-none z-10 hero-slide-out-left'
                : 'pointer-events-none z-10 hero-slide-out-right';
          }

          if (studioMode) {
            const crop = getStudioCropBox(slide);
            const wFrac = crop.x1 - crop.x0;
            const hFrac = crop.y1 - crop.y0;
            const cropW = Math.round(wFrac * STUDIO_IMAGE_WIDTH);
            const cropH = Math.round(hFrac * STUDIO_IMAGE_HEIGHT);
            const cropAspect = cropW / cropH;
            const isNarrowPortrait = cropAspect < 0.95;

            return (
              <div
                key={`${slide.id}-${isCurrent ? 'active' : isExiting ? 'exit' : 'idle'}`}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 bg-white will-change-transform ${layerClass}`}
              >
                <div className="mx-auto flex h-full max-w-7xl flex-col px-4 pt-6 sm:px-6 sm:pt-9 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 lg:px-8 lg:pt-6">
                  {/* Editorial Copy Column — pure white backdrop, zero image collision */}
                  <div className="shrink-0 lg:col-span-5 lg:pb-8">
                    <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                      {slide.kicker}
                    </p>

                    {isCurrent ? (
                      <h1 className="mt-2.5 font-serif text-[clamp(1.85rem,3.6vw,3.35rem)] leading-[1.07] font-bold tracking-tight text-[#0E233F] sm:mt-3.5">
                        {slide.title}
                      </h1>
                    ) : (
                      <p
                        aria-hidden="true"
                        className="mt-2.5 font-serif text-[clamp(1.85rem,3.6vw,3.35rem)] leading-[1.07] font-bold tracking-tight text-[#0E233F] sm:mt-3.5"
                      >
                        {slide.title}
                      </p>
                    )}

                    <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-[#4A5568] sm:mt-4 sm:text-base lg:text-[1.05rem]">
                      {slide.summary}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#5B6573] sm:mt-4 sm:text-sm">
                      <span className="tabular-nums">{slide.dateOrYear}</span>
                      <span aria-hidden="true" className="text-[#C8C0B2]">
                        ·
                      </span>
                      <span>{slide.metricOrVenue}</span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:mt-6 lg:mt-7">
                      <button
                        type="button"
                        tabIndex={isCurrent ? 0 : -1}
                        onClick={() => onNavigate(slide.targetRoute)}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#5F1319] sm:px-6 sm:py-3"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        tabIndex={isCurrent ? 0 : -1}
                        onClick={() => onNavigate('academics')}
                        className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap border-b border-[#0E233F]/30 pb-0.5 text-sm font-medium text-[#0E233F] transition-colors duration-150 hover:border-[#7D1D25] hover:text-[#7D1D25]"
                      >
                        Explore CBE Pathways
                      </button>
                    </div>
                  </div>

                  {/* Pure-White Studio Portrait Column — exact aspect crop, zero clipping */}
                  <div
                    className={`mt-3 flex min-h-0 flex-1 items-end justify-center [container-type:size] lg:col-span-7 lg:mt-0 lg:h-full ${
                      isNarrowPortrait ? 'lg:justify-center' : 'lg:justify-end'
                    }`}
                  >
                    <div
                      className="relative shrink-0 overflow-hidden bg-white"
                      style={{
                        width: `min(100cqw, calc(100cqh * ${cropAspect.toFixed(4)}))`,
                        aspectRatio: `${cropW} / ${cropH}`,
                      }}
                    >
                      <ImageWithFallback
                        src={slide.image}
                        alt={slide.imageAlt}
                        fallbackTitle={slide.title}
                        loading={index === 0 || isCurrent ? 'eager' : 'lazy'}
                        fetchPriority={index === 0 ? 'high' : undefined}
                        className="pointer-events-none absolute max-w-none select-none mix-blend-multiply"
                        style={{
                          width: `${(100 / wFrac).toFixed(4)}%`,
                          height: 'auto',
                          left: `${(-(crop.x0 / wFrac) * 100).toFixed(4)}%`,
                          top: `${(-(crop.y0 / hFrac) * 100).toFixed(4)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          // Fallback dark-scrim layout for scenic outdoor photography uploaded later via CMS
          return (
            <div
              key={`${slide.id}-${isCurrent ? 'active' : isExiting ? 'exit' : 'idle'}`}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 bg-[#0E233F] will-change-transform ${layerClass}`}
            >
              <ImageWithFallback
                src={slide.image}
                alt={slide.imageAlt}
                fallbackTitle={slide.title}
                loading={index === 0 || isCurrent ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0B0D12]/80 via-[#0B0D12]/48 to-[#0B0D12]/15 lg:from-[#0B0D12]/80 lg:via-[#0B0D12]/36 lg:via-50% lg:to-transparent"
              />
              <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-wider text-[#E5C17B] uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)] sm:text-sm">
                    {slide.kicker}
                  </p>

                  {isCurrent ? (
                    <h1 className="mt-3 font-serif text-[clamp(1.85rem,4vw,3.4rem)] leading-[1.08] font-bold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:mt-4">
                      {slide.title}
                    </h1>
                  ) : (
                    <p
                      aria-hidden="true"
                      className="mt-3 font-serif text-[clamp(1.85rem,4vw,3.4rem)] leading-[1.08] font-bold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:mt-4"
                    >
                      {slide.title}
                    </p>
                  )}

                  <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-slate-100 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] sm:mt-4 sm:text-lg">
                    {slide.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-100 sm:mt-4 sm:text-sm">
                    <span className="tabular-nums">{slide.dateOrYear}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{slide.metricOrVenue}</span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-4 sm:mt-7 sm:gap-5">
                    <button
                      type="button"
                      tabIndex={isCurrent ? 0 : -1}
                      onClick={() => onNavigate(slide.targetRoute)}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#5F1319] sm:px-6 sm:py-3"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      tabIndex={isCurrent ? 0 : -1}
                      onClick={() => onNavigate('academics')}
                      className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap border-b border-white/60 pb-0.5 text-sm font-medium text-white transition-colors hover:border-white hover:text-slate-100"
                    >
                      Explore CBE Pathways
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Editorial Bottom Slide Selector Strip */}
      {totalSlides > 1 && (
        <div
          className={`border-t transition-colors duration-200 ${
            activeIsStudio
              ? 'border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F]'
              : 'border-white/15 bg-[#0A182E] text-white'
          }`}
        >
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 sm:py-3.5 lg:px-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
              {/* Horizontally scrollable on phones, crisp equal columns on md+ */}
              <div
                role="tablist"
                aria-label="Select featured highlight slide"
                className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:grid md:flex-1 md:grid-cols-5 md:gap-3 md:overflow-visible md:px-0"
              >
                {slides.map((slide, idx) => {
                  const selected = idx === clampedActive;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => selectSlideIndex(idx)}
                      className={`group flex min-h-[44px] shrink-0 flex-col justify-center rounded-sm px-2.5 py-1.5 text-left whitespace-nowrap transition-colors md:min-w-0 md:px-1 ${
                        activeIsStudio
                          ? selected
                            ? 'text-[#0E233F]'
                            : 'text-[#5B6573] hover:text-[#0E233F]'
                          : selected
                            ? 'text-white'
                            : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <span
                        className={`truncate text-xs tabular-nums ${
                          selected ? 'font-bold' : 'font-medium'
                        }`}
                      >
                        {slide.tabLabel}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-[2px] w-full transition-colors ${
                          activeIsStudio
                            ? selected
                              ? 'bg-[#7D1D25]'
                              : 'bg-[#E4DFD5] group-hover:bg-[#B8B0A0]'
                            : selected
                              ? 'bg-[#E5C17B]'
                              : 'bg-white/20 group-hover:bg-white/40'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 md:justify-end">
                <span
                  className={`mr-1 font-mono text-xs font-medium tabular-nums md:mr-2 ${
                    activeIsStudio ? 'text-[#4A5568]' : 'text-slate-200'
                  }`}
                >
                  {String(clampedActive + 1).padStart(2, '0')} /{' '}
                  {String(totalSlides).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition-colors ${
                      activeIsStudio
                        ? 'border-[#D6CFC2] bg-white text-[#0E233F] hover:border-[#0E233F] hover:bg-[#F2EFE9]'
                        : 'border-white/25 bg-white/5 text-white hover:bg-white/15'
                    }`}
                  >
                    {isPaused ? (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={goToPrevious}
                    aria-label="Previous slide"
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition-colors ${
                      activeIsStudio
                        ? 'border-[#D6CFC2] bg-white text-[#0E233F] hover:border-[#0E233F] hover:bg-[#F2EFE9]'
                        : 'border-white/25 bg-white/5 text-white hover:bg-white/15'
                    }`}
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Next slide"
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition-colors ${
                      activeIsStudio
                        ? 'border-[#D6CFC2] bg-white text-[#0E233F] hover:border-[#0E233F] hover:bg-[#F2EFE9]'
                        : 'border-white/25 bg-white/5 text-white hover:bg-white/15'
                    }`}
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <HeroEventCountdown events={events} onNavigate={onNavigate} />
    </section>
  );
}
