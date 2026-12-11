import { useState } from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import type {
  AdmissionsFaqItem,
  AdmissionsInquiry,
  FeeStructureRow,
  PageRoute,
  SchoolProfile,
  TermDateItem,
} from '../types/school';
import { AdmissionsFaqSection } from '../components/AdmissionsFaqSection';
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
    title: 'Ministry of Education Placement',
    detail:
      'Grade 10 placement is done by the Ministry of Education—not by individual schools—based on KJSEA Pathway Performance Index scores, learner choices, competencies, government policy, and available places.',
  },
  {
    step: '02',
    title: 'Verify Official Notification',
    detail:
      'Learners placed at Inkiito Manoh Senior School should follow official Ministry channels and report with the details in their placement notification. Do not pay any "admission" fee to secure a Grade 10 place.',
  },
  {
    step: '03',
    title: 'Prepare Reporting Documents',
    detail:
      'Gather your official placement notification, KJSEA result slip, Birth Certificate copy with NEMIS UPI reference, passport photographs, and a signed medical declaration.',
  },
  {
    step: '04',
    title: 'Term 1 Reporting & Transfers',
    detail:
      'Term 1 reporting is expected in January 2027. Transfer requests for Grade 11 and continuing classes are reviewed termly through the school office based on available boarding spaces.',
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
  const [parentName, setParentName] = useState('');
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [pathway, setPathway] = useState('STEM (Science, Technology, Engineering & Math)');
  const [boardingOption] = useState<'Full Boarding'>('Full Boarding');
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
    setError('');
    setSubmitting(true);
    try {
      const record = await onSubmitInquiry({
        parentName: parentName.trim(),
        studentName: studentName.trim(),
        phone: phone.trim(),
        pathway,
        boardingOption,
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
        title={`Placement, Reporting & Transfers at ${schoolProfile.name}`}
        description={`Grade 10 placement is conducted by the Ministry of Education following KJSEA results. Review official reporting guidelines, termly boarding fees, and transfer procedures for our ${schoolProfile.category} in ${schoolProfile.location}.`}
        currentPageLabel="Placement & Fees"
        onNavigate={onNavigate}
      />

      {/* Placement Roadmap + Joining Checklist */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Ministry Placement &amp; Reporting Process
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
              How Grade 10 Placement, Reporting &amp; Transfers Work
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4E5968] sm:text-base">
              Please follow official Ministry of Education placement channels and do not pay any
              “admission” fees to secure a Grade 10 place. Our STEM, Social Sciences, and Arts &amp;
              Sports Science pathways remain subject to government placement.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PLACEMENT_STEPS.map((item) => (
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

          <div className="mt-12 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 sm:p-8">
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
              Fee Guidelines (KES)
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
              Termly Fee Schedule &amp; Reporting Dates
            </h2>
            <p className="mt-3 text-base text-[#4E5968]">
              All figures are stated in Kenya Shillings (KES) per school term for reported boarding
              learners. No fee is charged to secure a Grade 10 placement; County bursary and NG-CDF
              cheques are accepted through the Bursar’s Office.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-lg border border-[#E4DFD5] bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E4DFD5] bg-[#0E233F] text-white">
                    <th scope="col" className="px-6 py-3.5 font-semibold">
                      Votehead Description
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right font-semibold whitespace-nowrap">
                      Boarding Fee (KES)
                    </th>
                    <th scope="col" className="px-6 py-3.5 font-semibold">
                      Coverage Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DFD5]">
                  {feeSchedule.map((row, idx) => {
                    const isTotal = idx === feeSchedule.length - 1;
                    return (
                      <tr
                        key={row.id}
                        className={isTotal ? 'bg-[#F2EFE9] font-semibold' : 'hover:bg-[#FAF8F5]'}
                      >
                        <td className="px-6 py-4 text-[#0E233F]">{row.votehead}</td>
                        <td className="px-6 py-4 text-right font-mono text-[#7D1D25] tabular-nums">
                          {row.boardingKes}
                        </td>
                        <td className="px-6 py-4 font-normal text-[#4E5968]">{row.notes}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {termDates.length > 0 && (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {termDates.map((term) => (
                <div
                  key={term.id}
                  className="rounded-lg border border-[#E4DFD5] bg-white px-5 py-4 text-sm"
                >
                  <p className="font-serif font-bold text-[#0E233F]">{term.term}</p>
                  <p className="mt-1 text-xs text-[#4E5968] tabular-nums">
                    Opens {term.openingDate} · Closes {term.closingDate}
                  </p>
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
                Transfers, Campus Visits &amp; Office Inquiries
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                Submit a Transfer Request or Reporting Question
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5968]">
                Use this form for Grade 11 or continuing learner transfer inquiries, boarding and
                fee questions, or weekday visits in {schoolProfile.location}. Initial Grade 10
                placement is handled exclusively by the Ministry of Education, not via this form.
              </p>

              <div className="mt-8 space-y-3 border-t border-[#D6CFC2] pt-6 text-sm text-[#4E5968]">
                <p>
                  <span className="font-semibold text-[#0E233F]">School Office Line:</span>{' '}
                  <span className="tabular-nums">{schoolProfile.phone}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#0E233F]">Email:</span>{' '}
                  {schoolProfile.admissionsEmail}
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
                          <option>STEM (Science, Technology, Engineering &amp; Math)</option>
                          <option>Social Sciences &amp; Humanities</option>
                          <option>Arts &amp; Sports Science</option>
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
