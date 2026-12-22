import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  GraduationCap,
  MapPin,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  AcademicDepartment,
  AcademicPathway,
  AcademicsPageSettings,
  AcademicsSubpage,
  PageRoute,
  SubjectTeacher,
  TermDateItem,
  TimetableSlot,
} from '../types/school';
import {
  SENIOR_SCHOOL_TIMETABLE_SUMMARY,
  SENIOR_SCHOOL_WEEKLY_CURRICULUM,
} from '../data/schoolData';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PageHeader } from '../components/PageHeader';

interface AcademicsPageProps {
  pathways: AcademicPathway[];
  departments: AcademicDepartment[];
  subjectTeachers: SubjectTeacher[];
  academicsSettings: AcademicsPageSettings;
  intakeLabel: string;
  dailyTimetable: TimetableSlot[];
  termDates: TermDateItem[];
  activeSubpage?: AcademicsSubpage;
  onSelectSubpage?: (subpage: AcademicsSubpage) => void;
  onNavigate: (route: PageRoute) => void;
}

function getTeacherInitials(fullName: string): string {
  const titles = new Set(['mr.', 'mrs.', 'ms.', 'dr.', 'prof.', 'sr.', 'br.', 'rev.']);
  const tokens = fullName
    .trim()
    .split(/\s+/)
    .filter((token) => !titles.has(token.toLowerCase()));
  const source = tokens.length > 0 ? tokens : fullName.trim().split(/\s+/);
  if (source.length === 0) return 'IM';
  if (source.length === 1) return source[0].slice(0, 2).toUpperCase();
  return `${source[0][0]}${source[source.length - 1][0]}`.toUpperCase();
}

function sortDepartmentTeachers(a: SubjectTeacher, b: SubjectTeacher): number {
  const hodDelta = (a.isHod ? 0 : 1) - (b.isHod ? 0 : 1);
  if (hodDelta !== 0) return hodDelta;
  const orderA = typeof a.displayOrder === 'number' ? a.displayOrder : 999;
  const orderB = typeof b.displayOrder === 'number' ? b.displayOrder : 999;
  if (orderA !== orderB) return orderA - orderB;
  return a.name.localeCompare(b.name);
}

export function AcademicsPage({
  pathways,
  departments,
  subjectTeachers,
  academicsSettings,
  intakeLabel,
  dailyTimetable,
  termDates,
  activeSubpage = 'pathways',
  onSelectSubpage,
  onNavigate,
}: AcademicsPageProps) {
  const [subpage, setSubpage] = useState<AcademicsSubpage>(activeSubpage);
  const [selectedPathwayId, setSelectedPathwayId] = useState<AcademicPathway['id']>(
    pathways[0]?.id ?? 'stem'
  );
  const [selectedPathwayFilter, setSelectedPathwayFilter] = useState<
    'All' | AcademicPathway['id']
  >('All');
  const [selectedDeptId, setSelectedDeptId] = useState<string>('All');
  const [teacherSearch, setTeacherSearch] = useState('');
  const [combinationPathwayFilter, setCombinationPathwayFilter] = useState<
    'All' | AcademicPathway['id']
  >('All');

  useEffect(() => {
    setSubpage(activeSubpage);
  }, [activeSubpage]);

  useEffect(() => {
    if (pathways.length > 0 && !pathways.some((p) => p.id === selectedPathwayId)) {
      setSelectedPathwayId(pathways[0].id);
    }
  }, [pathways, selectedPathwayId]);

  useEffect(() => {
    if (
      selectedDeptId !== 'All' &&
      !departments.some(
        (d) =>
          d.id === selectedDeptId &&
          (selectedPathwayFilter === 'All' || d.pathwayId === selectedPathwayFilter)
      )
    ) {
      setSelectedDeptId('All');
    }
  }, [departments, selectedDeptId, selectedPathwayFilter]);

  const switchSubpage = (next: AcademicsSubpage) => {
    setSubpage(next);
    if (onSelectSubpage) {
      onSelectSubpage(next);
    }
  };

  const activeMeta =
    subpage === 'departments'
      ? academicsSettings.departmentsHeader
      : subpage === 'calendar'
      ? academicsSettings.calendarHeader
      : academicsSettings.pathwaysHeader;

  const activePathway = pathways.find((p) => p.id === selectedPathwayId) ?? pathways[0];
  const visibleTeachers = subjectTeachers.filter((t) => t.isVisible !== false);
  const normalizedQuery = teacherSearch.trim().toLowerCase();

  const pathwayFilteredDepartments = departments.filter((dept) =>
    selectedPathwayFilter === 'All' ? true : dept.pathwayId === selectedPathwayFilter
  );

  const visibleDepartments = pathwayFilteredDepartments
    .filter((dept) => (selectedDeptId === 'All' ? true : dept.id === selectedDeptId))
    .map((dept) => {
      const deptTeachers = visibleTeachers
        .filter((t) => t.departmentId === dept.id)
        .sort(sortDepartmentTeachers);
      const hodTeacher = deptTeachers.find((t) => t.isHod);

      if (!normalizedQuery) {
        return {
          dept,
          teachers: deptTeachers,
          resolvedHodName: hodTeacher?.name ?? dept.hodName,
          deptMatchedDirectly: false,
        };
      }

      const deptMatches =
        dept.name.toLowerCase().includes(normalizedQuery) ||
        dept.hodName.toLowerCase().includes(normalizedQuery) ||
        dept.pathwayLabel.toLowerCase().includes(normalizedQuery) ||
        dept.subjects.some((s) => s.toLowerCase().includes(normalizedQuery));

      const matchingTeachers = deptTeachers.filter((t) => {
        const haystack = [
          t.name,
          t.role,
          t.qualifications,
          t.responsibility ?? '',
          ...t.subjects,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      });

      return {
        dept,
        teachers:
          matchingTeachers.length > 0 ? matchingTeachers : deptMatches ? deptTeachers : [],
        resolvedHodName: hodTeacher?.name ?? dept.hodName,
        deptMatchedDirectly: deptMatches,
      };
    })
    .filter(
      (entry) =>
        !normalizedQuery || entry.teachers.length > 0 || entry.deptMatchedDirectly
    );

  const activePathwayTeacherCount = activePathway
    ? visibleTeachers.filter((t) =>
        departments.some((d) => d.id === t.departmentId && d.pathwayId === activePathway.id)
      ).length
    : 0;

  const handleJumpToPathwayFaculty = (pathwayId: AcademicPathway['id']) => {
    setSelectedPathwayFilter(pathwayId);
    setSelectedDeptId('All');
    setTeacherSearch('');
    switchSubpage('departments');
  };

  return (
    <div>
      <PageHeader
        kicker={activeMeta.kicker}
        title={activeMeta.title}
        description={activeMeta.description}
        currentPageLabel={activeMeta.breadcrumbLabel}
        onNavigate={onNavigate}
      />

      {/* Subpage Navigation Strip */}
      <nav
        aria-label="Academics sections"
        className="border-b border-[#E4DFD5] bg-[#FAF8F5]"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {(
              [
                {
                  id: 'pathways' as const,
                  label: 'CBE Pathways & Curriculum',
                  icon: BookOpen,
                },
                {
                  id: 'departments' as const,
                  label: `Departments & Subject Teachers (${visibleTeachers.length})`,
                  icon: Users,
                },
                {
                  id: 'calendar' as const,
                  label: 'Term Dates & Timetable',
                  icon: Calendar,
                },
              ]
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = subpage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchSubpage(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
                    isActive
                      ? 'border-[#0E233F] bg-[#0E233F] text-white'
                      : 'border-[#D6CFC2] bg-white text-[#0E233F] hover:border-[#0E233F] hover:bg-[#F2EFE9]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#E5C17B]' : 'text-[#7D1D25]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('admissions')}
            className="hidden items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-[#7D1D25] hover:underline lg:inline-flex"
          >
            <span>{intakeLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </nav>

      {/* SUBPAGE 1: CBE PATHWAYS & CURRICULUM */}
      {subpage === 'pathways' && (
        <section className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Senior School Pathways (Grades 10–12)
                </p>
                <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                  Explore Subjects, Tracks &amp; Career Trajectories
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPathwayFilter('All');
                  setSelectedDeptId('All');
                  switchSubpage('departments');
                }}
                className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#F2EFE9] lg:self-auto"
              >
                <Users className="h-4 w-4 text-[#7D1D25]" aria-hidden="true" />
                <span>Meet Subject Teachers by Department</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {pathways.length === 0 ? (
              <p className="mt-8 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 text-sm text-[#4E5968]">
                No academic pathways are currently published.
              </p>
            ) : (
              <>
                <div
                  role="tablist"
                  aria-label="CBE Senior School Pathways"
                  className="mt-8 grid gap-3 sm:grid-cols-3"
                >
                  {pathways.map((pathway) => {
                    const isSelected = pathway.id === activePathway?.id;
                    return (
                      <button
                        key={pathway.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedPathwayId(pathway.id)}
                        className={`flex min-h-[64px] flex-col justify-center rounded-lg border px-5 py-4 text-left transition-colors ${
                          isSelected
                            ? 'border-[#0E233F] bg-[#0E233F] text-white'
                            : 'border-[#E4DFD5] bg-[#FAF8F5] text-[#0E233F] hover:border-[#D6CFC2]'
                        }`}
                      >
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            isSelected ? 'text-[#E5C17B]' : 'text-[#7D1D25]'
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

                {activePathway && (
                  <div className="mt-6 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 sm:p-10">
                    <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-6 lg:flex-row lg:items-end">
                      <div className="max-w-2xl">
                        <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                          Pathway {activePathway.index} · {activePathway.highlightMetric}
                        </p>
                        <h3 className="mt-2 font-serif text-2xl font-bold text-[#0E233F] sm:text-3xl">
                          {activePathway.name}
                        </h3>
                        <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-[#4E5968]">
                          {activePathway.description}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2.5 self-start lg:self-auto">
                        {activePathwayTeacherCount > 0 && (
                          <button
                            type="button"
                            onClick={() => handleJumpToPathwayFaculty(activePathway.id)}
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-md border border-[#0E233F] bg-white px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                          >
                            <Users className="h-4 w-4 text-[#7D1D25]" aria-hidden="true" />
                            <span>
                              Meet {activePathway.shortTitle} Teachers (
                              {activePathwayTeacherCount})
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onNavigate('admissions')}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5F1319]"
                        >
                          <span>Inquire for Placement</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-8 grid gap-8 md:grid-cols-3">
                      <div>
                        <h4 className="text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                          Specialized Tracks
                        </h4>
                        <ul className="mt-3 space-y-2.5 border-t border-[#E4DFD5] pt-3 text-sm text-[#1E242B]">
                          {activePathway.tracks.map((track) => (
                            <li key={track}>{track}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                          Pathway Subject Areas
                        </h4>
                        <ul className="mt-3 space-y-2.5 border-t border-[#E4DFD5] pt-3 text-sm text-[#1E242B]">
                          {activePathway.coreSubjects.map((subject) => (
                            <li key={subject}>{subject}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                          University &amp; Career Pathways
                        </h4>
                        <ul className="mt-3 space-y-2.5 border-t border-[#E4DFD5] pt-3 text-sm text-[#1E242B]">
                          {activePathway.careerDirections.map((career) => (
                            <li key={career}>{career}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {activePathway.combinations && activePathway.combinations.length > 0 && (
                      <div className="mt-8 border-t border-[#E4DFD5] pt-6">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                            Official Subject Combinations Offered in {activePathway.shortTitle}
                          </h4>
                          <span className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                            {activePathway.combinations.length}{' '}
                            {activePathway.combinations.length === 1
                              ? 'Combination'
                              : 'Combinations'}
                          </span>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {activePathway.combinations.map((combo) => (
                            <div
                              key={combo.code}
                              className="min-w-0 rounded-md border border-[#E4DFD5] bg-white p-4"
                            >
                              <div className="flex items-baseline justify-between gap-2 border-b border-[#E4DFD5] pb-2">
                                <span className="font-mono text-sm font-bold text-[#7D1D25] tabular-nums">
                                  {combo.code}
                                </span>
                                <span className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                                  {combo.track}
                                </span>
                              </div>
                              <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#0E233F]">
                                {combo.subjects.join(' · ')}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Complete Subject Combinations Ledger (All 11 MoE Codes) */}
            {(() => {
              const allCombinations = pathways.flatMap((pw) =>
                (pw.combinations ?? []).map((combo) => ({
                  pathwayId: pw.id,
                  pathwayName: pw.shortTitle,
                  ...combo,
                }))
              );
              if (allCombinations.length === 0) return null;
              const filteredCombinations = allCombinations.filter((item) =>
                combinationPathwayFilter === 'All'
                  ? true
                  : item.pathwayId === combinationPathwayFilter
              );
              return (
                <div className="mt-14 border-t border-[#E4DFD5] pt-12 sm:mt-16 sm:pt-14">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                    <div className="max-w-3xl">
                      <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                        Ministry of Education Senior School Profile · Cluster C3 Mixed Boarding
                      </p>
                      <h3 className="mt-2 font-serif text-[clamp(1.5rem,2.4vw,2.1rem)] leading-tight font-bold text-[#0E233F]">
                        Official Subject Combinations Directory ({allCombinations.length}{' '}
                        Combinations Offered)
                      </h3>
                      <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-[#4E5968] sm:text-base">
                        Complete list of approved three-subject pathway combinations offered at
                        Inkiito Manoh across STEM, Social Sciences, and Arts &amp; Sports Science.
                      </p>
                    </div>

                    <div
                      role="group"
                      aria-label="Filter subject combinations by pathway"
                      className="flex flex-wrap gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => setCombinationPathwayFilter('All')}
                        className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                          combinationPathwayFilter === 'All'
                            ? 'border-[#0E233F] bg-[#0E233F] text-white'
                            : 'border-[#D6CFC2] bg-[#FAF8F5] text-[#0E233F] hover:border-[#0E233F]'
                        }`}
                      >
                        All ({allCombinations.length})
                      </button>
                      {pathways.map((pw) => {
                        const count = pw.combinations?.length ?? 0;
                        if (count === 0) return null;
                        const active = combinationPathwayFilter === pw.id;
                        return (
                          <button
                            key={pw.id}
                            type="button"
                            onClick={() => setCombinationPathwayFilter(pw.id)}
                            className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                              active
                                ? 'border-[#7D1D25] bg-[#7D1D25] text-white'
                                : 'border-[#D6CFC2] bg-[#FAF8F5] text-[#0E233F] hover:border-[#0E233F]'
                            }`}
                          >
                            {pw.shortTitle} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile Compact Cards */}
                  <div className="mt-6 grid gap-3 sm:hidden">
                    {filteredCombinations.map((combo) => (
                      <div
                        key={combo.code}
                        className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-4"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-[#7D1D25] tabular-nums">
                            {combo.code}
                          </span>
                          <span className="text-[11px] font-semibold tracking-wider text-[#0E233F] uppercase">
                            {combo.pathwayName}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#4E5968]">{combo.track}</p>
                        <p className="mt-2 border-t border-[#E4DFD5] pt-2 text-sm font-medium text-[#0E233F]">
                          {combo.subjects.join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Archival Ledger Table */}
                  <div className="mt-6 hidden overflow-hidden rounded-lg border border-[#E4DFD5] bg-white sm:block">
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#E4DFD5] bg-[#0E233F] text-white">
                            <th scope="col" className="px-5 py-3.5 font-semibold whitespace-nowrap">
                              Code
                            </th>
                            <th scope="col" className="px-5 py-3.5 font-semibold whitespace-nowrap">
                              Pathway
                            </th>
                            <th scope="col" className="px-5 py-3.5 font-semibold whitespace-nowrap">
                              Track
                            </th>
                            <th scope="col" className="px-5 py-3.5 font-semibold">
                              Subject Combination (3 Electives)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4DFD5]">
                          {filteredCombinations.map((combo) => (
                            <tr key={combo.code} className="hover:bg-[#FAF8F5]">
                              <td className="px-5 py-3.5 font-mono text-xs font-bold whitespace-nowrap text-[#7D1D25] tabular-nums">
                                {combo.code}
                              </td>
                              <td className="px-5 py-3.5 font-semibold whitespace-nowrap text-[#0E233F]">
                                {combo.pathwayName}
                              </td>
                              <td className="px-5 py-3.5 text-xs font-medium uppercase tracking-wide text-[#4E5968]">
                                {combo.track}
                              </td>
                              <td className="px-5 py-3.5 text-[#1E242B]">
                                {combo.subjects.join(', ')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Senior School 40-Lesson Weekly Allocation */}
            <div className="mt-14 border-t border-[#E4DFD5] pt-12 sm:mt-16 sm:pt-14">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Kenya Senior School Curriculum Structure (Grades 10–12)
                  </p>
                  <h3 className="mt-2 font-serif text-[clamp(1.5rem,2.4vw,2.1rem)] leading-tight font-bold text-[#0E233F]">
                    Weekly Lesson Allocation ({SENIOR_SCHOOL_TIMETABLE_SUMMARY.lessonsPerWeek}{' '}
                    Lessons Total)
                  </h3>
                  <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-[#4E5968] sm:text-base">
                    Every learner follows Kenya’s Senior School timetabling guideline of{' '}
                    <span className="font-semibold text-[#0E233F]">
                      {SENIOR_SCHOOL_TIMETABLE_SUMMARY.lessonsPerWeek} lessons per week
                    </span>{' '}
                    ({SENIOR_SCHOOL_TIMETABLE_SUMMARY.lessonsPerDay} lessons per day at{' '}
                    {SENIOR_SCHOOL_TIMETABLE_SUMMARY.lessonDurationMinutes} minutes each), with
                    reporting at 8:00 AM and academic instruction from{' '}
                    {SENIOR_SCHOOL_TIMETABLE_SUMMARY.instructionWindow} (or up to 3:30 PM per MoE
                    directives).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => switchSubpage('calendar')}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#F2EFE9] lg:self-auto"
                >
                  <Calendar className="h-4 w-4 text-[#7D1D25]" aria-hidden="true" />
                  <span>View Daily Routine &amp; Health Breaks</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <dl className="mt-6 grid grid-cols-2 divide-y divide-[#E4DFD5] rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    Weekly Load
                  </dt>
                  <dd className="mt-1 font-mono text-base font-bold text-[#0E233F] tabular-nums">
                    40 Lessons / Week
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    Daily Cadence
                  </dt>
                  <dd className="mt-1 font-mono text-base font-bold text-[#0E233F] tabular-nums">
                    8 Lessons × 40 Min
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    Reporting &amp; Assembly
                  </dt>
                  <dd className="mt-1 font-mono text-base font-bold text-[#0E233F] tabular-nums">
                    8:00 AM – 8:20 AM
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    Academic Hours
                  </dt>
                  <dd className="mt-1 font-mono text-base font-bold text-[#7D1D25] tabular-nums">
                    8:20 AM – 3:20 PM*
                  </dd>
                </div>
              </dl>

              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                {SENIOR_SCHOOL_WEEKLY_CURRICULUM.map((group) => (
                  <article
                    key={group.id}
                    className="flex min-w-0 flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3 border-b border-[#E4DFD5] pb-3.5">
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                            {group.index}
                          </span>
                          <h4 className="mt-1 font-serif text-xl font-bold text-[#0E233F]">
                            {group.title}
                          </h4>
                        </div>
                        <span className="font-mono text-sm font-bold whitespace-nowrap text-[#7D1D25] tabular-nums">
                          {group.totalLessons} Lessons
                        </span>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-[#4E5968]">
                        {group.summary}
                      </p>

                      <dl className="mt-4 divide-y divide-[#E4DFD5] border-t border-[#E4DFD5]">
                        {group.items.map((row) => (
                          <div key={row.subject} className="py-3">
                            <div className="flex items-baseline justify-between gap-3">
                              <dt className="min-w-0 text-sm font-semibold text-[#0E233F]">
                                {row.subject}
                              </dt>
                              <dd className="shrink-0 font-mono text-xs font-bold whitespace-nowrap text-[#7D1D25] tabular-nums">
                                {row.lessonsPerWeek}{' '}
                                {row.lessonsPerWeek === 1 ? 'lesson' : 'lessons'}
                              </dd>
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#4E5968]">
                              {row.notes}
                            </p>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </article>
                ))}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#4E5968]">
                *Academic instruction runs 8:20 AM – 3:20 PM (or up to 3:30 PM per Ministry
                directives), with health breaks after every two lessons (10-minute first break,
                30-minute second break, and a 1-hour lunch break), followed by non-formal and
                co-curricular programmes after 3:20 PM.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* SUBPAGE 2: ACADEMIC DEPARTMENTS & SUBJECT TEACHERS */}
      {subpage === 'departments' && (
        <section className="bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="space-y-4 border-b border-[#E4DFD5] pb-6">
              {/* Row 1: CBE Pathway Filter + Live Search */}
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div
                  role="group"
                  aria-label="Filter academic departments by CBE pathway"
                  className="flex flex-wrap gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPathwayFilter('All')}
                    className={`min-h-[40px] rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedPathwayFilter === 'All'
                        ? 'border-[#7D1D25] bg-[#7D1D25] text-white'
                        : 'border-[#D6CFC2] bg-[#FAF8F5] text-[#0E233F] hover:border-[#0E233F]'
                    }`}
                  >
                    All Pathways ({departments.length})
                  </button>
                  {pathways.map((pw) => {
                    const count = departments.filter((d) => d.pathwayId === pw.id).length;
                    const active = selectedPathwayFilter === pw.id;
                    return (
                      <button
                        key={pw.id}
                        type="button"
                        onClick={() => setSelectedPathwayFilter(pw.id)}
                        className={`min-h-[40px] rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                          active
                            ? 'border-[#7D1D25] bg-[#7D1D25] text-white'
                            : 'border-[#D6CFC2] bg-[#FAF8F5] text-[#0E233F] hover:border-[#0E233F]'
                        }`}
                      >
                        {pw.shortTitle} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-80">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    placeholder="Search teacher, subject, or club..."
                    aria-label="Search subject teachers or subjects"
                    className="min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] pr-9 pl-9 text-xs text-[#0E233F] placeholder:text-[#64748B] focus:border-[#0E233F] focus:bg-white focus:outline-none"
                  />
                  {teacherSearch.trim() && (
                    <button
                      type="button"
                      onClick={() => setTeacherSearch('')}
                      aria-label="Clear search query"
                      className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[#64748B] hover:text-[#0E233F]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Row 2: Department Filter */}
              <div
                role="group"
                aria-label="Filter academic faculty by department"
                className="flex flex-wrap gap-1.5 self-start rounded-lg bg-[#F2EFE9] p-1"
              >
                <button
                  type="button"
                  onClick={() => setSelectedDeptId('All')}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedDeptId === 'All'
                      ? 'bg-[#0E233F] text-white'
                      : 'text-[#4E5968] hover:text-[#0E233F]'
                  }`}
                >
                  All Departments ({pathwayFilteredDepartments.length})
                </button>
                {pathwayFilteredDepartments.map((dept) => {
                  const active = selectedDeptId === dept.id;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => setSelectedDeptId(dept.id)}
                      className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#0E233F] text-white'
                          : 'text-[#4E5968] hover:text-[#0E233F]'
                      }`}
                    >
                      {dept.shortName}
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleDepartments.length === 0 ? (
              <div className="mx-auto mt-10 max-w-2xl rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-8 text-center">
                <p className="font-serif text-lg font-bold text-[#0E233F]">
                  No subject teachers or departments match your selection
                </p>
                {(teacherSearch.trim() ||
                  selectedPathwayFilter !== 'All' ||
                  selectedDeptId !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setTeacherSearch('');
                      setSelectedPathwayFilter('All');
                      setSelectedDeptId('All');
                    }}
                    className="mt-3 text-xs font-semibold text-[#7D1D25] hover:underline"
                  >
                    Reset faculty filters
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-10 space-y-10">
                {visibleDepartments.map(({ dept, teachers, resolvedHodName }) => (
                  <article
                    key={dept.id}
                    className="overflow-hidden rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]"
                  >
                    {/* Department Overview Header */}
                    <div className="border-b border-[#E4DFD5] bg-white p-6 sm:p-8">
                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                        <div className="max-w-3xl">
                          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                            <span>{dept.pathwayLabel.replace(/\b(pathway)\s+\1\b/gi, '$1')}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#0E233F]">
                              {teachers.length}{' '}
                              {teachers.length === 1 ? 'Subject Teacher' : 'Subject Teachers'}
                            </span>
                          </p>
                          <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                            {dept.name}
                          </h2>
                          {dept.summary && (
                            <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-[#4E5968] sm:text-base">
                              {dept.summary}
                            </p>
                          )}
                        </div>

                        <dl className="shrink-0 space-y-2 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4 text-xs lg:w-72">
                          <div>
                            <dt className="font-semibold text-[#4E5968]">Head of Department</dt>
                            <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#0E233F]">
                              <UserCheck
                                className="h-3.5 w-3.5 text-[#7D1D25]"
                                aria-hidden="true"
                              />
                              <span>{resolvedHodName}</span>
                            </dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#4E5968]">Office / Lab Wing</dt>
                            <dd className="mt-0.5 flex items-center gap-1.5 text-[#1E242B]">
                              <MapPin
                                className="h-3.5 w-3.5 text-[#0E233F]"
                                aria-hidden="true"
                              />
                              <span>{dept.officeLocation}</span>
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {dept.subjects.length > 0 && (
                        <p className="mt-4 border-t border-[#E4DFD5] pt-3.5 text-xs text-[#4E5968]">
                          <span className="font-semibold text-[#0E233F]">Subjects Offered: </span>
                          {dept.subjects.join(' · ')}
                        </p>
                      )}
                    </div>

                    {/* Subject Teachers Grid */}
                    <div className="p-6 sm:p-8">
                      {teachers.length === 0 ? (
                        <p className="text-sm text-[#4E5968]">
                          Department staff directory updates are currently managed in the office.
                        </p>
                      ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {teachers.map((teacher) => (
                            <div
                              key={teacher.id}
                              className="flex flex-col justify-between rounded-md border border-[#E4DFD5] bg-white p-5"
                            >
                              <div className="flex items-start gap-4">
                                {teacher.photo ? (
                                  <div className="aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-md border border-[#E4DFD5] bg-[#FAF8F5] sm:w-20">
                                    <ImageWithFallback
                                      src={teacher.photo}
                                      alt={
                                        teacher.photoAlt?.trim() ||
                                        `${teacher.name} — ${teacher.role}`
                                      }
                                      fallbackTitle={teacher.name}
                                      className="h-full w-full object-cover object-top"
                                    />
                                  </div>
                                ) : (
                                  <div
                                    aria-hidden="true"
                                    className="flex aspect-[4/5] w-16 shrink-0 flex-col items-center justify-center rounded-md border border-[#E4DFD5] bg-[#0E233F] text-center sm:w-20"
                                  >
                                    <span className="font-serif text-lg font-bold tracking-tight text-white">
                                      {getTeacherInitials(teacher.name)}
                                    </span>
                                    <span className="mt-1 h-0.5 w-5 bg-[#E5C17B]" />
                                  </div>
                                )}

                                <div className="min-w-0 flex-1">
                                  <p className="text-[11px] font-semibold tracking-wide text-[#7D1D25] uppercase">
                                    {teacher.isHod
                                      ? `${teacher.role} · Head of Department`
                                      : teacher.role}
                                  </p>
                                  <h3 className="mt-1 font-serif text-lg leading-snug font-bold text-[#0E233F]">
                                    {teacher.name}
                                  </h3>
                                  {teacher.subjects.length > 0 && (
                                    <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-[#0E233F]">
                                      <BookOpen
                                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7D1D25]"
                                        aria-hidden="true"
                                      />
                                      <span>{teacher.subjects.join(' · ')}</span>
                                    </p>
                                  )}
                                  <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-[#4E5968]">
                                    <GraduationCap
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E233F]"
                                      aria-hidden="true"
                                    />
                                    <span>{teacher.qualifications}</span>
                                  </p>
                                </div>
                              </div>

                              {teacher.responsibility && (
                                <p className="mt-4 border-t border-[#E4DFD5] pt-3 text-xs font-medium text-[#4E5968]">
                                  {teacher.responsibility}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#0E233F]">
                  {academicsSettings.advisoryTitle}
                </h3>
                <p className="mt-1 max-w-[65ch] text-sm text-[#4E5968]">
                  {academicsSettings.advisoryDescription}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => switchSubpage('calendar')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#D6CFC2] bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#0E233F] hover:bg-[#F2EFE9]"
                >
                  <span>View Term Dates</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#5F1319]"
                >
                  <span>Contact Academic Office</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SUBPAGE 3: TERM DATES & DAILY ROUTINE */}
      {subpage === 'calendar' && (
        <>
          <section className="bg-white py-14 sm:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Academic Year Calendar
                </p>
                <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                  Official School Term Dates &amp; Half-Term Breaks
                </h2>
                <p className="mt-3 text-base text-[#4E5968]">
                  Published in alignment with official Kenya Ministry of Education term calendars,
                  subject to updates issued by the School Administration.
                </p>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {termDates.map((item) => (
                  <article
                    key={item.id}
                    className="flex min-w-0 flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl font-bold text-[#0E233F]">{item.term}</h3>
                        {item.duration && (
                          <span className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                            {item.duration}
                          </span>
                        )}
                      </div>
                      <dl className="mt-4 space-y-2.5 border-t border-[#E4DFD5] pt-4 text-sm">
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[#4E5968]">Opening Day</dt>
                          <dd className="font-mono text-xs font-semibold text-[#0E233F] tabular-nums">
                            {item.openingDate}
                          </dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[#4E5968]">Half-Term Break</dt>
                          <dd className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                            {item.halfTermBreak}
                          </dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-[#4E5968]">Closing Day</dt>
                          <dd className="font-mono text-xs font-semibold text-[#0E233F] tabular-nums">
                            {item.closingDate}
                          </dd>
                        </div>
                      </dl>
                    </div>
                    <div className="mt-4 space-y-1.5 border-t border-[#E4DFD5] pt-3 text-xs leading-relaxed text-[#4E5968]">
                      {item.holidayBreak && (
                        <p className="font-semibold text-[#0E233F]">{item.holidayBreak}</p>
                      )}
                      <p>{item.notes}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="border-t border-[#E4DFD5] bg-[#F2EFE9] py-14 sm:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Senior School Daily Routine &amp; Breaks
                  </p>
                  <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                    Daily Academic &amp; Co-Curricular Schedule
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#4E5968]">
                    Following Kenya’s Senior School (Grades 10–12) timetabling guidelines, learners
                    report at 8:00 AM for roll call, assembly, and class/house meetings, complete 8
                    academic lessons of 40 minutes each (40 lessons per week) between 8:20 AM and
                    3:20 PM with health breaks after every two lessons, and participate in non-formal
                    and co-curricular programmes after 3:20 PM.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => switchSubpage('pathways')}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-md border border-[#D6CFC2] bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#0E233F] transition-colors hover:bg-[#FAF8F5] lg:self-auto"
                >
                  <BookOpen className="h-4 w-4 text-[#7D1D25]" aria-hidden="true" />
                  <span>View 40-Lesson Weekly Breakdown</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <dl className="mt-6 grid grid-cols-1 divide-y divide-[#E4DFD5] rounded-lg border border-[#E4DFD5] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    8:00 AM – 8:20 AM
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0E233F]">
                    Reporting, roll call, assembly &amp; class/house meetings
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    8:20 AM – 3:20 PM
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0E233F]">
                    8 academic lessons × 40 min (up to 3:30 PM per MoE directives)
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    Breaks After Every 2 Lessons
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0E233F]">
                    10-min 1st break · 30-min 2nd break · 1-hr lunch
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#4E5968] uppercase">
                    After 3:20 PM &amp; Evening
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#0E233F]">
                    Non-formal &amp; co-curricular programmes + boarding prep
                  </dd>
                </div>
              </dl>

              <div className="mt-8 overflow-hidden rounded-lg border border-[#E4DFD5] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E4DFD5] bg-[#0E233F] text-white">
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
                    <tbody className="divide-y divide-[#E4DFD5]">
                      {dailyTimetable.map((slot) => (
                        <tr key={slot.id} className="hover:bg-[#FAF8F5]">
                          <td className="px-6 py-4 font-mono text-xs font-semibold whitespace-nowrap text-[#7D1D25] tabular-nums">
                            {slot.time}
                          </td>
                          <td className="px-6 py-4 font-semibold text-[#0E233F]">
                            {slot.activity}
                          </td>
                          <td className="px-6 py-4 text-[#4E5968]">{slot.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
