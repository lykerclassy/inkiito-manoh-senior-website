import { PRIVACY_EFFECTIVE_DATE } from '../data/schoolData';
import type { PageRoute, SchoolProfile } from '../types/school';
import { PageHeader } from '../components/PageHeader';

interface TermsOfUsePageProps {
  schoolProfile: SchoolProfile;
  onNavigate: (route: PageRoute) => void;
}

export function TermsOfUsePage({ schoolProfile, onNavigate }: TermsOfUsePageProps) {
  return (
    <div>
      <PageHeader
        kicker={`Official Website Terms · Effective ${PRIVACY_EFFECTIVE_DATE}`}
        title="Website Terms of Use & Official Disclaimers"
        description={`Rules governing use of the ${schoolProfile.name} official website, Ministry of Education Grade 10 placement notices, and verified fee payment channels.`}
        currentPageLabel="Terms of Use"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <article className="min-w-0 space-y-10 text-[15.5px] leading-[1.78] text-[#2F3744]">
            <section className="border-b border-[#E4DFD5] pb-8">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                01. Acceptance of Terms
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                Use of This Official School Website
              </h2>
              <p className="mt-3">
                By accessing or using the {schoolProfile.name} website, you agree to comply with
                these Terms of Use and our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="font-semibold text-[#7D1D25] underline underline-offset-4"
                >
                  Privacy &amp; Data Protection Policy
                </button>
                . You agree to use our inquiry, RSVP, and newsletter forms only for lawful
                educational, parent, alumni, or community communication purposes and never to submit
                false, abusive, or automated spam entries.
              </p>
            </section>

            <section className="border-b border-[#E4DFD5] pb-8">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                02. Grade 10 Placement &amp; Fee Payment Safeguard
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                Ministry Placement &amp; Anti-Fraud Notice
              </h2>
              <p className="mt-3">
                In accordance with Republic of Kenya Ministry of Education policy,{' '}
                <strong>
                  Grade 10 placement is conducted exclusively by the Ministry of Education
                </strong>{' '}
                following KJSEA results—not by individual schools or private agents. Submitting an
                online inquiry on this website does not grant or reserve a Grade 10 placement.
              </p>
              <p className="mt-3">
                Parents and guardians must never pay cash at the gate or send fees to personal mobile
                numbers. Official boarding fees published on our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('admissions')}
                  className="font-semibold text-[#7D1D25] underline underline-offset-4"
                >
                  Placement &amp; Fees page
                </button>{' '}
                are payable strictly via{' '}
                <strong>
                  Equity Bank – Kajiado Branch (INKIITO MANOH SECONDARY SCHOOL - BOARDING, Account
                  No. 0860276075894)
                </strong>{' '}
                or{' '}
                <strong>M-Pesa Paybill 247247 (Account No. 456011#ADM NO.)</strong>.
              </p>
            </section>

            <section className="border-b border-[#E4DFD5] pb-8">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                03. Accuracy of Notices, Term Dates &amp; News
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                Schedule Updates &amp; External Education Bulletins
              </h2>
              <p className="mt-3">
                While school administration strives to keep term dates, fee vote-heads, tender
                deadlines, and education news summaries accurate and up to date, official circulars
                issued directly by the Ministry of Education, KNEC, or signed school letters take
                precedence if schedules change.
              </p>
            </section>

            <section className="border-b border-[#E4DFD5] pb-8">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                04. Intellectual Property &amp; External Links
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                School Crest, Photography &amp; Third-Party Portals
              </h2>
              <p className="mt-3">
                The {schoolProfile.name} crest, motto (“{schoolProfile.mottoDisplay}”), original
                editorial copy, and campus photographs belong to the school and may not be reused
                for commercial purposes or misleading impersonation without prior written permission
                from the Chief Principal.
              </p>
              <p className="mt-3">
                Links to external systems (such as KEMIS, Google Maps, OpenStreetMap, or WhatsApp)
                are provided for parent convenience. {schoolProfile.name} is not responsible for
                the uptime or external policies of third-party websites. Our Contact &amp; Campus
                Directions page displays campus location data using OpenStreetMap tiles and public
                routing services.
              </p>
            </section>

            <section>
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                05. Governing Law &amp; Contact
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                Jurisdiction &amp; School Office Inquiries
              </h2>
              <p className="mt-3">
                These Terms of Use are governed by the laws of the Republic of Kenya. Any questions
                regarding these terms or official school notices may be directed to{' '}
                <a
                  href={`mailto:${schoolProfile.generalEmail}`}
                  className="break-all font-semibold text-[#7D1D25] underline underline-offset-4"
                >
                  {schoolProfile.generalEmail}
                </a>{' '}
                or <span className="font-semibold tabular-nums">{schoolProfile.phone}</span>.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0E233F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16355E] sm:w-auto"
                >
                  Privacy &amp; Data Protection Policy
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('cookies')}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:w-auto"
                >
                  Cookie &amp; Storage Notice
                </button>
              </div>
            </section>
          </article>
        </div>
      </section>
    </div>
  );
}
