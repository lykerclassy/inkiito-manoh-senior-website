import { ExternalLink, MapPin } from 'lucide-react';
import { CAMPUS_GPS_PLUS_CODE } from '../data/schoolData';
import type {
  ContactMessage,
  DepartmentContact,
  PageRoute,
  SchoolProfile,
} from '../types/school';
import { CampusLocationMap } from '../components/CampusLocationMap';
import { ContactSection } from '../components/ContactSection';
import { PageHeader } from '../components/PageHeader';

interface ContactPageProps {
  schoolProfile: SchoolProfile;
  departmentContacts: DepartmentContact[];
  onSubmitMessage: (
    payload: Omit<ContactMessage, 'id' | 'reference' | 'submittedAt'>
  ) => Promise<ContactMessage>;
  onNavigate: (route: PageRoute) => void;
}

export function ContactPage({
  schoolProfile,
  departmentContacts,
  onSubmitMessage,
  onNavigate,
}: ContactPageProps) {
  return (
    <div>
      <PageHeader
        kicker="School Administration & Visits"
        title={`Contact ${schoolProfile.name}`}
        description={`Connect directly with the Principal’s Office, Admissions Registrar, Bursar, or Boarding Welfare Desk in ${schoolProfile.location}.`}
        currentPageLabel="Contact Us"
        onNavigate={onNavigate}
      />

      {/* Department Contacts & Directions */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Direct Department Lines
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]">
                School Offices &amp; Visiting Hours
              </h2>
              <p className="mt-3 text-base text-[#4E5968]">
                Located in {schoolProfile.location} ({schoolProfile.postalAddress}). Walk-in
                visitors are welcomed at the Main Gate Reception during official hours.
              </p>
            </div>

            <aside className="min-w-0 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6 lg:col-span-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Campus Directions · {CAMPUS_GPS_PLUS_CODE}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E5968]">
                    {schoolProfile.directionsSummary}
                  </p>
                  <a
                    href={schoolProfile.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E233F] hover:text-[#7D1D25] hover:underline"
                  >
                    <span>Open {CAMPUS_GPS_PLUS_CODE} in Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </aside>
          </div>

          {departmentContacts.length > 0 && (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {departmentContacts.map((dept) => (
                <article
                  key={dept.id}
                  className="min-w-0 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-6"
                >
                  <p className="text-xs font-semibold text-[#7D1D25] uppercase">
                    {dept.hours}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-bold text-[#0E233F]">
                    {dept.office}
                  </h3>
                  <p className="mt-1 text-sm text-[#4E5968]">Officer: {dept.contactPerson}</p>
                  <div className="mt-4 space-y-1.5 border-t border-[#E4DFD5] pt-4 text-sm">
                    {dept.phone?.trim() && (
                      <p>
                        <span className="font-medium text-[#0E233F]">Phone:</span>{' '}
                        <a
                          href={`tel:${dept.phone.replace(/\s+/g, '')}`}
                          className="text-[#1E242B] tabular-nums hover:text-[#7D1D25]"
                        >
                          {dept.phone}
                        </a>
                      </p>
                    )}
                    {dept.email?.trim() && (
                      <p className="min-w-0">
                        <span className="font-medium text-[#0E233F]">Email:</span>{' '}
                        <a
                          href={`mailto:${dept.email.trim()}`}
                          className="break-all text-[#1E242B] hover:text-[#7D1D25]"
                        >
                          {dept.email}
                        </a>
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Live Interactive Campus Map */}
      <section
        aria-labelledby="campus-live-map-heading"
        className="border-t border-[#E4DFD5] bg-white py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
              Interactive Campus Map &amp; Route Preview
            </p>
            <h2
              id="campus-live-map-heading"
              className="mt-3 font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-tight font-bold text-[#0E233F]"
            >
              Find Us in Olooloitikosh, Kajiado West
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4E5968]">
              Explore the campus pin at GPS Plus Code{' '}
              <span className="font-mono font-semibold text-[#0E233F] tabular-nums">
                {CAMPUS_GPS_PLUS_CODE}
              </span>
              , switch between street and satellite layers, or preview driving distance from nearby
              Kajiado and Nairobi towns.
            </p>
          </div>

          <CampusLocationMap schoolProfile={schoolProfile} />
        </div>
      </section>

      <ContactSection
        schoolProfile={schoolProfile}
        onSubmitMessage={onSubmitMessage}
        onNavigate={onNavigate}
        kickerLabel="Send a Direct Message"
      />
    </div>
  );
}

