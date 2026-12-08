import { useState } from 'react';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import {
  ACADEMIC_PATHWAYS,
  ACHIEVEMENTS,
  CAMPUS_GALLERY_ITEMS,
  CORE_VALUES,
  HERO_SLIDES,
  INITIAL_NEWS_POSTS,
  INSTITUTIONAL_RIBBON,
  SCHOOL_INFO,
  SCHOOL_LOGO_PATH,
  TESTIMONIALS,
  UPCOMING_EVENTS,
} from '../data/schoolData';
import type {
  AchievementItem,
  CampusGalleryItem,
  HeroSlide,
  PageRoute,
  SchoolAnnouncement,
  SchoolEvent,
  SchoolNewsPost,
} from '../types/school';
import { CampusLifeGallery } from '../components/CampusLifeGallery';
import { ContactSection } from '../components/ContactSection';
import { HeroSlider } from '../components/HeroSlider';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { NoticesAdvertsSlider } from '../components/NoticesAdvertsSlider';
import { SchoolNewsSection } from '../components/SchoolNewsSection';
import { ScrollReveal } from '../components/ScrollReveal';

interface HomePageProps {
  announcements: SchoolAnnouncement[];
  heroSlides?: HeroSlide[];
  newsPosts?: SchoolNewsPost[];
  galleryItems?: CampusGalleryItem[];
  events?: SchoolEvent[];
  achievements?: AchievementItem[];
  onNavigate: (route: PageRoute) => void;
  onOpenRsvp: (event: SchoolEvent) => void;
  onOpenAnnouncement: (announcement: SchoolAnnouncement) => void;
}

export function HomePage({
  announcements,
  heroSlides = HERO_SLIDES,
  newsPosts = INITIAL_NEWS_POSTS,
  galleryItems = CAMPUS_GALLERY_ITEMS,
  events = UPCOMING_EVENTS,
  achievements = ACHIEVEMENTS,
  onNavigate,
  onOpenRsvp,
  onOpenAnnouncement,
}: HomePageProps) {
  const [hubTab, setHubTab] = useState<'all' | 'achievements' | 'events'>('all');

  const featuredAchievements = achievements.slice(0, 3);
  const featuredEvents = events.slice(0, 3);

  return (
    <div>
      {/* 1. Dynamic Hero Slider (Achievements & Upcoming Events) */}
      <HeroSlider slides={heroSlides} onNavigate={onNavigate} />

      {/* 2. Operational Institutional Ribbon */}
      <section
        aria-label="Key school facts"
        className="border-b border-slate-200 bg-[#F8FAFC]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          {INSTITUTIONAL_RIBBON.map((item) => (
            <div key={item.label} className="py-5 sm:px-4 first:sm:pl-0 last:lg:pr-0">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                {item.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0B1F3A] tabular-nums">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2.1 Dynamic Notices & Adverts Slider */}
      <NoticesAdvertsSlider
        announcements={announcements}
        onOpenModal={onOpenAnnouncement}
        onNavigate={onNavigate}
      />

      {/* 3. Principal's Welcome & School Crest Heritage */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-[#F8FAFC] p-8 text-center sm:p-10">
                <ImageWithFallback
                  src={SCHOOL_LOGO_PATH}
                  alt="Inkiito Manoh Senior School Crest reading From Here I Arise - Inyuat"
                  className="h-52 w-52 rounded-full border border-slate-200 bg-white object-contain p-3 sm:h-60 sm:w-60"
                />
                <p className="mt-6 font-serif text-xl font-bold text-[#0B1F3A]">
                  “{SCHOOL_INFO.mottoDisplay}”
                </p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600">
                  Our crest unites scholarship, pastoral stewardship, athletics, and Maa heritage
                  under one shared promise of excellence.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7A1C24] transition-colors hover:text-[#5E131A]"
                >
                  <span>Read Our School Heritage</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                01. Principal’s Welcome &amp; Purpose
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0B1F3A]">
                A Prominent C3 Subcounty Mixed Boarding School in Kajiado West
              </h2>
              <div className="mt-6 space-y-4 text-base leading-[1.75] text-slate-600 max-w-[65ch]">
                <p>
                  At {SCHOOL_INFO.name}, we welcome boys and girls into a structured, supportive
                  Kenyan {SCHOOL_INFO.category} in Kajiado West where intellectual rigour meets
                  character molding. Guided by our motto,{' '}
                  <span className="font-semibold text-[#0B1F3A]">“{SCHOOL_INFO.mottoDisplay}”</span>,
                  every learner is mentored to discover their strengths across Kenya’s
                  Competency-Based Education pathways.
                </p>
                <p>
                  Since the historic completion ceremony of our foundational infrastructure on{' '}
                  <span className="font-semibold text-[#0B1F3A]">September 4, 2018</span> alongside
                  local leaders including Hon. Sunkuyia, our campus has continually expanded its
                  academic facilities, laboratories, and boarding houses to nurture the next
                  generation of Kenyan leaders.
                </p>
              </div>

              {/* Claim-to-Proof Metrics */}
              <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums sm:text-3xl">
                    91.4%
                  </p>
                  <p className="mt-1 text-xs leading-snug text-slate-600">
                    University &amp; STEM TVET placement rate (2025 Cohort)
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#0B1F3A] tabular-nums sm:text-3xl">
                    3 Pathways
                  </p>
                  <p className="mt-1 text-xs leading-snug text-slate-600">
                    Accredited Kenya CBE Senior School academic tracks
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-[#7A1C24] tabular-nums sm:text-3xl">
                    14 Medals
                  </p>
                  <p className="mt-1 text-xs leading-snug text-slate-600">
                    Earned at 2026 KSSSA Rift Valley Regional Championships
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Official Mission, Vision, Motto & Core Values Showcase */}
          <div className="mt-14 border-t border-slate-200 pt-12">
            <div className="grid gap-6 lg:grid-cols-12">
              <article className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7 lg:col-span-5">
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Our Mission
                </p>
                <p className="mt-2.5 font-serif text-lg leading-snug font-bold text-[#0B1F3A]">
                  {SCHOOL_INFO.mission}
                </p>
              </article>

              <article className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7 lg:col-span-4">
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Our Vision
                </p>
                <p className="mt-2.5 font-serif text-lg leading-snug font-bold text-[#0B1F3A]">
                  {SCHOOL_INFO.vision}
                </p>
              </article>

              <article className="rounded-lg border border-[#0B1F3A] bg-[#0B1F3A] p-6 text-white sm:p-7 lg:col-span-3">
                <p className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  School Motto
                </p>
                <p className="mt-2.5 font-serif text-lg leading-snug font-bold text-white">
                  “{SCHOOL_INFO.mottoDisplay}”
                </p>
              </article>
            </div>

            <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 sm:p-7">
              <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
                <h3 className="font-serif text-lg font-bold text-[#0B1F3A]">
                  Our Core Values
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#7A1C24] hover:underline sm:self-auto"
                >
                  <span>About Us &amp; Governance</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {CORE_VALUES.map((value) => (
                  <li
                    key={value.index}
                    className="flex items-center gap-3 rounded-md border border-slate-200 bg-[#F8FAFC] px-4 py-3"
                  >
                    <span className="font-mono text-xs font-semibold text-[#7A1C24] tabular-nums">
                      {value.index}
                    </span>
                    <span className="font-serif text-base font-bold text-[#0B1F3A]">
                      {value.name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 4. CBE Senior School Academic Pathways (Asymmetric Bento) */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] py-16 sm:py-20 lg:py-24">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                02. Senior School Curriculum
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0B1F3A]">
                Three Specialized CBE Pathways Tailored to Every Learner’s Calling
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white md:self-auto"
            >
              <span>Explore Full Curriculum</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {/* Marquee STEM Card spanning 7 columns on desktop */}
            <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-7 sm:p-9 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <span className="font-mono text-sm font-semibold text-[#7A1C24] tabular-nums">
                    {ACADEMIC_PATHWAYS[0].index}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {ACADEMIC_PATHWAYS[0].highlightMetric}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold text-[#0B1F3A]">
                  {ACADEMIC_PATHWAYS[0].name}
                </h3>
                <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-slate-600">
                  {ACADEMIC_PATHWAYS[0].description}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                      Specialized Tracks
                    </p>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600">
                      {ACADEMIC_PATHWAYS[0].tracks.map((track) => (
                        <li key={track}>{track}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                      University &amp; Career Fields
                    </p>
                    <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600">
                      {ACADEMIC_PATHWAYS[0].careerDirections.slice(0, 3).map((career) => (
                        <li key={career}>{career}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7A1C24] hover:text-[#5E131A]"
                >
                  <span>View STEM Subject Matrix</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>

            {/* Right Stack: Social Sciences + Arts & Sports */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {ACADEMIC_PATHWAYS.slice(1).map((pathway) => (
                <article
                  key={pathway.id}
                  className="flex flex-1 flex-col justify-between rounded-lg border border-slate-200 bg-white p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                      <span className="font-mono text-sm font-semibold text-[#7A1C24] tabular-nums">
                        {pathway.index}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {pathway.highlightMetric}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-bold text-[#0B1F3A]">
                      {pathway.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {pathway.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('academics')}
                      className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-[#7A1C24]"
                    >
                      <span>Explore {pathway.shortTitle}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 5. Filterable Student Achievements & Upcoming Events Hub */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                03. Campus Spotlight
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0B1F3A]">
                Student Achievements &amp; Upcoming School Calendar
              </h2>
            </div>

            {/* Interactive Segmented Filter Control */}
            <div
              role="group"
              aria-label="Filter spotlight by achievements or upcoming events"
              className="inline-flex self-start rounded-lg bg-[#F1F5F9] p-1"
            >
              {(
                [
                  { id: 'all', label: 'All Highlights' },
                  { id: 'achievements', label: 'Achievements' },
                  { id: 'events', label: 'Upcoming Events' },
                ] as const
              ).map((tab) => {
                const active = hubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHubTab(tab.id)}
                    className={`min-h-[40px] whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Achievements Grid */}
          {(hubTab === 'all' || hubTab === 'achievements') && (
            <div className="mt-10">
              <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-serif text-lg font-bold text-[#0B1F3A]">
                  Recent Student Honours
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="text-xs font-semibold text-[#7A1C24] hover:underline"
                >
                  Full Honour Roll
                </button>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {featuredAchievements.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white"
                  >
                    {item.image && (
                      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.imageAlt ?? item.title}
                          fallbackTitle={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {item.category} · <span className="tabular-nums">{item.year}</span>
                        </p>
                        <h4 className="mt-2 font-serif text-lg font-bold leading-snug text-[#0B1F3A]">
                          {item.title}
                        </h4>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                          {item.description}
                        </p>
                      </div>
                      <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-[#7A1C24]">
                        {item.outcome}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Events List */}
          {(hubTab === 'all' || hubTab === 'events') && (
            <div className="mt-12">
              <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-serif text-lg font-bold text-[#0B1F3A]">
                  Upcoming School Events
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="text-xs font-semibold text-[#7A1C24] hover:underline"
                >
                  View Full Calendar
                </button>
              </div>
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-[#F8FAFC]">
                {featuredEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center"
                  >
                    <div className="max-w-2xl">
                      <p className="text-xs font-semibold text-[#7A1C24]">
                        {evt.category} · <span className="tabular-nums">{evt.date}</span>
                      </p>
                      <h4 className="mt-1.5 font-serif text-xl font-bold text-[#0B1F3A]">
                        {evt.title}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {evt.description}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar className="h-3.5 w-3.5 text-[#0B1F3A]" aria-hidden="true" />
                          {evt.time}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#0B1F3A]" aria-hidden="true" />
                          {evt.venue}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {evt.rsvpAvailable ? (
                        <button
                          type="button"
                          onClick={() => onOpenRsvp(evt)}
                          className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                        >
                          RSVP to Attend
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate('events')}
                          className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md border border-[#0B1F3A] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-[#0B1F3A] hover:text-white"
                        >
                          Event Details
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* 6. School News & Dispatch */}
      <SchoolNewsSection posts={newsPosts} onExploreMore={() => onNavigate('news')} />

      {/* 7. Campus Life Gallery */}
      <CampusLifeGallery items={galleryItems} onExploreMore={() => onNavigate('gallery')} />

      {/* 8. Community Voices & Testimonials */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
            06. Voices of Inkiito Manoh
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-[clamp(1.65rem,2.6vw,2.25rem)] leading-tight font-bold text-[#0B1F3A]">
            Trusted by Families Across Kajiado and Beyond
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7"
              >
                <p className="text-sm leading-relaxed text-slate-700">“{item.quote}”</p>
                <footer className="mt-6 border-t border-slate-100 pt-4">
                  <p className="font-serif text-base font-bold text-[#0B1F3A]">
                    {item.author}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#7A1C24]">{item.role}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.context}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 9. Contact School Office */}
      <ContactSection onExploreMore={() => onNavigate('contact')} />

      {/* 10. Admissions CTA Banner */}
      <section className="bg-[#0B1F3A] py-16 text-white sm:py-20">
        <ScrollReveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
              08. 2027 Senior School Intake
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-bold text-white">
              Begin Your Learner’s Senior School Journey at Inkiito Manoh
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-200">
              Review our transparent termly fee schedule, download placement checklists, or submit
              an admissions inquiry for Grade 10 boarding and day scholar places.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7A1C24] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
            >
              <span>Start Admissions Inquiry</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
