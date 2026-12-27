import { ArrowRight } from 'lucide-react';
import { CAMPUS_GALLERY_PHOTO } from '../data/schoolData';
import type {
  CoreValueItem,
  LeadershipMember,
  PageRoute,
  SchoolHistory,
  SchoolProfile,
} from '../types/school';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';
import { ScrollReveal } from '../components/ScrollReveal';

interface AboutPageProps {
  schoolProfile: SchoolProfile;
  history: SchoolHistory;
  coreValues: CoreValueItem[];
  leadershipTeam: LeadershipMember[];
  onNavigate: (route: PageRoute) => void;
}

function getLeaderInitials(name: string): string {
  const honorifics = new Set(['mr', 'mrs', 'ms', 'miss', 'dr', 'prof', 'rev', 'hon', 'eng']);
  const tokens = name
    .replace(/\./g, '')
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0 && !honorifics.has(token.toLowerCase()));
  if (tokens.length === 0) return 'IM';
  if (tokens.length === 1) return tokens[0].slice(0, 2).toUpperCase();
  return `${tokens[0][0]}${tokens[tokens.length - 1][0]}`.toUpperCase();
}

export function AboutPage({
  schoolProfile,
  history,
  coreValues,
  leadershipTeam,
  onNavigate,
}: AboutPageProps) {
  return (
    <div>
      <PageHeader
        kicker="About the School"
        title={schoolProfile.name}
        description={`A public senior school in ${schoolProfile.location} dedicated to CBE scholarship, disciplined boarding life, and holistic character formation.`}
        currentPageLabel="About Us"
        onNavigate={onNavigate}
      />

      {/* Section 01: History & Institutional Profile */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                History &amp; Heritage
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                Our Story in {history.subcounty}
              </h2>
              <div className="mt-5 max-w-[65ch] space-y-4 text-base leading-[1.75] text-[#4E5968]">
                {history.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-[#E4DFD5] pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Classification
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0E233F]">
                    {schoolProfile.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Curriculum
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0E233F]">
                    {schoolProfile.curriculum}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Postal Address
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0E233F]">
                    {schoolProfile.postalAddress}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              <figure className="overflow-hidden rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]">
                <ImageWithFallback
                  src={history.image?.trim() || CAMPUS_GALLERY_PHOTO}
                  alt={
                    history.imageAlt?.trim() ||
                    `${schoolProfile.name} academic and administration block`
                  }
                  fallbackTitle={schoolProfile.name}
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="border-t border-[#E4DFD5] px-5 py-3 text-xs text-[#4E5968]">
                  {history.imageCaption?.trim() ||
                    'Main academic courtyard and stone classroom complex'}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: Full Principal's Welcome Message */}
      {schoolProfile.welcomeParagraphs.length > 0 && (
        <section
          id="principals-message"
          className="border-t border-[#E4DFD5] bg-[#FAF8F5] py-14 sm:py-16"
        >
          <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
              {schoolProfile.principalPhoto && (
                <div className="lg:col-span-4">
                  <figure className="overflow-hidden rounded-lg border border-[#E4DFD5] bg-white">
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
                    <figcaption className="border-t border-[#E4DFD5] px-5 py-3.5">
                      <p className="font-serif text-base font-bold text-[#0E233F]">
                        {schoolProfile.welcomeAuthor}
                      </p>
                      <p className="text-xs font-medium text-[#4E5968]">
                        {schoolProfile.welcomeRole}
                      </p>
                    </figcaption>
                  </figure>
                </div>
              )}

              <div className={schoolProfile.principalPhoto ? 'lg:col-span-8' : 'lg:col-span-12'}>
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  From the Principal’s Desk
                </p>
                <h2 className="mt-2.5 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                  {schoolProfile.welcomeTitle}
                </h2>
                <div className="mt-5 max-w-[68ch] space-y-4 text-base leading-[1.75] text-[#4E5968]">
                  {schoolProfile.welcomeParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
                <p className="mt-5 text-sm font-semibold text-[#0E233F]">
                  {schoolProfile.welcomeAuthor}{' '}
                  <span className="font-normal text-[#4E5968]">· {schoolProfile.welcomeRole}</span>
                </p>
              </div>
            </div>
          </ScrollReveal>
        </section>
      )}

      {/* Section 03: Guiding Charter — Mission, Vision & Core Values */}
      <section className="border-t border-[#E4DFD5] bg-white py-14 sm:py-16">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Guiding Charter
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
              Mission, Vision &amp; Core Values
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <article className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-7 sm:p-8">
              <div>
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Our Mission
                </p>
                <p className="mt-3 font-serif text-xl leading-snug font-bold text-[#0E233F]">
                  {schoolProfile.mission}
                </p>
              </div>
              <div className="mt-6 h-0.5 w-12 bg-[#7D1D25]" aria-hidden="true" />
            </article>

            <article className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-7 sm:p-8">
              <div>
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Our Vision
                </p>
                <p className="mt-3 font-serif text-xl leading-snug font-bold text-[#0E233F]">
                  {schoolProfile.vision}
                </p>
              </div>
              <div className="mt-6 h-0.5 w-12 bg-[#0E233F]" aria-hidden="true" />
            </article>
          </div>

          {coreValues.length > 0 && (
            <div className="mt-10 border-t border-[#E4DFD5] pt-8">
              <h3 className="font-serif text-lg font-bold text-[#0E233F]">
                {coreValues.length} Core Values
              </h3>
              <ol className="mt-5 grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4 lg:grid-cols-7">
                {coreValues.map((value) => (
                  <li key={value.index} className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                      {value.index}
                    </span>
                    <span className="font-serif text-base font-bold text-[#0E233F]">
                      {value.name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* Section 03: Senior Leadership Team */}
      {leadershipTeam.length > 0 && (
        <section className="border-t border-[#E4DFD5] bg-[#F2EFE9] py-16 sm:py-20">
          <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Administration &amp; Governance
                </p>
                <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                  Senior Leadership Team
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-semibold text-[#7D1D25] hover:text-[#5F1319] sm:self-auto"
              >
                <span>Book an Admissions Visit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {leadershipTeam.map((leader) => (
                <article
                  key={leader.id}
                  className="flex flex-col gap-5 rounded-lg border border-[#E4DFD5] bg-white p-6 sm:flex-row sm:items-start sm:p-7"
                >
                  {leader.photo ? (
                    <div className="aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-md border border-[#E4DFD5] bg-[#FAF8F5] sm:w-32">
                      <ImageWithFallback
                        src={leader.photo}
                        alt={leader.photoAlt?.trim() || `${leader.name} — ${leader.role}`}
                        fallbackTitle={leader.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex aspect-[4/5] w-24 shrink-0 flex-col items-center justify-center rounded-md border border-[#E4DFD5] bg-[#0E233F] text-center sm:w-28"
                    >
                      <span className="font-serif text-2xl font-bold tracking-tight text-white">
                        {getLeaderInitials(leader.name)}
                      </span>
                      <span className="mt-1.5 h-0.5 w-7 bg-[#E5C17B]" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#7D1D25] uppercase">
                      {leader.role} · {leader.department}
                    </p>
                    <h3 className="mt-2 font-serif text-xl font-bold text-[#0E233F]">
                      {leader.name}
                    </h3>
                    {leader.credentials && (
                      <p className="mt-1 text-xs font-medium text-[#4E5968]">
                        {leader.credentials}
                      </p>
                    )}
                    <p className="mt-3 text-sm leading-relaxed text-[#4E5968]">{leader.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          </ScrollReveal>
        </section>
      )}
    </div>
  );
}
