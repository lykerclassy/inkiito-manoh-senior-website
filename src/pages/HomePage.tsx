import { ArrowRight, ExternalLink, MapPin, Phone } from 'lucide-react';
import { SCHOOL_LOGO_PATH } from '../data/schoolData';
import type {
  AcademicPathway,
  AchievementItem,
  AnnouncementKind,
  CampusShowcaseItem,
  CoreValueItem,
  ExternalPortalLink,
  HeroSlide,
  PageRoute,
  SchoolAnnouncement,
  SchoolEvent,
  SchoolNewsPost,
  SchoolPartner,
  SchoolProfile,
  TestimonialItem,
} from '../types/school';
import { CampusLifeGallery } from '../components/CampusLifeGallery';
import { HeroSlider } from '../components/HeroSlider';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PublicBulletinHub } from '../components/PublicBulletinHub';
import { SchoolNewsSection } from '../components/SchoolNewsSection';
import { ScrollReveal } from '../components/ScrollReveal';

interface HomePageProps {
  schoolProfile: SchoolProfile;
  coreValues: CoreValueItem[];
  academicPathways: AcademicPathway[];
  testimonials: TestimonialItem[];
  announcements: SchoolAnnouncement[];
  heroSlides: HeroSlide[];
  newsPosts: SchoolNewsPost[];
  campusShowcaseItems: CampusShowcaseItem[];
  events: SchoolEvent[];
  achievements: AchievementItem[];
  externalPortals: ExternalPortalLink[];
  schoolPartners: SchoolPartner[];
  onNavigate: (
    route: PageRoute,
    options?: { announcementFilter?: 'All' | AnnouncementKind }
  ) => void;
  onOpenRsvp: (event: SchoolEvent) => void;
  onOpenAnnouncement: (announcement: SchoolAnnouncement) => void;
}

function getSafeHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return rawUrl;
  }
}

function getPartnerInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !/^(and|of|the|for|&|·)$/i.test(w));
  if (words.length === 0) return 'PT';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toUpperCase();
}

export function HomePage({
  schoolProfile,
  coreValues,
  academicPathways,
  testimonials,
  announcements,
  heroSlides,
  newsPosts,
  campusShowcaseItems,
  events,
  achievements,
  externalPortals,
  schoolPartners = [],
  onNavigate,
  onOpenRsvp,
  onOpenAnnouncement,
}: HomePageProps) {
  const featuredAchievements = achievements.slice(0, 3);
  const stemPathway = academicPathways[0];
  const secondaryPathways = academicPathways.slice(1);
  const featuredPortals = externalPortals.filter(
    (portal) => portal.featuredOnHome && /^https?:\/\//i.test(portal.url.trim())
  );
  const featuredPartners = (schoolPartners ?? []).filter(
    (partner) => partner && partner.featuredOnHome !== false
  );

  const institutionalFacts = [
    { label: 'School Motto', value: `“${schoolProfile.mottoDisplay}”` },
    { label: 'Category', value: schoolProfile.category },
    { label: 'Curriculum', value: schoolProfile.curriculum },
    { label: 'Location', value: schoolProfile.location },
  ];

  return (
    <div>
      {/* 1. Hero Showcase + Institutional Facts + Pinned Notice Strip */}
      <HeroSlider
        slides={heroSlides}
        schoolProfile={schoolProfile}
        onNavigate={onNavigate}
      />

      <section
        aria-label="Key institutional facts"
        className="border-b border-[#E4DFD5] bg-[#F2EFE9]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#D6CFC2] px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          {institutionalFacts.map((item) => (
            <div key={item.label} className="min-w-0 py-4 sm:px-4 sm:py-5 first:sm:pl-0 last:lg:pr-0">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                {item.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0E233F] tabular-nums">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <PublicBulletinHub
        schoolName={schoolProfile.name}
        schoolProfile={schoolProfile}
        announcements={announcements}
        events={events}
        onOpenAnnouncement={onOpenAnnouncement}
        onOpenRsvp={onOpenRsvp}
        onNavigate={onNavigate}
      />

      {/* 2. Principal's Welcome, Crest & Institutional Pillars */}
      <section className="bg-[#FAF8F5] py-16 sm:py-20 lg:py-24">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              {schoolProfile.principalPhoto ? (
                <div className="overflow-hidden rounded-lg border border-[#E4DFD5] bg-white">
                  <div className="aspect-[4/5] w-full overflow-hidden bg-[#F2EFE9]">
                    <ImageWithFallback
                      src={schoolProfile.principalPhoto}
                      alt={
                        schoolProfile.principalPhotoAlt?.trim() ||
                        `${schoolProfile.welcomeAuthor} — ${schoolProfile.welcomeRole}`
                      }
                      fallbackTitle={schoolProfile.welcomeAuthor}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-[#E4DFD5] px-6 py-4">
                    <div className="min-w-0">
                      <p className="truncate font-serif text-base font-bold text-[#0E233F]">
                        {schoolProfile.welcomeAuthor}
                      </p>
                      <p className="truncate text-xs font-medium text-[#4E5968]">
                        {schoolProfile.welcomeRole}
                      </p>
                    </div>
                    <ImageWithFallback
                      src={SCHOOL_LOGO_PATH}
                      alt={`${schoolProfile.name} crest`}
                      className="h-11 w-11 shrink-0 rounded-full border border-[#E4DFD5] bg-white object-contain p-0.5"
                    />
                  </div>
                  <div className="border-t border-[#E4DFD5] bg-[#FAF8F5] px-6 py-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('about')}
                      className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
                    >
                      <span>About Our Heritage &amp; Leadership</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center rounded-lg border border-[#E4DFD5] bg-white p-8 text-center sm:p-10">
                  <ImageWithFallback
                    src={SCHOOL_LOGO_PATH}
                    alt={`${schoolProfile.name} Crest reading ${schoolProfile.mottoDisplay}`}
                    className="h-48 w-48 rounded-full border border-[#E4DFD5] bg-white object-contain p-3 sm:h-56 sm:w-56"
                  />
                  <p className="mt-6 font-serif text-xl font-bold text-[#0E233F]">
                    “{schoolProfile.mottoDisplay}”
                  </p>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#4E5968]">
                    Our crest unites scholarship, pastoral stewardship, athletics, and Maasai
                    heritage in Kajiado West.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
                  >
                    <span>About Our Heritage &amp; Leadership</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                From the Principal’s Desk
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0E233F]">
                {schoolProfile.welcomeTitle}
              </h2>
              <div className="mt-5 max-w-[65ch] space-y-4 text-base leading-[1.75] text-[#4E5968]">
                {schoolProfile.welcomeParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
              <p className="mt-4 text-sm font-semibold text-[#0E233F]">
                {schoolProfile.welcomeAuthor}{' '}
                <span className="font-normal text-[#4E5968]">· {schoolProfile.welcomeRole}</span>
              </p>

              {/* Institutional Outcomes Strip */}
              {(() => {
                const visibleMetrics = schoolProfile.metrics.filter(
                  (m) => m.label?.trim() || m.value?.trim()
                );
                if (visibleMetrics.length === 0) return null;
                return (
                  <div
                    className={`mt-8 grid grid-cols-2 gap-6 border-t border-[#E4DFD5] pt-8 ${
                      visibleMetrics.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'
                    }`}
                  >
                    {visibleMetrics.map((metric) => (
                      <div key={metric.label || metric.value}>
                        <p className="font-mono text-2xl font-semibold text-[#0E233F] tabular-nums">
                          {metric.value}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#7D1D25]">{metric.label}</p>
                        <p className="mt-0.5 text-xs text-[#4E5968]">{metric.detail}</p>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Flat Archival Mission, Vision & Core Values Ledger (Zero nested card-within-card) */}
          <div className="mt-16 border-t border-[#E4DFD5] pt-12">
            <div className="grid gap-6 lg:grid-cols-2">
              <article className="rounded-lg border border-[#E4DFD5] bg-white p-6 sm:p-7">
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Our Mission
                </p>
                <p className="mt-2.5 font-serif text-lg leading-snug font-bold text-[#0E233F]">
                  {schoolProfile.mission}
                </p>
              </article>

              <article className="rounded-lg border border-[#E4DFD5] bg-white p-6 sm:p-7">
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Our Vision
                </p>
                <p className="mt-2.5 font-serif text-lg leading-snug font-bold text-[#0E233F]">
                  {schoolProfile.vision}
                </p>
              </article>
            </div>

            <div className="mt-10">
              <div className="flex flex-col justify-between gap-2 border-b border-[#E4DFD5] pb-3 sm:flex-row sm:items-center">
                <h3 className="font-serif text-lg font-bold text-[#0E233F]">
                  {coreValues.length > 0
                    ? `${coreValues.length} Core Values Guiding Daily Conduct`
                    : 'Core Values Guiding Daily Conduct'}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-[#7D1D25] hover:underline sm:self-auto"
                >
                  <span>Full School Charter &amp; Leadership</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-4 sm:gap-x-8 lg:grid-cols-7">
                {coreValues.map((value) => (
                  <li key={value.index} className="flex min-w-0 items-baseline gap-2.5 py-1">
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                      {value.index}
                    </span>
                    <span className="font-serif text-base font-bold text-[#0E233F]">
                      {value.name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. CBE Senior School Academic Pathways */}
      <section className="border-y border-[#E4DFD5] bg-[#F2EFE9] py-16 sm:py-20 lg:py-24">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Senior School Curriculum · 40 Lessons / Week
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0E233F]">
                {academicPathways.length === 3
                  ? 'Three Specialized CBE Pathways Tailored to Every Learner’s Calling'
                  : 'Specialized CBE Pathways Tailored to Every Learner’s Calling'}
              </h2>
              <p className="mt-3 max-w-[64ch] text-sm leading-relaxed text-[#4E5968] sm:text-base">
                Learners complete 40 lessons per week (8 lessons daily of 40 minutes each)—combining
                national Core subjects, three chosen pathway electives, and holistic Support
                programmes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('academics')}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white md:self-auto"
            >
              <span>Pathways &amp; Term Dates</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {stemPathway && (
              <article className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-7 sm:p-9 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DFD5] pb-4">
                    <span className="font-mono text-sm font-semibold text-[#7D1D25] tabular-nums">
                      {stemPathway.index}
                    </span>
                    <span className="text-xs font-medium text-[#4E5968]">
                      {stemPathway.highlightMetric}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold text-[#0E233F]">
                    {stemPathway.name}
                  </h3>
                  <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[#4E5968]">
                    {stemPathway.description}
                  </p>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                        Specialized Tracks
                      </p>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-[#4E5968]">
                        {stemPathway.tracks.map((track) => (
                          <li key={track}>{track}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                        University &amp; Career Fields
                      </p>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-[#4E5968]">
                        {stemPathway.careerDirections.slice(0, 3).map((career) => (
                          <li key={career}>{career}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-[#E4DFD5] pt-5">
                  <button
                    type="button"
                    onClick={() => onNavigate('academics')}
                    className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7D1D25] hover:text-[#5F1319]"
                  >
                    <span>View All 11 Subject Combinations</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            )}

            <div className="flex flex-col gap-6 lg:col-span-5">
              {secondaryPathways.map((pathway) => (
                <article
                  key={pathway.id}
                  className="flex flex-1 flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-7"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DFD5] pb-3">
                      <span className="font-mono text-sm font-semibold text-[#7D1D25] tabular-nums">
                        {pathway.index}
                      </span>
                      <span className="text-xs font-medium text-[#4E5968]">
                        {pathway.highlightMetric}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-bold text-[#0E233F]">
                      {pathway.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4E5968]">
                      {pathway.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('academics')}
                      className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#0E233F] hover:text-[#7D1D25]"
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

      {/* 4. Student Honours Spotlight */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Student Honour Roll
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.18] font-bold text-[#0E233F]">
                Recent Student Achievements &amp; Honours
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white md:self-auto"
            >
              <span>Full Honour Roll &amp; Calendar</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10">
            {featuredAchievements.length === 0 ? (
              <p className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 text-sm text-[#4E5968]">
                No honour roll entries are currently listed.
              </p>
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {featuredAchievements.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]"
                  >
                    {item.image && (
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2EFE9]">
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
                        <p className="text-xs font-medium text-[#4E5968]">
                          {item.category} · <span className="tabular-nums">{item.year}</span>
                        </p>
                        <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-[#0E233F]">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#4E5968]">
                          {item.description}
                        </p>
                      </div>
                      <p className="mt-4 border-t border-[#E4DFD5] pt-3 text-xs font-semibold text-[#7D1D25]">
                        {item.outcome}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>
      </section>

      {/* 5. News Dispatches + Campus Facilities Gallery */}
      <SchoolNewsSection posts={newsPosts} onExploreMore={() => onNavigate('news')} />

      <CampusLifeGallery
        items={campusShowcaseItems}
        onExploreMore={() => onNavigate('campus-life')}
        ctaLabel="Explore Campus Life"
      />

      {/* 6. Community Voices & Admissions CTA */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#E4DFD5] bg-white py-16 sm:py-20">
          <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Voices of Inkiito Manoh
            </p>
            <h2 className="mt-3 max-w-2xl font-serif text-[clamp(1.65rem,2.6vw,2.25rem)] leading-tight font-bold text-[#0E233F]">
              Trusted by Families Across Kajiado and Beyond
            </h2>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 sm:p-7"
                >
                  <p className="text-sm leading-relaxed text-[#1E242B]">“{item.quote}”</p>
                  <footer className="mt-6 border-t border-[#E4DFD5] pt-4">
                    <p className="font-serif text-base font-bold text-[#0E233F]">
                      {item.author}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#7D1D25]">{item.role}</p>
                    <p className="mt-0.5 text-xs text-[#4E5968]">{item.context}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </ScrollReveal>
        </section>
      )}

      {featuredPartners.length > 0 && (
        <section
          id="our-partners"
          aria-labelledby="our-partners-heading"
          className="border-t border-[#E4DFD5] bg-[#FAF8F5] py-14 sm:py-16"
        >
          <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Institutional &amp; Bursary Alliances
                </p>
                <h2
                  id="our-partners-heading"
                  className="mt-2 font-serif text-[clamp(1.5rem,2.4vw,2.1rem)] leading-tight font-bold text-[#0E233F]"
                >
                  Our Partners
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#4E5968]">
                {schoolProfile.shortName} collaborates with government, education foundations, and
                community sponsors advancing learner access, scholarships, and Senior School
                facilities.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredPartners.map((partner) => {
                const hasLogo = Boolean(partner.logoUrl?.trim());
                const hasValidWebsite =
                  Boolean(partner.websiteUrl?.trim()) &&
                  /^https?:\/\//i.test(partner.websiteUrl!.trim());

                return (
                  <article
                    key={partner.id}
                    className="flex flex-col justify-between overflow-hidden rounded-lg border border-[#E4DFD5] bg-white"
                  >
                    <div>
                      <div className="flex h-24 items-center justify-center border-b border-[#E4DFD5] bg-[#FAF8F5] px-5 py-4">
                        {hasLogo ? (
                          <ImageWithFallback
                            src={partner.logoUrl!}
                            alt={partner.logoAlt?.trim() || `${partner.name} logo`}
                            fallbackTitle={partner.name}
                            loading="lazy"
                            className="max-h-14 w-auto max-w-full object-contain"
                          />
                        ) : (
                          <span className="font-serif text-xl font-bold tracking-wider text-[#0E233F]">
                            {getPartnerInitials(partner.name)}
                          </span>
                        )}
                      </div>
                      <div className="p-6">
                        <p className="text-xs font-medium text-[#7D1D25]">
                          {partner.partnershipRole}
                        </p>
                        <h3 className="mt-1.5 font-serif text-lg font-bold text-[#0E233F]">
                          {partner.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#4E5968]">
                          {partner.description}
                        </p>
                      </div>
                    </div>

                    {hasValidWebsite && (
                      <div className="mx-6 border-t border-[#E4DFD5] py-3.5">
                        <a
                          href={partner.websiteUrl!.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E233F] hover:text-[#7D1D25]"
                        >
                          <span>Visit Partner</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </ScrollReveal>
        </section>
      )}

      {featuredPortals.length > 0 && (
        <section
          aria-labelledby="external-portals-heading"
          className="border-t border-[#E4DFD5] bg-[#F2EFE9] py-14 sm:py-16"
        >
          <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#D6CFC2] pb-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Connected School Systems
                </p>
                <h2
                  id="external-portals-heading"
                  className="mt-2 font-serif text-[clamp(1.5rem,2.4vw,2.1rem)] leading-tight font-bold text-[#0E233F]"
                >
                  Student, Library &amp; E-Learning Portals
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#4E5968]">
                Direct access to external learning, library, and parent fee platforms managed by{' '}
                {schoolProfile.shortName} and Ministry services.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredPortals.map((portal) => (
                <a
                  key={portal.id}
                  href={portal.url.trim()}
                  target={portal.openInNewTab ? '_blank' : undefined}
                  rel={portal.openInNewTab ? 'noopener noreferrer' : undefined}
                  className="group flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-6 transition-colors hover:border-[#0E233F]"
                >
                  <div>
                    <p className="text-xs font-medium text-[#7D1D25]">{portal.category}</p>
                    <h3 className="mt-2 font-serif text-lg font-bold text-[#0E233F] group-hover:text-[#7D1D25]">
                      {portal.label}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4E5968]">
                      {portal.description}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E4DFD5] pt-3 text-xs">
                    <span className="truncate font-mono text-[#4E5968]">
                      {getSafeHostname(portal.url.trim())}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold whitespace-nowrap text-[#0E233F] group-hover:text-[#7D1D25]">
                      <span>Open</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </ScrollReveal>
        </section>
      )}

      <section className="bg-[#0E233F] py-16 text-white sm:py-20">
        <ScrollReveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#E5C17B] uppercase">
              {schoolProfile.intakeLabel}
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-bold text-white">
              Begin Your Learner’s Senior School Journey at {schoolProfile.name}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-200">
              Choose {schoolProfile.shortName} during Senior School selection or apply through
              Junior School KEMIS Grade 10 Selection Revision, and review our KES fee schedule and
              reporting checklist.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E5C17B]" aria-hidden="true" />
                {schoolProfile.location}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="h-3.5 w-3.5 text-[#E5C17B]" aria-hidden="true" />
                {schoolProfile.phone}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319]"
            >
              <span>Selection, Revision &amp; Fees</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Contact School Office
            </button>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
