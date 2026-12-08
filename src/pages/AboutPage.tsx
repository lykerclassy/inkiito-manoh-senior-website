import { ArrowRight } from 'lucide-react';
import {
  CAMPUS_GALLERY_PHOTO,
  CORE_VALUES,
  CREST_ELEMENTS,
  LEADERSHIP_TEAM,
  SCHOOL_HISTORY,
  SCHOOL_INFO,
  SCHOOL_LOGO_PATH,
} from '../data/schoolData';
import type { PageRoute } from '../types/school';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';
import { ScrollReveal } from '../components/ScrollReveal';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      <PageHeader
        kicker="Our Heritage & Identity"
        title="A C3 Subcounty Mixed Boarding School Serving Kajiado West"
        description="Founded to serve aspiring boys and girls across Kenya, Inkiito Manoh Senior School unites academic discipline, character molding, and modern mixed boarding life in Kajiado West."
        currentPageLabel="About Us"
        onNavigate={onNavigate}
      />

      {/* Section 01: Heritage & Purpose */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-stretch gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                01. Our History &amp; School Profile
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
                A Modern Era of Mixed Boarding Education in Kajiado West
              </h2>
              <div className="mt-5 max-w-[65ch] space-y-4 text-base leading-[1.75] text-slate-600">
                {SCHOOL_HISTORY.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              <dl className="mt-7 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                    School Type
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0B1F3A]">
                    {SCHOOL_HISTORY.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                    Historic Milestone
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                    {SCHOOL_HISTORY.milestoneDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                    Location
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0B1F3A]">
                    {SCHOOL_HISTORY.subcounty}, Kajiado County
                  </dd>
                </div>
              </dl>

              <div className="mt-6 border-l-2 border-[#7A1C24] bg-[#F8FAFC] px-5 py-4">
                <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  School Motto
                </p>
                <p className="mt-1 font-serif text-xl font-bold text-[#0B1F3A]">
                  “{SCHOOL_INFO.mottoDisplay}”
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                <ImageWithFallback
                  src={CAMPUS_GALLERY_PHOTO}
                  alt="Inkiito Manoh Senior School campus buildings with stone walls and maroon roofs"
                  fallbackTitle="Inkiito Manoh Campus"
                  className="h-full min-h-[340px] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 02: Mission, Vision & Core Values */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              02. Guiding Ethos &amp; Pillars
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
              Our Mission, Vision, Motto &amp; Core Values
            </h2>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-7">
              <div>
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Our Mission
                </p>
                <p className="mt-3 font-serif text-xl leading-snug font-bold text-[#0B1F3A]">
                  {SCHOOL_INFO.mission}
                </p>
              </div>
              <div className="mt-6 h-0.5 w-12 bg-[#7A1C24]" aria-hidden="true" />
            </article>

            <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-7">
              <div>
                <p className="font-mono text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Our Vision
                </p>
                <p className="mt-3 font-serif text-xl leading-snug font-bold text-[#0B1F3A]">
                  {SCHOOL_INFO.vision}
                </p>
              </div>
              <div className="mt-6 h-0.5 w-12 bg-[#0B1F3A]" aria-hidden="true" />
            </article>

            <article className="flex flex-col justify-between rounded-lg border border-[#0B1F3A] bg-[#0B1F3A] p-7 text-white">
              <div>
                <p className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  School Motto
                </p>
                <p className="mt-3 font-serif text-2xl leading-snug font-bold text-white">
                  “{SCHOOL_INFO.mottoDisplay}”
                </p>
              </div>
              <div className="mt-6 h-0.5 w-12 bg-[#7A1C24]" aria-hidden="true" />
            </article>
          </div>

          {/* Core Values Architectural Grid */}
          <div className="mt-10 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Seven Institutional Pillars
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-[#0B1F3A]">
                  Our Core Values
                </h3>
              </div>
              <p className="text-xs font-medium text-slate-500">
                Upholding character and academic culture across every classroom &amp; house
              </p>
            </div>

            <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_VALUES.map((value) => (
                <li
                  key={value.index}
                  className="flex items-center gap-4 rounded-md border border-slate-200 bg-[#F8FAFC] px-5 py-4"
                >
                  <span className="font-mono text-sm font-semibold text-[#7A1C24] tabular-nums">
                    {value.index}
                  </span>
                  <span className="font-serif text-lg font-bold text-[#0B1F3A]">
                    {value.name}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </ScrollReveal>
      </section>

      {/* Section 03: Crest Symbolism */}
      <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-8 text-center">
                <ImageWithFallback
                  src={SCHOOL_LOGO_PATH}
                  alt="Official crest of Inkiito Manoh Senior School"
                  className="mx-auto h-52 w-52 object-contain"
                />
                <p className="mt-5 font-serif text-lg font-bold text-[#0B1F3A]">
                  “{SCHOOL_INFO.mottoDisplay}”
                </p>
                <p className="mt-1 text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  School Motto
                </p>
              </div>
            </div>

            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                03. Anatomy of Our Crest
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
                Every Emblem Tells Our Story
              </h2>
              <div className="mt-8 divide-y divide-slate-200 border-t border-b border-slate-200 bg-[#F8FAFC]">
                {CREST_ELEMENTS.map((item) => (
                  <div key={item.symbol} className="grid gap-2 px-6 py-5 sm:grid-cols-12 sm:gap-6">
                    <dt className="font-serif text-base font-bold text-[#0B1F3A] sm:col-span-5">
                      {item.symbol}
                    </dt>
                    <dd className="text-sm leading-relaxed text-slate-600 sm:col-span-7">
                      {item.meaning}
                    </dd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Section 04: School Leadership */}
      <section className="bg-[#F8FAFC] py-16 sm:py-20">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                04. Administration &amp; Governance
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
                Senior Leadership Team
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admissions')}
              className="inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-semibold text-[#7A1C24] hover:text-[#5E131A] sm:self-auto"
            >
              <span>Schedule a Meeting with Admissions</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {LEADERSHIP_TEAM.map((leader) => (
              <article
                key={leader.name}
                className="rounded-lg border border-slate-200 bg-white p-6 sm:p-7"
              >
                <p className="text-xs font-semibold text-[#7A1C24] uppercase">
                  {leader.role} · {leader.department}
                </p>
                <h3 className="mt-2 font-serif text-xl font-bold text-[#0B1F3A]">
                  {leader.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">{leader.credentials}</p>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">{leader.bio}</p>
              </article>
            ))}
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}

