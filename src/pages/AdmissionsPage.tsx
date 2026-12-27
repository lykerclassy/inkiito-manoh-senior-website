import { useState } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, Printer } from 'lucide-react';
import { PRIVACY_POLICY_VERSION } from '../data/schoolData';
import type {
  AdmissionsFaqItem,
  AdmissionsInquiry,
  FeeStructureRow,
  PageRoute,
  SchoolProfile,
  TermDateItem,
} from '../types/school';
import { AdmissionsFaqSection } from '../components/AdmissionsFaqSection';
import { ConsentCheckbox } from '../components/ConsentCheckbox';
import { PageHeader } from '../components/PageHeader';

interface AdmissionsPageProps {
  schoolProfile: SchoolProfile;
  feeSchedule: FeeStructureRow[];
  termDates: TermDateItem[];
  faqs: AdmissionsFaqItem[];
  onSubmitInquiry: (
    payload: Omit<AdmissionsInquiry, 'id' | 'reference' | 'submittedAt'>
  ) => Promise<AdmissionsInquiry>;
  onNavigate: (route: PageRoute) => void;
}

const PLACEMENT_STEPS = [
  {
    step: '01',
    title: 'Selection by Learners, Parents & Junior Schools',
    detail:
      'While the Ministry conducts final placement, learners, parents/guardians, and Junior School heads actively select preferred Senior Schools. We warmly encourage families to choose Inkiito Manoh Senior School across STEM, Social Sciences, or Arts & Sports Science.',
  },
  {
    step: '02',
    title: 'Ministry of Education Initial Placement',
    detail:
      'Grade 10 placement is processed by the Ministry of Education based on KJSEA Pathway Performance Index scores, learner choices, competencies, government policy, and available places in senior schools.',
  },
  {
    step: '03',
    title: 'Grade 10 Selection Revision Window',
    detail:
      'If a learner misses their preferred placement in the first round or wishes to adjust their school or pathway, parents can request a revision through their Junior School on selection-placement.kemis.go.ke once the Ministry opens revisions.',
  },
  {
    step: '04',
    title: 'Verify Notification & Term 1 Reporting',
    detail:
      'Once placed or revised, follow official Ministry notification channels, prepare reporting documents, and report on Term 1 opening day. Never pay any "admission" fee to secure or revise a Grade 10 place.',
  },
];

export function AdmissionsPage({
  schoolProfile,
  feeSchedule,
  termDates,
  faqs,
  onSubmitInquiry,
  onNavigate,
}: AdmissionsPageProps) {
  const firstTerm = termDates[0];
  const placementSteps = PLACEMENT_STEPS.map((item) =>
    item.step === '04' && firstTerm?.openingDate
      ? {
          ...item,
          detail: `${firstTerm.term || 'Term 1'} opens on ${firstTerm.openingDate} (subject to official Ministry and school notices). Follow official Ministry placement channels, prepare reporting documents, and never pay any "admission" fee. Grade 11 and continuing transfers are reviewed termly through the school office.`,
        }
      : item
  );
  const [parentName, setParentName] = useState('');
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [pathway, setPathway] = useState('STEM (Pure, Applied & Technical Studies)');
  const [boardingOption] = useState<'Full Boarding'>('Full Boarding');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [consentError, setConsentError] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedRecord, setSavedRecord] = useState<AdmissionsInquiry | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !studentName.trim() || !phone.trim()) {
      setError('Please enter parent/guardian name, learner name, and phone number.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid contact telephone number.');
      return;
    }
    if (!consentAccepted) {
      setError('');
      setConsentError(
        'Please tick the consent box confirming you accept our Privacy Policy before submitting.'
      );
      return;
    }
    setError('');
    setConsentError('');
    setSubmitting(true);
    try {
      const record = await onSubmitInquiry({
        parentName: parentName.trim(),
        studentName: studentName.trim(),
        phone: phone.trim(),
        pathway,
        boardingOption,
        consentAccepted: true,
        consentPolicyVersion: PRIVACY_POLICY_VERSION,
      });
      setSavedRecord(record);
    } catch {
      setError(
        'Unable to submit your inquiry right now. Please check your internet connection or contact Admissions on WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        kicker={schoolProfile.intakeLabel}
        title={`Grade 10 Selection, Revision & Reporting at ${schoolProfile.name}`}
        description={`Learners, parents, and Junior Schools play a central role in Senior School selection before Ministry placement and during the Selection Revision window. Explore why families choose our ${/school$/i.test(schoolProfile.category.trim()) ? schoolProfile.category.trim() : `${schoolProfile.category.trim()} school`} in ${schoolProfile.location}, how to revise your Grade 10 choice, and our transparent KES fee schedule.`}
        currentPageLabel="Placement & Fees"
        onNavigate={onNavigate}
      />

      {/* Placement Roadmap + Selection/Revision Guide + Joining Checklist */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              School Selection, Ministry Placement &amp; Revision
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
              How Grade 10 Selection, Placement &amp; Revisions Work
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4E5968] sm:text-base">
              While the Ministry of Education finalises Grade 10 placement, learners, parents, and
              Junior School heads actively shape the journey by selecting preferred Senior Schools—and
              revising choices when the official revision window opens. Please use official KEMIS
              channels and never pay any “admission” fee to secure a Grade 10 place.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {placementSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6"
              >
                <span className="font-mono text-sm font-semibold text-[#7D1D25] tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold text-[#0E233F]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4E5968]">{item.detail}</p>
              </div>
            ))}
          </div>

          {/* Choosing Inkiito Manoh & Grade 10 Selection Revision Guide */}
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <article className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#0E233F] p-6 text-white sm:p-8 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#E5C17B] uppercase">
                  Choose {schoolProfile.shortName}
                </p>
                <h3 className="mt-2.5 font-serif text-xl font-bold leading-snug text-white sm:text-2xl">
                  Selecting Inkiito Manoh Senior School in Grade 10 Choices &amp; Revisions
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-200">
                  We invite Grade 9 learners, parents, and Junior School heads to select{' '}
                  <span className="font-semibold text-white">{schoolProfile.name}</span> as a
                  preferred Senior School—whether during initial selection or during the Ministry’s
                  Grade 10 revision window.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5C17B]"
                    />
                    <span>
                      All 3 CBE pathways (STEM, Social Sciences, Arts &amp; Sports Science) across
                      11 official subject combinations.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5C17B]"
                    />
                    <span>
                      Structured mixed boarding across Isavo, Mara &amp; Amboseli dormitories in{' '}
                      {schoolProfile.location}.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5C17B]"
                    />
                    <span>
                      Science laboratories, ICT studio, and dedicated Senior School mentorship
                      preparing learners for University and TVET pathways.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap gap-3 border-t border-white/15 pt-5">
                <button
                  type="button"
                  onClick={() => onNavigate('academics')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
                >
                  <span>Explore 11 Subject Combinations</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('admissions-inquiry-section')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[42px] items-center rounded-md border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Request Placement Guidance
                </button>
              </div>
            </article>

            <article className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-col justify-between gap-3 border-b border-[#E4DFD5] pb-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Unplaced in First Placement or Switching School?
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-bold text-[#0E233F]">
                    How to Revise a Learner’s Grade 10 Selection via KEMIS
                  </h3>
                </div>
                <a
                  href="https://selection-placement.kemis.go.ke"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-md border border-[#0E233F] bg-white px-3.5 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white sm:self-auto"
                >
                  <span>KEMIS Placement Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#4E5968]">
                If a learner is not placed in the first round—or wishes to revise their Senior School,
                pathway, or subject combination—parents and learners can apply as soon as the
                Ministry opens the official <strong className="text-[#0E233F]">Selection Revision</strong>{' '}
                window. Parents do not submit revisions directly; revisions are processed through
                the learner’s <strong className="text-[#0E233F]">Junior School</strong>:
              </p>

              <ol className="mt-5 space-y-3 text-sm text-[#1E242B]">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs font-bold text-[#7D1D25] tabular-nums">
                    01
                  </span>
                  <span>
                    <strong className="text-[#0E233F]">Visit Your Junior School:</strong> Request a
                    Grade 10 selection revision with the Junior School Head / Administrator as soon
                    as the Ministry announces the revision window.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs font-bold text-[#7D1D25] tabular-nums">
                    02
                  </span>
                  <span>
                    <strong className="text-[#0E233F]">
                      Junior School Logs Into selection-placement.kemis.go.ke:
                    </strong>{' '}
                    The Junior School administrator searches the learner by KJSEA Assessment Number
                    or name, opens their profile, and formally acknowledges the parent/guardian
                    revision request.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs font-bold text-[#7D1D25] tabular-nums">
                    03
                  </span>
                  <span>
                    <strong className="text-[#0E233F]">
                      Select Inkiito Manoh Senior School &amp; Preferred Pathway:
                    </strong>{' '}
                    Update the learner’s Senior School selection to{' '}
                    <strong className="text-[#0E233F]">{schoolProfile.name}</strong> along with the
                    matching CBE pathway and subject combination code (e.g., ST1048, SS2025,
                    AS2038), then submit before the deadline.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs font-bold text-[#7D1D25] tabular-nums">
                    04
                  </span>
                  <span>
                    <strong className="text-[#0E233F]">
                      Verify the Green “REVISED” Status:
                    </strong>{' '}
                    Confirm with the Junior School under{' '}
                    <span className="font-medium text-[#0E233F]">
                      Revisions &gt; Revised Learners
                    </span>{' '}
                    that the submission displays the green <strong className="text-[#0F766E]">REVISED</strong>{' '}
                    status.
                  </span>
                </li>
              </ol>

              <p className="mt-5 border-t border-[#E4DFD5] pt-4 text-xs leading-relaxed text-[#4E5968]">
                Need advice on choosing the right pathway or combination code before visiting your
                Junior School? Reach our Admissions &amp; Career Guidance Desk on{' '}
                <span className="font-semibold text-[#0E233F] tabular-nums">
                  {schoolProfile.phone}
                </span>{' '}
                or{' '}
                <a
                  href={`mailto:${schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail}`}
                  className="font-semibold text-[#7D1D25] hover:underline"
                >
                  {schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail}
                </a>
                .
              </p>
            </article>
          </div>

          <div className="mt-10 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E4DFD5] pb-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#0E233F]">
                  Reporting &amp; Joining Document Checklist
                </h3>
                <p className="mt-1 text-xs text-[#4E5968]">
                  Placed and transferring learners present these documents at the school office on
                  official reporting day.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white print:hidden sm:self-auto"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print Reporting &amp; Fee Guide</span>
              </button>
            </div>
            <ul className="mt-5 grid gap-3 text-sm text-[#1E242B] md:grid-cols-2">
              {schoolProfile.joiningChecklist.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7D1D25]"
                  />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Transparent Fee Structure & Term Dates Summary */}
      <section className="border-y border-[#E4DFD5] bg-[#FAF8F5] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Official Boarding Fee Structure (KES)
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
              Annual Voteheads, Termly Breakdown &amp; Payment Channels
            </h2>
            <p className="mt-3 text-base text-[#4E5968]">
              All figures are stated in Kenya Shillings (KES) for boarding learners. No fee is
              charged to secure a Grade 10 placement; County bursary and NG-CDF cheques are accepted
              through the Bursar’s Office.
            </p>
          </div>

          {(() => {
            const hasTermBreakdown = feeSchedule.some(
              (row) => row.term1Kes || row.term2Kes || row.term3Kes
            );
            return (
              <div className="mt-8 overflow-hidden rounded-lg border border-[#E4DFD5] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E4DFD5] bg-[#0E233F] text-white">
                        <th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">
                          No. &amp; Vote-Head
                        </th>
                        {hasTermBreakdown && (
                          <>
                            <th
                              scope="col"
                              className="px-4 py-3.5 text-right font-semibold whitespace-nowrap"
                            >
                              Term 1 (KES)
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3.5 text-right font-semibold whitespace-nowrap"
                            >
                              Term 2 (KES)
                            </th>
                            <th
                              scope="col"
                              className="px-4 py-3.5 text-right font-semibold whitespace-nowrap"
                            >
                              Term 3 (KES)
                            </th>
                          </>
                        )}
                        <th
                          scope="col"
                          className="px-5 py-3.5 text-right font-semibold whitespace-nowrap sm:px-6"
                        >
                          {hasTermBreakdown ? 'Total (KES)' : 'Boarding Fee (KES)'}
                        </th>
                        {!hasTermBreakdown && (
                          <th scope="col" className="px-6 py-3.5 font-semibold">
                            Coverage Notes
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DFD5]">
                      {feeSchedule.map((row, idx) => {
                        const isTotal =
                          idx === feeSchedule.length - 1 || /total/i.test(row.votehead);
                        return (
                          <tr
                            key={row.id}
                            className={isTotal ? 'bg-[#F2EFE9] font-semibold' : 'hover:bg-[#FAF8F5]'}
                          >
                            <td className="px-5 py-4 text-[#0E233F] sm:px-6">
                              <span className="block font-semibold">{row.votehead}</span>
                              {hasTermBreakdown && row.notes && (
                                <span className="mt-0.5 block text-xs font-normal text-[#4E5968]">
                                  {row.notes}
                                </span>
                              )}
                            </td>
                            {hasTermBreakdown && (
                              <>
                                <td className="px-4 py-4 text-right font-mono text-[#0E233F] tabular-nums">
                                  {row.term1Kes || '—'}
                                </td>
                                <td className="px-4 py-4 text-right font-mono text-[#0E233F] tabular-nums">
                                  {row.term2Kes || '—'}
                                </td>
                                <td className="px-4 py-4 text-right font-mono text-[#0E233F] tabular-nums">
                                  {row.term3Kes || '—'}
                                </td>
                              </>
                            )}
                            <td className="px-5 py-4 text-right font-mono text-[#7D1D25] tabular-nums sm:px-6">
                              {row.boardingKes}
                            </td>
                            {!hasTermBreakdown && (
                              <td className="px-6 py-4 font-normal text-[#4E5968]">{row.notes}</td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* Official Bank & M-Pesa Paybill Details */}
          <div className="mt-6 rounded-lg border border-[#E4DFD5] bg-white p-6 sm:p-7">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Additional Payment Information
            </p>
            <h3 className="mt-1.5 font-serif text-xl font-bold text-[#0E233F]">
              Official School Bank Account &amp; M-Pesa Paybill
            </h3>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <div className="rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4 sm:p-5">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Option A · Direct Bank Deposit / EFT
                </p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-[#4E5968]">Bank &amp; Branch</dt>
                    <dd className="font-semibold text-[#0E233F]">
                      Equity Bank – Kajiado Branch
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#4E5968]">Account Name</dt>
                    <dd className="font-semibold text-[#0E233F]">
                      INKIITO MANOH SECONDARY SCHOOL - BOARDING
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#4E5968]">Account Number</dt>
                    <dd className="font-mono text-base font-bold text-[#7D1D25] tabular-nums">
                      0860276075894
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4 sm:p-5">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Option B · M-Pesa Paybill
                </p>
                <dl className="mt-3 space-y-2 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-[#4E5968]">Paybill Business Number</dt>
                    <dd className="font-mono text-base font-bold text-[#7D1D25] tabular-nums">
                      247247
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#4E5968]">Account Number Format</dt>
                    <dd className="font-mono font-semibold text-[#0E233F]">
                      456011#ADM NO.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[#4E5968]">Example</dt>
                    <dd className="text-xs text-[#4E5968]">
                      Enter <code className="font-mono font-semibold text-[#0E233F]">456011#1</code>{' '}
                      for Admission No. 1. Present payment receipt/slip at the Bursar’s Office upon
                      reporting.
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {termDates.length > 0 && (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {termDates.map((term) => (
                <div
                  key={term.id}
                  className="min-w-0 rounded-lg border border-[#E4DFD5] bg-white px-5 py-4 text-sm"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-serif font-bold text-[#0E233F]">{term.term}</p>
                    {term.duration && (
                      <span className="font-mono text-xs font-semibold text-[#7D1D25] tabular-nums">
                        {term.duration}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#4E5968] tabular-nums">
                    Opens {term.openingDate} · Closes {term.closingDate}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                    Half-Term: {term.halfTermBreak}
                  </p>
                  {term.holidayBreak && (
                    <p className="mt-1 text-xs font-medium text-[#0E233F] tabular-nums">
                      {term.holidayBreak}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Parent Admissions FAQs */}
      <AdmissionsFaqSection
        faqs={faqs}
        onNavigate={onNavigate}
        onJumpToInquiry={() => {
          document
            .getElementById('admissions-inquiry-section')
            ?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Admissions Inquiry Form */}
      <section id="admissions-inquiry-section" className="bg-[#F2EFE9] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Selection Guidance, Transfers &amp; Office Inquiries
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                Ask About Grade 10 Selection, Revision or Transfers
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5968]">
                Use this form for pathway advice ahead of Junior School KEMIS selection or revision,
                Grade 11 transfer inquiries, boarding and fee questions, or weekday visits in{' '}
                {schoolProfile.location}. Official Grade 10 placement and revisions are submitted
                through your Junior School on KEMIS—never via private agents or paid admission fees.
              </p>

              <div className="mt-8 space-y-3 border-t border-[#D6CFC2] pt-6 text-sm text-[#4E5968]">
                <p>
                  <span className="font-semibold text-[#0E233F]">School Office Line:</span>{' '}
                  <span className="tabular-nums">{schoolProfile.phone}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#0E233F]">Email:</span>{' '}
                  {schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail}
                </p>
                <p>
                  <span className="font-semibold text-[#0E233F]">Visiting Hours:</span>{' '}
                  {schoolProfile.officeHours}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-lg border border-[#E4DFD5] bg-white p-6 sm:p-8">
                {savedRecord ? (
                  <div role="status" aria-live="polite" className="py-6">
                    <CheckCircle2 className="h-10 w-10 text-[#7D1D25]" aria-hidden="true" />
                    <h3 className="mt-4 font-serif text-2xl font-bold text-[#0E233F]">
                      School Office Inquiry Recorded
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-[#4E5968]">
                      Thank you,{' '}
                      <span className="font-semibold text-[#0E233F]">{savedRecord.parentName}</span>.
                      Your transfer or reporting inquiry regarding{' '}
                      <span className="font-semibold text-[#0E233F]">{savedRecord.studentName}</span>{' '}
                      ({savedRecord.pathway} · {savedRecord.boardingOption}) has been logged for our
                      school office.
                    </p>
                    <p className="mt-3 text-sm text-[#4E5968]">
                      Reference Number:{' '}
                      <span className="font-mono font-semibold text-[#7D1D25] tabular-nums">
                        {savedRecord.reference}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSavedRecord(null);
                        setParentName('');
                        setStudentName('');
                        setPhone('');
                        setConsentAccepted(false);
                        setConsentError('');
                      }}
                      className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0E233F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16355E]"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="adm-parent"
                          className="block text-sm font-medium text-[#0E233F]"
                        >
                          Parent / Guardian Full Name *
                        </label>
                        <input
                          id="adm-parent"
                          type="text"
                          required
                          value={parentName}
                          onChange={(e) => setParentName(e.target.value)}
                          placeholder="e.g. Samuel ole Leteipa"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-sm text-[#0E233F]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-student"
                          className="block text-sm font-medium text-[#0E233F]"
                        >
                          Learner Full Name *
                        </label>
                        <input
                          id="adm-student"
                          type="text"
                          required
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="e.g. Esther Naserian"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-sm text-[#0E233F]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="adm-phone"
                          className="block text-sm font-medium text-[#0E233F]"
                        >
                          Contact Phone *
                        </label>
                        <input
                          id="adm-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+254 712 000 000"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3.5 py-2 text-sm text-[#0E233F] tabular-nums"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-pathway"
                          className="block text-sm font-medium text-[#0E233F]"
                        >
                          Preferred Pathway
                        </label>
                        <select
                          id="adm-pathway"
                          value={pathway}
                          onChange={(e) => setPathway(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-white px-3 py-2 text-sm text-[#0E233F]"
                        >
                          <option>STEM (Pure, Applied &amp; Technical Studies)</option>
                          <option>Social Sciences (Humanities, Business &amp; Languages)</option>
                          <option>Arts &amp; Sports Science (Sports Track)</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-boarding"
                          className="block text-sm font-medium text-[#0E233F]"
                        >
                          Boarding Placement
                        </label>
                        <input
                          id="adm-boarding"
                          type="text"
                          readOnly
                          value={boardingOption}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-[#D6CFC2] bg-[#FAF8F5] px-3 py-2 text-sm font-medium text-[#0E233F]"
                        />
                      </div>
                    </div>

                    <ConsentCheckbox
                      id="adm-consent"
                      checked={consentAccepted}
                      onChange={(checked) => {
                        setConsentAccepted(checked);
                        if (checked && consentError) setConsentError('');
                      }}
                      purposeText={`${schoolProfile.name} collecting and processing the parent and learner details above to respond to this admissions or transfer inquiry.`}
                      error={consentError}
                      onOpenPrivacy={() => onNavigate('privacy')}
                      onOpenCookies={() => onNavigate('cookies')}
                    />

                    {error && (
                      <p role="alert" className="text-sm font-medium text-[#7D1D25]">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#7D1D25] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? 'Submitting Inquiry...' : 'Submit School Office Inquiry'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
