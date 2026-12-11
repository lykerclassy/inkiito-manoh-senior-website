import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { SCHOOL_PROFILE } from '../data/schoolData';
import type { HeroSlide, PageRoute, SchoolProfile } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroSliderProps {
  slides: HeroSlide[];
  schoolProfile?: SchoolProfile;
  onNavigate: (route: PageRoute) => void;
}

const SLIDE_DURATION_MS = 6500;

interface SlideTrackerState {
  active: number;
  prev: number | null;
  direction: 'next' | 'prev';
}

export function HeroSlider({
  slides,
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
      </section>
    );
  }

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
    // Ignore diagonal/vertical page scrolling; only swipe on intentional horizontal gesture
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      if (deltaX < 0) goToNext();
      else goToPrevious();
    }
    touchStart.current = null;
  };

  return (
    <section
      aria-label="Student achievements and upcoming school events showcase"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{ overflowAnchor: 'none' }}
      className="relative h-[560px] overflow-hidden bg-[#0E233F] text-white sm:h-[600px] lg:h-[630px]"
    >
      {/* Horizontal compositor-only slide stage (zero height changes across slides) */}
      <div className="relative h-full w-full overflow-hidden">
        {slides.map((slide, index) => {
          const isCurrent = index === clampedActive;
          const isExiting = index === clampedPrev;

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

          return (
            <div
              key={`${slide.id}-${isCurrent ? 'active' : isExiting ? 'exit' : 'idle'}`}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 will-change-transform ${layerClass}`}
            >
              <ImageWithFallback
                src={slide.image}
                alt={slide.imageAlt}
                fallbackTitle={slide.title}
                loading="eager"
                className="h-full w-full object-cover object-center"
              />
              {/* Directional neutral scrim behind left copy only so navy/maroon uniforms and faces remain crisp */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0B0D12]/80 via-[#0B0D12]/48 to-[#0B0D12]/15 lg:from-[#0B0D12]/80 lg:via-[#0B0D12]/36 lg:via-50% lg:to-transparent"
              />

              {/* Foreground slide copy sliding horizontally in sync with photo */}
              <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-start px-4 pt-8 pb-[185px] sm:px-6 sm:pt-14 sm:pb-[165px] lg:px-8 lg:pt-16 lg:pb-[116px]">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-wider text-[#E5C17B] uppercase drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)] sm:text-sm">
                    {slide.kicker}
                  </p>

                  {isCurrent ? (
                    <h1 className="mt-3 line-clamp-3 font-serif text-[clamp(1.7rem,4.2vw,3.45rem)] leading-[1.09] font-bold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:mt-4">
                      {slide.title}
                    </h1>
                  ) : (
                    <p
                      aria-hidden="true"
                      className="mt-3 line-clamp-3 font-serif text-[clamp(1.7rem,4.2vw,3.45rem)] leading-[1.09] font-bold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:mt-4"
                    >
                      {slide.title}
                    </p>
                  )}

                  <p className="mt-3 line-clamp-3 max-w-[58ch] text-sm leading-relaxed text-slate-100 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] sm:mt-4 sm:line-clamp-none sm:text-lg">
                    {slide.summary}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] sm:mt-4 sm:gap-x-4 sm:text-sm">
                    <span className="tabular-nums">{slide.dateOrYear}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>{slide.metricOrVenue}</span>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-4 sm:mt-7 sm:gap-5">
                    <button
                      type="button"
                      tabIndex={isCurrent ? 0 : -1}
                      onClick={() => onNavigate(slide.targetRoute)}
                      className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#5F1319] sm:px-6 sm:py-3"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      tabIndex={isCurrent ? 0 : -1}
                      onClick={() => onNavigate('academics')}
                      className="inline-flex min-h-[44px] items-center whitespace-nowrap border-b border-white/60 pb-0.5 text-sm font-medium text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)] transition-colors hover:border-white hover:text-slate-100"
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

      {/* Stationary Bottom Slider Controls & Tab Indicators */}
      {totalSlides > 1 && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#0B0D12]/88 via-[#0B0D12]/52 to-transparent pt-6 pb-4 sm:pb-5">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="border-t border-white/20 pt-3 sm:pt-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div
                  role="tablist"
                  aria-label="Select featured achievement or upcoming event slide"
                  className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2 md:flex md:flex-1 md:items-center md:gap-4"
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
                        className={`group flex min-h-[40px] flex-col justify-center rounded px-2.5 py-1 text-left transition-colors sm:min-h-[44px] sm:py-1.5 ${
                          selected
                            ? 'bg-white/15 text-white'
                            : 'text-slate-200 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="truncate text-xs font-semibold tabular-nums">
                          {slide.tabLabel}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`mt-1 h-0.5 w-full transition-colors ${
                            selected ? 'bg-[#E5C17B]' : 'bg-white/25 group-hover:bg-white/45'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2">
                  <span className="mr-2 font-mono text-xs font-medium text-slate-200 tabular-nums">
                    {String(clampedActive + 1).padStart(2, '0')} /{' '}
                    {String(totalSlides).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPaused((prev) => !prev)}
                    aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-[#0B0D12]/65 text-white transition-colors hover:bg-white/15 sm:h-11 sm:w-11"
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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-[#0B0D12]/65 text-white transition-colors hover:bg-white/15 sm:h-11 sm:w-11"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Next slide"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-[#0B0D12]/65 text-white transition-colors hover:bg-white/15 sm:h-11 sm:w-11"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
