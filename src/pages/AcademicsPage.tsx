import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ACADEMIC_PATHWAYS, DAILY_TIMETABLE } from '../data/schoolData';
import type { AcademicPathway, PageRoute } from '../types/school';
import { PageHeader } from '../components/PageHeader';

interface AcademicsPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function AcademicsPage({ onNavigate }: AcademicsPageProps) {
  const [selectedId, setSelectedId] = useState<AcademicPathway['id']>('stem');
  const activePathway =
    ACADEMIC_PATHWAYS.find((p) => p.id === selectedId) ?? ACADEMIC_PATHWAYS[0];

  return (
    <div>
      <PageHeader
        kicker="CBE Senior School Curriculum"
        title="Academic Pathways Designed for University & Career Readiness"
        description="Inkiito Manoh Senior School delivers Kenya’s three Competency-Based Education pathways with dedicated laboratories, studio spaces, and structured mentorship."
        currentPageLabel="Academics"
        onNavigate={onNavigate}
      />

      {/* Interactive Pathway Explorer */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              01. Senior School Pathways (Grades 10–12)
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
              Explore Subjects, Tracks &amp; Career Trajectories
            </h2>
          </div>

          {/* Pathway Selector Tabs */}
          <div
            role="tablist"
            aria-label="CBE Senior School Pathways"
            className="mt-8 grid gap-3 sm:grid-cols-3"
          >
            {ACADEMIC_PATHWAYS.map((pathway) => {
              const isSelected = pathway.id === selectedId;
              return (
                <button
                  key={pathway.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(pathway.id)}
                  className={`flex min-h-[64px] flex-col justify-center rounded-lg border px-5 py-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                      : 'border-slate-200 bg-[#F8FAFC] text-[#0B1F3A] hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isSelected ? 'text-slate-300' : 'text-[#7A1C24]'
                    }`}
                  >
                    {pathway.index}
                  </span>
                  <span className="mt-1 font-serif text-lg font-bold">
                    {pathway.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Pathway Detail Panel */}
          <div className="mt-6 rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                  Pathway {activePathway.index} · {activePathway.highlightMetric}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-bold text-[#0B1F3A] sm:text-3xl">
                  {activePathway.name}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  {activePathway.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('admissions')}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A] lg:self-auto"
              >
                <span>Inquire for Placement</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid gap-8 md:grid-cols-3">
              <div>
                <h4 className="text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                  Specialized Tracks
                </h4>
                <ul className="mt-3 space-y-2.5 border-t border-slate-200 pt-3 text-sm text-slate-700">
                  {activePathway.tracks.map((track) => (
                    <li key={track}>{track}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                  Core &amp; Elective Subjects
                </h4>
                <ul className="mt-3 space-y-2.5 border-t border-slate-200 pt-3 text-sm text-slate-700">
                  {activePathway.coreSubjects.map((subject) => (
                    <li key={subject}>{subject}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold tracking-wider text-[#0B1F3A] uppercase">
                  University &amp; Career Pathways
                </h4>
                <ul className="mt-3 space-y-2.5 border-t border-slate-200 pt-3 text-sm text-slate-700">
                  {activePathway.careerDirections.map((career) => (
                    <li key={career}>{career}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Timetable Schedule */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              02. Structured Daily Rhythm
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
              Daily Academic &amp; Co-Curricular Schedule
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every school day balances focused instruction, laboratory investigation, athletics,
              and supervised evening preparation.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#0B1F3A] text-white">
                    <th scope="col" className="px-6 py-3.5 font-semibold whitespace-nowrap">
                      Time (EAT)
                    </th>
                    <th scope="col" className="px-6 py-3.5 font-semibold whitespace-nowrap">
                      Session
                    </th>
                    <th scope="col" className="px-6 py-3.5 font-semibold">
                      Focus &amp; Supervision
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {DAILY_TIMETABLE.map((slot) => (
                    <tr key={slot.time} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono text-xs font-semibold whitespace-nowrap text-[#7A1C24] tabular-nums">
                        {slot.time}
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#0B1F3A]">
                        {slot.activity}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{slot.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
