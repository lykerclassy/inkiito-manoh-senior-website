import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { PRIVACY_EFFECTIVE_DATE, PRIVACY_POLICY_VERSION } from '../data/schoolData';
import type { CookieConsentPreferences, PageRoute, SchoolProfile } from '../types/school';
import { PageHeader } from '../components/PageHeader';

interface CookiePolicyPageProps {
  schoolProfile: SchoolProfile;
  preferences: CookieConsentPreferences;
  onSaveCustomPreferences: (functional: boolean, externalMedia: boolean) => void;
  onAcceptAll: () => void;
  onAcceptEssentialOnly: () => void;
  onResetConsent: () => void;
  onNavigate: (route: PageRoute) => void;
}

const STORAGE_CATEGORIES = [
  {
    name: 'Consent Preference Storage',
    category: 'Strictly Necessary',
    storageType: 'First-party preference & notice status',
    retention: 'Up to 180 days (or until cleared)',
    purpose:
      'Remembers your privacy and cookie consent choices so the consent banner does not reappear on every page visit.',
  },
  {
    name: 'School Notices & Schedule Cache',
    category: 'Strictly Necessary',
    storageType: 'Local browser cache',
    retention: 'Temporary browser cache',
    purpose:
      'Keeps published school notices, academic schedules, and fee tables loading quickly on slower mobile connections.',
  },
  {
    name: 'Staff Admin Sign-In Session',
    category: 'Strictly Necessary (Staff Only)',
    storageType: 'Authenticated staff session storage',
    retention: 'Active sign-in session only',
    purpose:
      'Used strictly when authorized school administrators sign in to the Admin Portal via Google Authentication; inactive for public visitors.',
  },
  {
    name: 'Functional & External Media Preferences',
    category: 'Optional (User Consent)',
    storageType: 'User preference setting',
    retention: 'Up to 180 days',
    purpose:
      'Authorizes optional interface conveniences and embedded map or portal previews where enabled. This website does not run advertising trackers.',
  },
];

export function CookiePolicyPage({
  schoolProfile,
  preferences,
  onSaveCustomPreferences,
  onAcceptAll,
  onAcceptEssentialOnly,
  onResetConsent,
  onNavigate,
}: CookiePolicyPageProps) {
  const [functional, setFunctional] = useState(preferences.functional);
  const [externalMedia, setExternalMedia] = useState(preferences.externalMedia);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setFunctional(preferences.functional);
    setExternalMedia(preferences.externalMedia);
  }, [preferences.functional, preferences.externalMedia, preferences.decision]);

  const handleSave = () => {
    onSaveCustomPreferences(functional, externalMedia);
    setStatusMessage('Your cookie and storage preferences have been saved.');
  };

  return (
    <div>
      <PageHeader
        kicker={`Cookie & Browser Storage Notice · Effective ${PRIVACY_EFFECTIVE_DATE}`}
        title="Cookie Policy & Consent Controls"
        description={`Transparent breakdown of browser storage categories used on the ${schoolProfile.name} website, with direct controls to update or withdraw optional consent anytime.`}
        currentPageLabel="Cookie Policy"
        onNavigate={onNavigate}
      />

      <section className="bg-white py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Interactive Consent Control Panel */}
            <aside className="min-w-0 lg:col-span-5">
              <div className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-5 sm:p-7">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                      Live Preference Center · v{PRIVACY_POLICY_VERSION}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-bold text-[#0E233F]">
                      Manage Cookie &amp; Storage Consent
                    </h2>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#4E5968]">
                  Current status:{' '}
                  <span className="font-semibold text-[#0E233F]">
                    {preferences.decision === 'accepted_all'
                      ? 'All Preferences Accepted'
                      : preferences.decision === 'essential_only'
                      ? 'Strictly Necessary Only'
                      : preferences.decision === 'custom'
                      ? 'Custom Selection Saved'
                      : 'No Decision Recorded Yet'}
                  </span>
                  {preferences.updatedAt && (
                    <span className="block text-xs text-[#64748B]">
                      Last updated:{' '}
                      {new Intl.DateTimeFormat('en-KE', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(preferences.updatedAt))}
                    </span>
                  )}
                </p>

                <div className="mt-5 space-y-3">
                  <div className="rounded-md border border-[#E4DFD5] bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0E233F]">
                        Strictly Necessary Storage
                      </p>
                      <span className="text-xs font-semibold text-[#0F766E]">Always Active</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E5968]">
                      Required for saving your consent decision, caching official school notices,
                      and protecting form security.
                    </p>
                  </div>

                  <label className="flex cursor-pointer items-start justify-between gap-3 rounded-md border border-[#E4DFD5] bg-white p-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0E233F]">
                        Functional Site Preferences
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#4E5968]">
                        Remembers convenient interface preferences across visits (such as preferred
                        section view filters).
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={functional}
                      onChange={(e) => {
                        setFunctional(e.target.checked);
                        setStatusMessage(null);
                      }}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#7D1D25]"
                    />
                  </label>

                  <label className="flex cursor-pointer items-start justify-between gap-3 rounded-md border border-[#E4DFD5] bg-white p-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0E233F]">
                        External Maps &amp; Media Links
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#4E5968]">
                        Permits loading optional third-party campus media previews and external link
                        enhancements when opened.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={externalMedia}
                      onChange={(e) => {
                        setExternalMedia(e.target.checked);
                        setStatusMessage(null);
                      }}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#7D1D25]"
                    />
                  </label>
                </div>

                {statusMessage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-4 flex items-center gap-2 rounded-md border border-[#0F766E]/30 bg-white px-3.5 py-2.5 text-xs font-medium text-[#0F766E]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 break-words">{statusMessage}</span>
                  </div>
                )}

                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md bg-[#0E233F] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16355E]"
                  >
                    Save Preferences
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptAll();
                      setStatusMessage('Accepted all cookie and preference categories.');
                    }}
                    className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md bg-[#7D1D25] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
                  >
                    Accept All
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onAcceptEssentialOnly();
                      setStatusMessage('Updated to Strictly Necessary storage only.');
                    }}
                    className="text-xs font-semibold text-[#0E233F] underline decoration-[#D4CEC2] underline-offset-4 hover:text-[#7D1D25]"
                  >
                    Use Essential Only
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetConsent();
                      setStatusMessage('Consent preference cleared. You can choose again below.');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#4E5968] hover:text-[#7D1D25]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Choice</span>
                  </button>
                </div>
              </div>
            </aside>

            {/* Explanation + Plain-English Storage Categories */}
            <article className="min-w-0 max-w-3xl space-y-9 text-[15.5px] leading-[1.78] text-[#2F3744] lg:col-span-7">
              <section className="border-b border-[#E4DFD5] pb-7">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  01. What Cookies &amp; Browser Storage Are
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  How Our School Website Uses Browser Storage
                </h2>
                <p className="mt-3">
                  Cookies and browser storage are small preferences stored by your web browser so
                  websites can remember essential choices, protect form security, and keep school
                  bulletins loading smoothly.
                </p>
                <p className="mt-3">
                  {schoolProfile.name} keeps browser storage to a minimum.{' '}
                  <strong>
                    We do not use advertising cookies, behavioral profiling, or third-party ad
                    trackers.
                  </strong>
                </p>
              </section>

              <section className="border-b border-[#E4DFD5] pb-7">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  02. Browser Storage Categories &amp; Purpose
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  Categories Used &amp; Why We Need Them
                </h2>

                {/* Mobile Stacked Cards (< sm) */}
                <div className="mt-4 space-y-3 sm:hidden">
                  {STORAGE_CATEGORIES.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] p-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-base font-bold text-[#0E233F]">
                          {item.name}
                        </h3>
                        <span className="text-xs font-semibold text-[#7D1D25]">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#64748B]">{item.storageType}</p>
                      <p className="mt-2 text-sm leading-relaxed text-[#4E5968]">{item.purpose}</p>
                      <p className="mt-2 text-xs font-medium text-[#0E233F]">
                        Retention: {item.retention}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Desktop & Tablet Table (>= sm) */}
                <div className="mt-4 hidden overflow-x-auto rounded-lg border border-[#E4DFD5] sm:block">
                  <table className="w-full divide-y divide-[#E4DFD5] text-left text-sm">
                    <thead className="bg-[#FAF8F5] text-xs font-semibold tracking-wider text-[#0E233F] uppercase">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Storage Purpose
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Category
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Why It Is Used &amp; Retention
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DFD5] bg-white">
                      {STORAGE_CATEGORIES.map((item) => (
                        <tr key={item.name} className="align-top">
                          <td className="px-4 py-3.5 text-sm font-semibold text-[#0E233F]">
                            {item.name}
                            <span className="mt-0.5 block text-xs font-normal text-[#64748B]">
                              {item.storageType}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs font-semibold text-[#7D1D25]">
                            {item.category}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-[#4E5968]">
                            <p>{item.purpose}</p>
                            <p className="mt-1 text-xs text-[#64748B]">
                              Retention: {item.retention}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  03. Browser Controls &amp; Further Questions
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-[#0E233F]">
                  Controlling Cookies in Your Browser
                </h2>
                <p className="mt-3">
                  In addition to our Live Preference Center on this page, you can block or clear
                  cookies and site data anytime through your browser settings (Chrome, Safari,
                  Firefox, or Edge). Disabling strictly necessary storage will prompt you for
                  consent again on future visits and may affect staff Admin sign-in sessions.
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() => onNavigate('privacy')}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#0E233F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16355E] sm:w-auto"
                  >
                    Read Full Privacy Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('terms')}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:w-auto"
                  >
                    Read Terms of Use
                  </button>
                </div>
              </section>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
