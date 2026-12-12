import { PRIVACY_EFFECTIVE_DATE, PRIVACY_POLICY_VERSION } from '../data/schoolData';
import type { PageRoute, SchoolProfile } from '../types/school';
import { PageHeader } from '../components/PageHeader';

interface PrivacyPolicyPageProps {
  schoolProfile: SchoolProfile;
  onNavigate: (route: PageRoute) => void;
  onOpenCookiePreferences: () => void;
}

export function PrivacyPolicyPage({
  schoolProfile,
  onNavigate,
  onOpenCookiePreferences,
}: PrivacyPolicyPageProps) {
  return (
    <div>
      <PageHeader
        kicker={`Data Protection & Privacy · Effective ${PRIVACY_EFFECTIVE_DATE}`}
        title={`Privacy & Data Protection Policy`}
        description={`How ${schoolProfile.name} collects, protects, stores, and processes personal data submitted through our website in accordance with the Kenya Data Protection Act, 2019.`}
        currentPageLabel="Privacy Policy"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Editorial Table of Contents & Controller Summary */}
            <aside className="min-w-0 lg:col-span-4">
              <div className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 lg:sticky lg:top-24">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Policy Reference · v{PRIVACY_POLICY_VERSION}
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold text-[#0E233F]">
                  Data Controller Details
                </h2>
                <dl className="mt-4 space-y-3 border-t border-[#E4DFD5] pt-4 text-sm text-[#4E5968]">
                  <div>
                    <dt className="font-semibold text-[#0E233F]">Institution</dt>
                    <dd>{schoolProfile.name}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#0E233F]">Location &amp; Address</dt>
                    <dd>
                      {schoolProfile.location} · {schoolProfile.postalAddress}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#0E233F]">Privacy &amp; Admin Contact</dt>
                    <dd className="break-all">
                      <a
                        href={`mailto:${schoolProfile.generalEmail}`}
                        className="text-[#0E233F] underline decoration-[#D6CFC2] underline-offset-4 hover:text-[#7D1D25]"
                      >
                        {schoolProfile.generalEmail}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#0E233F]">Telephone</dt>
                    <dd className="tabular-nums">{schoolProfile.phone}</dd>
                  </div>
                </dl>

                <div className="mt-6 space-y-2 border-t border-[#E4DFD5] pt-5 text-sm">
                  <button
                    type="button"
                    onClick={() => onNavigate('cookies')}
                    className="block w-full rounded-md border border-[#D4CEC2] bg-white px-4 py-2.5 text-left text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                  >
                    Read Cookie &amp; Storage Notice →
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="block w-full rounded-md border border-[#D4CEC2] bg-white px-4 py-2.5 text-left text-xs font-semibold text-[#7D1D25] transition-colors hover:bg-[#FDF5F5]"
                  >
                    Manage Consent Preferences →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('terms')}
                    className="block w-full rounded-md border border-[#D4CEC2] bg-white px-4 py-2.5 text-left text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                  >
                    Read Terms of Use &amp; Disclaimers →
                  </button>
                </div>
              </div>
            </aside>

            {/* Long-form Policy Body */}
            <article className="min-w-0 max-w-3xl space-y-10 text-[15.5px] leading-[1.78] text-[#2F3744] lg:col-span-8">
              <section className="border-b border-[#E4DFD5] pb-8">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  01. Scope &amp; Legal Commitment
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  Our Commitment to Families, Learners &amp; Visitors
                </h2>
                <p className="mt-3">
                  {schoolProfile.name} respects the privacy and dignity of parents, guardians,
                  prospective and enrolled learners, staff, alumni, and community members who use
                  this website. Personal information submitted through our online forms is handled
                  in accordance with the <strong>Kenya Data Protection Act, 2019</strong> and
                  applicable Ministry of Education guidelines.
                </p>
                <p className="mt-3">
                  By using our website, submitting an online inquiry or registration form, or
                  subscribing to school circulars, you acknowledge the practices described in this
                  policy. Every public submission form requires your explicit, affirmative consent
                  before any personal data is transmitted or saved.
                </p>
              </section>

              <section className="border-b border-[#E4DFD5] pb-8">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  02. Information We Collect
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  Personal Data Submitted Through Public Forms
                </h2>
                <p className="mt-3">
                  We practice strict data minimization and only request details necessary to answer
                  your request or manage school communications:
                </p>
                <div className="mt-5 divide-y divide-[#E4DFD5] rounded-lg border border-[#E4DFD5] bg-[#FAF8F5]">
                  <div className="p-4 sm:p-5">
                    <h3 className="font-serif text-base font-bold text-[#0E233F]">
                      Transfer &amp; Reporting Inquiries (Admissions Page)
                    </h3>
                    <p className="mt-1 text-sm text-[#4E5968]">
                      Parent or guardian full name, contact telephone number, learner full name,
                      preferred CBE pathway, boarding placement, and your consent confirmation record
                      (timestamp and policy version).
                    </p>
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-serif text-base font-bold text-[#0E233F]">
                      Direct Office Messages (Contact Page)
                    </h3>
                    <p className="mt-1 text-sm text-[#4E5968]">
                      Full name, email address, optional telephone number, selected school office or
                      department, your written message, and consent confirmation record.
                    </p>
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-serif text-base font-bold text-[#0E233F]">
                      Campus Event Registrations (Events RSVP)
                    </h3>
                    <p className="mt-1 text-sm text-[#4E5968]">
                      Full name, email address and/or telephone number, visitor category, number of
                      attendees, selected school event, and consent confirmation record.
                    </p>
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-serif text-base font-bold text-[#0E233F]">
                      Newsletter &amp; Circular Subscriptions (Website Footer)
                    </h3>
                    <p className="mt-1 text-sm text-[#4E5968]">
                      Email address, selected school community role (Parent/Guardian, Prospective
                      Student, Current Student, or Alumni/Community), and consent confirmation
                      record.
                    </p>
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-serif text-base font-bold text-[#0E233F]">
                      Authorized Staff Administration Sign-In
                    </h3>
                    <p className="mt-1 text-sm text-[#4E5968]">
                      Authorized school staff signing into the Content Management Portal authenticate
                      via verified Google Sign-In. Their verified email address, user ID, and
                      administrative action audit logs are stored solely for security and
                      accountability.
                    </p>
                  </div>
                </div>
              </section>

              <section className="border-b border-[#E4DFD5] pb-8">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  03. Purpose &amp; Lawful Basis of Processing
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  How We Use Collected Information
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>
                    <strong>Responding to Parent &amp; Transfer Inquiries:</strong> Reviewing Grade
                    11/continuing transfer availability, answering fee or Ministry Grade 10 reporting
                    questions, and arranging weekday school visits.
                  </li>
                  <li>
                    <strong>Event Planning &amp; Campus Security:</strong> Preparing visitor rosters
                    and seating/security clearance at the main gate for academic clinics, sports
                    galas, and school functions.
                  </li>
                  <li>
                    <strong>Official School Circulars:</strong> Sending term opening notices,
                    national education announcements (such as KJSEA and Senior School placement
                    updates), and key school dates to opted-in subscribers.
                  </li>
                  <li>
                    <strong>No Commercial Advertising or Data Selling:</strong>{' '}
                    {schoolProfile.name} never sells, rents, or trades personal information to third
                    parties, data brokers, or marketing networks.
                  </li>
                </ul>
              </section>

              <section className="border-b border-[#E4DFD5] pb-8">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  04. Children’s &amp; Learners’ Privacy
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  Protection of Minors Under Section 33 of the Data Protection Act
                </h2>
                <p className="mt-3">
                  Because our learners are minors, online admissions inquiries, transfer questions,
                  and campus visit requests must be submitted by a parent or legal guardian. We do
                  not knowingly display learners’ private personal contact details or sensitive
                  medical declarations on public web pages. Official NEMIS UPI verification,
                  academic transcripts, and signed medical records are submitted physically or through
                  official school registry channels during reporting rather than through public
                  website forms.
                </p>
              </section>

              <section className="border-b border-[#E4DFD5] pb-8">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  05. Storage, Security Safeguards &amp; Service Providers
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  How Your Submissions Are Protected
                </h2>
                <p className="mt-3">
                  Submissions from our public forms are stored in Google Cloud Firebase Firestore
                  under strict server-side security rules:
                </p>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>
                    <strong>Write-Only Public Submissions:</strong> Public visitors can submit new
                    records only after confirming consent, and cannot read, search, modify, or
                    delete any existing family or visitor record.
                  </li>
                  <li>
                    <strong>Verified Administrator Access:</strong> Only explicitly authorized school
                    administrators authenticated with verified Google accounts can view or export
                    inbox records.
                  </li>
                  <li>
                    <strong>Media Hosting &amp; External Links:</strong> Public campus photographs may
                    be served via Cloudinary CDN without embedding visitor personal data. Optional
                    external links (such as Google Maps directions, WhatsApp Admissions Desk, or
                    Ministry portals like KEMIS) are governed by those providers’ own privacy notices
                    once you choose to leave our site.
                  </li>
                </ul>
              </section>

              <section className="border-b border-[#E4DFD5] pb-8">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  06. Data Retention &amp; Your Rights
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  Retention Period &amp; How to Exercise Your Rights
                </h2>
                <p className="mt-3">
                  We retain parent inquiries, contact messages, and event RSVPs only for as long as
                  needed to complete the relevant academic year’s follow-up, auditing, or statutory
                  school record-keeping. Newsletter email addresses are retained until you ask to
                  unsubscribe or your record is removed by the school administrator.
                </p>
                <p className="mt-3">
                  Under the Kenya Data Protection Act, 2019, you have the right to request:
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  <li>Confirmation of what personal data the school holds about you;</li>
                  <li>Correction of inaccurate or outdated contact details;</li>
                  <li>Deletion (erasure) of your inquiry, message, RSVP, or newsletter email; and</li>
                  <li>Withdrawal of consent for non-essential browser preferences or newsletters.</li>
                </ul>
                <p className="mt-4">
                  To exercise any of these rights, please email{' '}
                  <a
                    href={`mailto:${schoolProfile.generalEmail}?subject=Data%20Protection%20Request`}
                    className="break-all font-semibold text-[#7D1D25] underline underline-offset-4"
                  >
                    {schoolProfile.generalEmail}
                  </a>{' '}
                  or call our school office at{' '}
                  <span className="font-semibold tabular-nums">{schoolProfile.phone}</span>.
                </p>
              </section>

              <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('cookies')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0E233F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16355E] sm:w-auto"
                >
                  View Cookie &amp; Storage Policy
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:w-auto"
                >
                  Contact School Office
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
