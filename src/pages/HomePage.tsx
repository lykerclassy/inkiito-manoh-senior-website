import { ArrowRight, MapPin, Phone } from 'lucide-react';
import { SCHOOL_LOGO_PATH } from '../data/schoolData';
import type {
  AcademicPathway,
  AnnouncementKind,
  CampusShowcaseItem,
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
  academicPathways: AcademicPathway[];
  testimonials: TestimonialItem[];
  announcements: SchoolAnnouncement[];
  heroSlides: HeroSlide[];
  newsPosts: SchoolNewsPost[];
  campusShowcaseItems: CampusShowcaseItem[];
  events: SchoolEvent[];
  schoolPartners: SchoolPartner[];
  onNavigate: (
    route: PageRoute,
    options?: { announcementFilter?: 'All' | AnnouncementKind }
  ) => void;
  onOpenRsvp: (event: SchoolEvent) => void;
  onOpenAnnouncement: (announcement: SchoolAnnouncement) => void;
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

function PartnerLogoItem({ partner }: { partner: SchoolPartner }) {
  const hasLogo = Boolean(partner.logoUrl?.trim());
  const hasValidWebsite =
    Boolean(partner.websiteUrl?.trim()) && /^https?:\/\//i.test(partner.websiteUrl!.trim());

  const inner = hasLogo ? (
    <ImageWithFallback
      src={partner.logoUrl!}
      alt={partner.logoAlt?.trim() || `${partner.name} logo`}
      fallbackTitle={partner.name}
      loading="lazy"
      className="h-9 w-auto max-w-[140px] object-contain opacity-80 grayscale transition-all duration-200 group-hover:opacity-100 group-hover:grayscale-0 sm:h-10 sm:max-w-[155px]"
    />
  ) : (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#4E5968] transition-colors group-hover:text-[#0E233F]">
      <span className="font-serif text-base font-bold text-[#0E233F]">
        {getPartnerInitials(partner.name)}
      </span>
      <span className="max-w-[140px] truncate text-xs">{partner.name}</span>
    </span>
  );

  if (hasValidWebsite) {
    return (
      <a
        href={partner.websiteUrl!.trim()}
        target="_blank"
        rel="noopener noreferrer"
        title={`${partner.name} — ${partner.partnershipRole}`}
        aria-label={`Visit ${partner.name}`}
        className="group inline-flex h-12 shrink-0 items-center justify-center px-3 focus-visible:rounded-md"
      >
        {inner}
      </a>
    );
  }

  return (
    <div
      title={`${partner.name} — ${partner.partnershipRole}`}
      className="group inline-flex h-12 shrink-0 items-center justify-center px-3"
    >
      {inner}
    </div>
  );
}

export function HomePage({
  schoolProfile,
  academicPathways,
  testimonials,
  announcements,
  heroSlides,
  newsPosts,
  campusShowcaseItems,
  events,
  schoolPartners = [],
  onNavigate,
  onOpenRsvp,
  onOpenAnnouncement,
}: HomePageProps) {
  const featuredPartners = (schoolPartners ?? []).filter(
    (partner) => partner && partner.featuredOnHome !== false
  );
  const useMarquee = featuredPartners.length >= 5;

  const visibleMetrics = schoolProfile.metrics.filter(
    (m) => m.label?.trim() || m.value?.trim()
  );
  const primaryWelcomeParagraph = schoolProfile.welcomeParagraphs[0] ?? '';

  const institutionalFacts = [
    { label: 'School Motto', value: `“${schoolProfile.mottoDisplay}”` },
    { label: 'Category', value: schoolProfile.category },
    { label: 'Curriculum', value: schoolProfile.curriculum },
    { label: 'Location', value: schoolProfile.location },
  ];

  return (
    <div>
      {/* 1. Hero Studio Showcase + Slim Institutional Facts Strip */}
      <HeroSlider
        slides={heroSlides}
        events={events}
        schoolProfile={schoolProfile}
        onNavigate={onNavigate}
      />

      <section
        aria-label="Key institutional facts"
        className="border-b border-[#E4DFD5] bg-[#F2EFE9]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#D6CFC2] px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
          {institutionalFacts.map((item) => (
            <div
              key={item.label}
              className="min-w-0 py-3 sm:px-4 sm:py-3.5 first:sm:pl-0 last:lg:pr-0"
            >
              <p className="text-[11px] font-semibold tracking-wider text-[#7D1D25] uppercase">
                {item.label}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#0E233F] tabular-nums">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Official Noticeboard, Tenders & Upcoming Events */}
      <PublicBulletinHub
        schoolName={schoolProfile.name}
        schoolProfile={schoolProfile}
        announcements={announcements}
        events={events}
        onOpenAnnouncement={onOpenAnnouncement}
        onOpenRsvp={onOpenRsvp}
        onNavigate={onNavigate}
      />

      {/* 3. Concise Principal's Welcome & Balanced 4-Stat Strip */}
      <section className="bg-[#FAF8F5] py-12 sm:py-16">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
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
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-[#E4DFD5] px-5 py-3.5">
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
                      className="h-10 w-10 shrink-0 rounded-full border border-[#E4DFD5] bg-white object-contain p-0.5"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center rounded-lg border border-[#E4DFD5] bg-white p-8 text-center">
                  <ImageWithFallback
                    src={SCHOOL_LOGO_PATH}
                    alt={`${schoolProfile.name} Crest reading ${schoolProfile.mottoDisplay}`}
                    className="h-40 w-40 rounded-full border border-[#E4DFD5] bg-white object-contain p-2.5"
                  />
                  <p className="mt-5 font-serif text-lg font-bold text-[#0E233F]">
                    “{schoolProfile.mottoDisplay}”
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                From the Principal’s Desk
              </p>
              <h2 className="mt-2.5 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-[1.18] font-bold text-[#0E233F]">
                {schoolProfile.welcomeTitle}
              </h2>
              {primaryWelcomeParagraph && (
                <p className="mt-4 max-w-[62ch] text-base leading-[1.7] text-[#4E5968]">
                  {primaryWelcomeParagraph}
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <p className="text-sm font-semibold text-[#0E233F]">
                  {schoolProfile.welcomeAuthor}{' '}
                  <span className="font-normal text-[#4E5968]">· {schoolProfile.welcomeRole}</span>
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
                >
                  <span>Read Full Message &amp; Charter</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {visibleMetrics.length > 0 && (
                <div
                  className={`mt-7 grid grid-cols-2 gap-5 border-t border-[#E4DFD5] pt-6 ${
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
              )}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 4. Compact 3-Column CBE Senior School Pathways */}
      <section className="border-y border-[#E4DFD5] bg-[#F2EFE9] py-12 sm:py-16">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                CBE Senior School · 40 Lessons / Week
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-[1.18] font-bold text-[#0E233F]">
                Three Pathways Tailored to Every Learner
              </h2>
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

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {academicPathways.map((pathway) => (
              <article
                key={pathway.id}
                className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-[#E4DFD5] pb-3">
                    <span className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                      {pathway.index}
                    </span>
                    <span className="text-xs font-medium text-[#4E5968]">
                      {pathway.highlightMetric}
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold leading-snug text-[#0E233F]">
                    {pathway.shortTitle}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#4E5968]">
                    {pathway.description}
                  </p>
                </div>

                <div className="mt-5 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('academics')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#7D1D25] transition-colors hover:text-[#5F1319]"
                  >
                    <span>Explore Pathway</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 5. News Dispatches & Campus Highlights */}
      <SchoolNewsSection posts={newsPosts} onExploreMore={() => onNavigate('news')} />

      <CampusLifeGallery
        items={campusShowcaseItems}
        onExploreMore={() => onNavigate('campus-life')}
        ctaLabel="Explore Campus Life"
      />

      {/* 6. Community Voices (shown only when real testimonials exist) */}
      {testimonials.length > 0 && (
        <section className="border-t border-[#E4DFD5] bg-white py-12 sm:py-16">
          <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Voices of Inkiito Manoh
            </p>
            <h2 className="mt-2 max-w-2xl font-serif text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight font-bold text-[#0E233F]">
              Trusted by Families Across Kajiado and Beyond
            </h2>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {testimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6"
                >
                  <p className="text-sm leading-relaxed text-[#1E242B]">“{item.quote}”</p>
                  <footer className="mt-5 border-t border-[#E4DFD5] pt-3.5">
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

      {/* 7. Compact Partners Logo Strip (auto-scrolls right-to-left when 5+ logos exist) */}
      {featuredPartners.length > 0 && (
        <section
          id="our-partners"
          aria-labelledby="our-partners-heading"
          className="border-t border-[#E4DFD5] bg-white py-10 sm:py-12"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p
              id="our-partners-heading"
              className="text-center text-xs font-semibold tracking-wider text-[#5B6573] uppercase"
            >
              Our Partners &amp; Supporters
            </p>

            {useMarquee ? (
              <div className="partner-marquee-viewport relative mt-6 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-16"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-16"
                />
                <div className="partner-marquee-track items-center gap-8 sm:gap-12">
                  {[...featuredPartners, ...featuredPartners].map((partner, idx) => (
                    <PartnerLogoItem
                      key={`${partner.id}-${idx}`}
                      partner={partner}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-12">
                {featuredPartners.map((partner) => (
                  <PartnerLogoItem key={partner.id} partner={partner} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. Admissions CTA Banner */}
      <section className="bg-[#0E233F] py-12 text-white sm:py-14">
        <ScrollReveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#E5C17B] uppercase">
              {schoolProfile.intakeLabel}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.65rem,2.8vw,2.3rem)] leading-tight font-bold text-white">
              Begin Your Learner’s Senior School Journey at {schoolProfile.name}
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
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

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#7D1D25] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319]"
            >
              <span>Selection, Revision &amp; Fees</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Contact Office
            </button>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
