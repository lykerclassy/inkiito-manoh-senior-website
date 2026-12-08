import { DEPARTMENT_CONTACTS, SCHOOL_INFO } from '../data/schoolData';
import type { PageRoute } from '../types/school';
import { ContactSection } from '../components/ContactSection';
import { PageHeader } from '../components/PageHeader';

interface ContactPageProps {
  onNavigate: (route: PageRoute) => void;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  return (
    <div>
      <PageHeader
        kicker="School Administration & Visits"
        title="Contact Inkiito Manoh Senior School"
        description="Connect directly with the Principal’s Office, Admissions Registrar, Bursar, or Boarding Welfare Desk in Kajiado County."
        currentPageLabel="Contact Us"
        onNavigate={onNavigate}
      />

      {/* Department Contacts Directory */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              01. Direct Department Lines
            </p>
            <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0B1F3A]">
              School Offices &amp; Visiting Hours
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Located in {SCHOOL_INFO.location} ({SCHOOL_INFO.postalAddress}). Walk-in visitors
              are welcomed at the Main Gate Reception during official hours.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {DEPARTMENT_CONTACTS.map((dept) => (
              <article
                key={dept.office}
                className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-6"
              >
                <p className="text-xs font-semibold text-[#7A1C24] uppercase">
                  {dept.hours}
                </p>
                <h3 className="mt-2 font-serif text-xl font-bold text-[#0B1F3A]">
                  {dept.office}
                </h3>
                <p className="mt-1 text-sm text-slate-600">Officer: {dept.contactPerson}</p>
                <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-4 text-sm">
                  <p>
                    <span className="font-medium text-[#0B1F3A]">Phone:</span>{' '}
                    <a
                      href={`tel:${dept.phone.replace(/\s+/g, '')}`}
                      className="text-slate-700 tabular-nums hover:text-[#7A1C24]"
                    >
                      {dept.phone}
                    </a>
                  </p>
                  <p>
                    <span className="font-medium text-[#0B1F3A]">Email:</span>{' '}
                    <a
                      href={`mailto:${dept.email}`}
                      className="text-slate-700 hover:text-[#7A1C24]"
                    >
                      {dept.email}
                    </a>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Main Validated Contact Form */}
      <ContactSection kickerLabel="02. Send a Direct Message" />
    </div>
  );
}
