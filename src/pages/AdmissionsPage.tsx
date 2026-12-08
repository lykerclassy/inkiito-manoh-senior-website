import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { FEE_SCHEDULE, SCHOOL_INFO } from '../data/schoolData';
import type { PageRoute } from '../types/school';
import { AdmissionsFaqSection } from '../components/AdmissionsFaqSection';
import { PageHeader } from '../components/PageHeader';

interface AdmissionsPageProps {
  onNavigate: (route: PageRoute) => void;
}

const ADMISSION_STEPS = [
  {
    step: '01',
    title: 'Submit Inquiry & Pathway Preference',
    detail:
      'Complete the online inquiry form below or visit the Admissions Office in Kajiado to indicate your learner’s preferred Senior School pathway (STEM, Social Sciences, or Arts & Sports).',
  },
  {
    step: '02',
    title: 'Academic Placement & Transcript Review',
    detail:
      'Provide Grade 9 KJSEA assessment reports or transfer transcripts along with a birth certificate copy and two passport photographs.',
  },
  {
    step: '03',
    title: 'Campus Visit & Learner Interview',
    detail:
      'Families tour the classrooms, laboratories, and boarding hostels before a brief learner orientation conversation with the Deputy Principal, Academics.',
  },
  {
    step: '04',
    title: 'Admission Letter & Fee Settlement',
    detail:
      'Successful applicants receive an official joining instruction package, uniform specifications, and termly fee schedule confirmation.',
  },
];

const REQUIRED_DOCUMENTS = [
  'Copy of Kenya Junior School Education Assessment (KJSEA) result slip or current school report',
  'Copy of Learner’s Birth Certificate & NEMIS UPI Reference',
  'Transfer clearance letter (for Grade 11/12 mid-cycle applicants)',
  'Two recent colour passport-size photographs',
  'Completed medical declaration form signed by a parent or guardian',
];

export function AdmissionsPage({ onNavigate }: AdmissionsPageProps) {
  const [parentName, setParentName] = useState('');
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [entryGrade, setEntryGrade] = useState('Grade 10 (2027 Senior School Intake)');
  const [pathway, setPathway] = useState('STEM (Science, Technology, Engineering & Math)');
  const [boardingMode, setBoardingMode] = useState('Full Boarding');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !studentName.trim() || !phone.trim()) {
      setError('Please provide parent name, learner name, and a contact phone number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address or leave the optional email field blank.');
      return;
    }
    setError('');
    const refCode = `IMSS-2027-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setSubmittedRef(refCode);
  };

  return (
    <div>
      <PageHeader
        kicker="2027 Admissions & Transfers"
        title="Join Inkiito Manoh Senior School"
        description="We welcome motivated boys and girls into our C3 Subcounty Mixed Boarding School in Kajiado West across Grade 10 and continuing senior forms."
        currentPageLabel="Admissions"
        onNavigate={onNavigate}
      />

      {/* Enrollment Process */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              01. Application Roadmap
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
              Four Clear Steps to Enrollment
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {ADMISSION_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6"
              >
                <span className="font-mono text-sm font-semibold text-[#7A1C24] tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-3 font-serif text-lg font-bold text-[#0B1F3A]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>

          {/* Required Documents */}
          <div className="mt-12 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
            <h3 className="font-serif text-xl font-bold text-[#0B1F3A]">
              Joining &amp; Assessment Document Checklist
            </h3>
            <ul className="mt-4 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
              {REQUIRED_DOCUMENTS.map((doc) => (
                <li key={doc} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7A1C24]"
                  />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Transparent Fee Structure */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              02. Fee Guidelines (KES)
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
              Termly Fee Schedule — 2027 Academic Year
            </h2>
            <p className="mt-3 text-base text-slate-600">
              All figures are stated in Kenya Shillings (KES) per school term. County bursary and
              NG-CDF cheques are accepted through the Bursar’s Office.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#0B1F3A] text-white">
                    <th scope="col" className="px-6 py-3.5 font-semibold">
                      Votehead Description
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right font-semibold whitespace-nowrap">
                      Day Scholar (KES)
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right font-semibold whitespace-nowrap">
                      Boarding (KES)
                    </th>
                    <th scope="col" className="px-6 py-3.5 font-semibold">
                      Coverage Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {FEE_SCHEDULE.map((row, idx) => {
                    const isTotal = idx === FEE_SCHEDULE.length - 1;
                    return (
                      <tr
                        key={row.votehead}
                        className={isTotal ? 'bg-[#F8FAFC] font-semibold' : 'hover:bg-slate-50'}
                      >
                        <td className="px-6 py-4 text-[#0B1F3A]">{row.votehead}</td>
                        <td className="px-6 py-4 text-right font-mono text-[#0B1F3A] tabular-nums">
                          {row.dayScholarKes}
                        </td>
                        <td className="px-6 py-4 text-right font-mono text-[#7A1C24] tabular-nums">
                          {row.boardingKes}
                        </td>
                        <td className="px-6 py-4 font-normal text-slate-600">{row.notes}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Parent Admissions FAQs */}
      <AdmissionsFaqSection
        onNavigate={onNavigate}
        onJumpToInquiry={() => {
          document
            .getElementById('admissions-inquiry-section')
            ?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Admissions Inquiry Form */}
      <section id="admissions-inquiry-section" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                04. Admissions &amp; Campus Visit Inquiry
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
                Request Placement Information or Book a School Tour
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Submit your learner’s details and preferred pathway. Our Admissions Registrar
                responds within two working days with placement dates and fee bank details.
              </p>

              <div className="mt-8 space-y-3 border-t border-slate-200 pt-6 text-sm text-slate-600">
                <p>
                  <span className="font-semibold text-[#0B1F3A]">Admissions Desk:</span>{' '}
                  <span className="tabular-nums">{SCHOOL_INFO.phone}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#0B1F3A]">Email:</span>{' '}
                  {SCHOOL_INFO.admissionsEmail}
                </p>
                <p>
                  <span className="font-semibold text-[#0B1F3A]">Visiting Hours:</span>{' '}
                  {SCHOOL_INFO.officeHours}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                {submittedRef ? (
                  <div className="py-6">
                    <CheckCircle2 className="h-10 w-10 text-[#7A1C24]" aria-hidden="true" />
                    <h3 className="mt-4 font-serif text-2xl font-bold text-[#0B1F3A]">
                      Admissions Inquiry Received
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">
                      Thank you, <span className="font-semibold text-[#0B1F3A]">{parentName}</span>.
                      We have logged your placement inquiry for{' '}
                      <span className="font-semibold text-[#0B1F3A]">{studentName}</span> ({pathway}).
                    </p>
                    <p className="mt-3 text-sm text-slate-600">
                      Reference Number:{' '}
                      <span className="font-mono font-semibold text-[#7A1C24] tabular-nums">
                        {submittedRef}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRef(null);
                        setParentName('');
                        setStudentName('');
                        setPhone('');
                        setEmail('');
                        setNotes('');
                      }}
                      className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#132D54]"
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
                          className="block text-sm font-medium text-[#0B1F3A]"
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
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-student"
                          className="block text-sm font-medium text-[#0B1F3A]"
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
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="adm-phone"
                          className="block text-sm font-medium text-[#0B1F3A]"
                        >
                          Phone Number *
                        </label>
                        <input
                          id="adm-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+254 712 000 000"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A] tabular-nums"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-email"
                          className="block text-sm font-medium text-[#0B1F3A]"
                        >
                          Email Address (Optional)
                        </label>
                        <input
                          id="adm-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="parent@example.co.ke"
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#0B1F3A]"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="adm-grade"
                          className="block text-sm font-medium text-[#0B1F3A]"
                        >
                          Entry Level
                        </label>
                        <select
                          id="adm-grade"
                          value={entryGrade}
                          onChange={(e) => setEntryGrade(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option>Grade 10 (2027 Senior School Intake)</option>
                          <option>Grade 11 Transfer</option>
                          <option>Form 3 / Form 4 Transfer</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-pathway"
                          className="block text-sm font-medium text-[#0B1F3A]"
                        >
                          Preferred Pathway
                        </label>
                        <select
                          id="adm-pathway"
                          value={pathway}
                          onChange={(e) => setPathway(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option>STEM (Science, Technology, Engineering &amp; Math)</option>
                          <option>Social Sciences &amp; Humanities</option>
                          <option>Arts &amp; Sports Science</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="adm-boarding"
                          className="block text-sm font-medium text-[#0B1F3A]"
                        >
                          Residence Option
                        </label>
                        <select
                          id="adm-boarding"
                          value={boardingMode}
                          onChange={(e) => setBoardingMode(e.target.value)}
                          className="mt-1.5 block min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                        >
                          <option>Full Boarding</option>
                          <option>Day Scholar</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="adm-notes"
                        className="block text-sm font-medium text-[#0B1F3A]"
                      >
                        Questions or Preferred Campus Tour Date (Optional)
                      </label>
                      <textarea
                        id="adm-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Share preferred visit dates or questions about bursaries, transport, or subject combinations..."
                        className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A]"
                      />
                    </div>

                    {error && (
                      <p role="alert" className="text-sm font-medium text-[#7A1C24]">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#7A1C24] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
                    >
                      Submit Admissions Inquiry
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
