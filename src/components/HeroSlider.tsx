import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/schoolData';
import type { HeroSlide, PageRoute } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface HeroSliderProps {
  slides?: HeroSlide[];
  onNavigate: (route: PageRoute) => void;
}

const SLIDE_DURATION_MS = 6500;

export function HeroSlider({ slides = HERO_SLIDES, onNavigate }: HeroSliderProps) {
  const safeSlides = slides.length > 0 ? slides : HERO_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = safeSlides.length;
  const clampedIndex = activeIndex < totalSlides ? activeIndex : 0;
  const activeSlide = safeSlides[clampedIndex];

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isPaused || prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const goToPrevious = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goToNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 48) {
      if (delta < 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
    touchStartX.current = null;
  };

  return (
    <section
      aria-label="Student achievements and upcoming school events showcase"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden bg-[#0B1F3A] text-white"
    >
      {/* Background Photographic Slides */}
      <div className="relative min-h-[560px] sm:min-h-[600px] lg:h-[640px]">
        {safeSlides.map((slide, index) => {
          const isCurrent = index === clampedIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isCurrent ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
              }`}
            >
              <ImageWithFallback
                src={slide.image}
                alt={slide.imageAlt}
                fallbackTitle={slide.title}
                loading="eager"
                className="h-full w-full object-cover object-center"
              />
              {/* Measured contrast scrim ensuring > 7:1 text legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#071426]/95 via-[#0B1F3A]/80 to-[#0B1F3A]/35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-transparent to-[#071426]/30"
              />
            </div>
          );
        })}

        {/* Foreground Slide Content */}
        <div className="relative z-20 mx-auto flex h-full min-h-[560px] max-w-7xl flex-col justify-between px-4 pt-12 pb-6 sm:min-h-[600px] sm:px-6 sm:pt-16 lg:h-[640px] lg:px-8 lg:pt-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-slate-200 uppercase sm:text-sm">
              {activeSlide.kicker}
            </p>

            <h1 className="mt-4 font-serif text-[clamp(2rem,4vw,3.5rem)] leading-[1.1] font-bold tracking-tight text-white">
              {activeSlide.title}
            </h1>

            <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-slate-200 sm:text-lg">
              {activeSlide.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-slate-200">
              <span className="tabular-nums">{activeSlide.dateOrYear}</span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span>{activeSlide.metricOrVenue}</span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate(activeSlide.targetRoute)}
                className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-md bg-[#7A1C24] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#5E131A]"
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('academics')}
                className="inline-flex min-h-[44px] items-center whitespace-nowrap border-b border-white/50 pb-0.5 text-sm font-medium text-white transition-colors hover:border-white hover:text-slate-100"
              >
                Explore CBE Pathways
              </button>
            </div>
          </div>

          {/* Slider Controls & Tab Indicators */}
          <div className="mt-10 border-t border-white/20 pt-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              {/* Slide Selector Tabs */}
              <div
                role="tablist"
                aria-label="Select featured achievement or upcoming event slide"
                className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:flex md:flex-1 md:items-center md:gap-4"
              >
                {safeSlides.map((slide, idx) => {
                  const selected = idx === clampedIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveIndex(idx)}
                      className={`group flex min-h-[44px] flex-col justify-center rounded px-2.5 py-1.5 text-left transition-colors ${
                        selected
                          ? 'bg-white/15 text-white'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="truncate text-xs font-semibold tabular-nums">
                        {slide.tabLabel}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-0.5 w-full transition-colors ${
                          selected ? 'bg-[#93232D]' : 'bg-white/20 group-hover:bg-white/40'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Arrow & Autoplay Controls */}
              <div className="flex items-center justify-end gap-2 shrink-0">
                <span className="mr-2 text-xs font-medium text-slate-300 tabular-nums">
                  {String(clampedIndex + 1).padStart(2, '0')} /{' '}
                  {String(totalSlides).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/25 bg-[#071426]/60 text-white transition-colors hover:bg-white/15"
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
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/25 bg-[#071426]/60 text-white transition-colors hover:bg-white/15"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  aria-label="Next slide"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/25 bg-[#071426]/60 text-white transition-colors hover:bg-white/15"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
