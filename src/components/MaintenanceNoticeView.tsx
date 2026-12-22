import { Clock, Eye, Mail, MapPin, Phone, ShieldCheck, Wrench } from 'lucide-react';
import { SCHOOL_LOGO_PATH } from '../data/schoolData';
import type { PageRoute, SchoolProfile, SiteAvailabilityConfig } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface MaintenanceNoticeViewProps {
  schoolProfile: SchoolProfile;
  availability: SiteAvailabilityConfig;
  canBypassPreview: boolean;
  onBypassPreview: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function MaintenanceNoticeView({
  schoolProfile,
  availability,
  canBypassPreview,
  onBypassPreview,
  onNavigate,
}: MaintenanceNoticeViewProps) {
  const safeWhatsappUrl = /^https?:\/\//i.test(schoolProfile.whatsappUrl.trim())
    ? schoolProfile.whatsappUrl.trim()
    : null;

  return (
    <section
      aria-label="Scheduled school website update notice"
      className="flex min-h-screen flex-col justify-between bg-[#FAF8F5] text-[#17202E]"
    >
      <header className="border-b border-[#E4DFD5] bg-white">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <ImageWithFallback
              src={SCHOOL_LOGO_PATH}
              alt={`${schoolProfile.name} crest`}
              className="h-11 w-11 shrink-0 rounded-full border border-[#D6CFC2] bg-white object-contain p-0.5"
            />
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-bold text-[#0E233F] sm:text-lg">
                {schoolProfile.name}
              </p>
              <p className="text-[11px] font-semibold tracking-wider text-[#7D1D25] uppercase">
                “{schoolProfile.mottoDisplay}” · {schoolProfile.location}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-3.5 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#7D1D25]" aria-hidden="true" />
            <span>Staff Admin</span>
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid w-full gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-white p-6 sm:p-10 lg:col-span-7">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Scheduled Website Maintenance</span>
              </p>

              <h1 className="mt-4 font-serif text-[clamp(1.75rem,3.4vw,2.65rem)] leading-[1.15] font-bold text-[#0E233F]">
                {availability.headline}
              </h1>

              <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#4A5568]">
                {availability.message}
              </p>

              {availability.expectedReturn && (
                <div className="mt-6 flex items-center gap-2.5 border-t border-[#E4DFD5] pt-5 text-sm font-medium text-[#0E233F]">
                  <Clock className="h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  <span>Expected Restoration: {availability.expectedReturn}</span>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {safeWhatsappUrl && (
                <a
                  href={safeWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5F1319]"
                >
                  WhatsApp Admissions Desk
                </a>
              )}
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
              >
                Staff CMS Sign In
              </button>
              {canBypassPreview && (
                <button
                  type="button"
                  onClick={onBypassPreview}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#0E233F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#17365E]"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Preview Updated Site</span>
                </button>
              )}
            </div>
          </div>

          <aside className="flex flex-col justify-between rounded-lg border border-[#E4DFD5] bg-[#F2EFE9] p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                Direct School Desk
              </p>
              <h2 className="mt-2 font-serif text-xl font-bold text-[#0E233F]">
                Need Immediate Assistance?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5568]">
                Parents, guardians, and prospective Grade 10 families may reach our administration
                office directly during working hours.
              </p>

              <dl className="mt-6 space-y-4 border-t border-[#D6CFC2] pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#4A5568]">Telephone Line</dt>
                    <dd className="mt-0.5 font-mono font-semibold text-[#0E233F]">
                      {schoolProfile.phone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold text-[#4A5568]">Admissions &amp; Office Email</dt>
                    <dd className="mt-0.5 break-all font-medium text-[#0E233F]">
                      {schoolProfile.admissionsEmail?.trim() || schoolProfile.generalEmail}
                    </dd>
                    {schoolProfile.admissionsEmail?.trim() &&
                      schoolProfile.generalEmail &&
                      schoolProfile.admissionsEmail.trim() !== schoolProfile.generalEmail && (
                        <dd className="mt-0.5 break-all text-xs text-[#4A5568]">
                          {schoolProfile.generalEmail}
                        </dd>
                      )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold text-[#4A5568]">Campus &amp; Postal Address</dt>
                    <dd className="mt-0.5 text-[#0E233F]">
                      {schoolProfile.location} · {schoolProfile.postalAddress}
                    </dd>
                    <dd className="mt-0.5 text-xs text-[#4A5568]">{schoolProfile.officeHours}</dd>
                  </div>
                </div>
              </dl>
            </div>

            <p className="mt-6 border-t border-[#D6CFC2] pt-4 text-xs text-[#4A5568]">
              {schoolProfile.category} · {schoolProfile.curriculum}
            </p>
          </aside>
        </div>
      </div>

      <footer className="border-t border-[#E4DFD5] bg-white py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[#4A5568] sm:px-6 lg:px-8">
          <span>
            © {new Date().getFullYear()} {schoolProfile.name}. All rights reserved.
          </span>
          <span>Official School Administration</span>
        </div>
      </footer>
    </section>
  );
}
