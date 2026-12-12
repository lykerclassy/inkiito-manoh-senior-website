import { useEffect, useState } from 'react';
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import type { CookieConsentPreferences, PageRoute } from '../types/school';

interface CookieConsentBannerProps {
  schoolName: string;
  preferences: CookieConsentPreferences;
  hasDecided: boolean;
  isPreferencesModalOpen: boolean;
  onOpenPreferences: () => void;
  onClosePreferences: () => void;
  onAcceptAll: () => void;
  onAcceptEssentialOnly: () => void;
  onSaveCustomPreferences: (functional: boolean, externalMedia: boolean) => void;
  onNavigate: (route: PageRoute) => void;
}

export function CookieConsentBanner({
  schoolName,
  preferences,
  hasDecided,
  isPreferencesModalOpen,
  onOpenPreferences,
  onClosePreferences,
  onAcceptAll,
  onAcceptEssentialOnly,
  onSaveCustomPreferences,
  onNavigate,
}: CookieConsentBannerProps) {
  const [functional, setFunctional] = useState(preferences.functional);
  const [externalMedia, setExternalMedia] = useState(preferences.externalMedia);

  useEffect(() => {
    setFunctional(preferences.functional);
    setExternalMedia(preferences.externalMedia);
  }, [preferences.functional, preferences.externalMedia, isPreferencesModalOpen]);

  useEffect(() => {
    if (!isPreferencesModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClosePreferences();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPreferencesModalOpen, onClosePreferences]);

  return (
    <>
      {!hasDecided && !isPreferencesModalOpen && (
        <aside
          role="region"
          aria-label="Cookie and privacy consent banner"
          className="no-print fixed inset-x-0 bottom-0 z-50 border-t-2 border-[#7D1D25] bg-[#0E233F] text-slate-100 shadow-2xl"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8 lg:py-3.5">
            <div className="min-w-0">
              <p className="text-xs leading-relaxed text-slate-200 sm:text-[13px]">
                <span className="font-semibold text-white">Privacy &amp; Cookies:</span>{' '}
                {schoolName} uses strictly necessary browser storage to run official notices and
                secure forms, plus optional preferences if accepted. No ad trackers are used.{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="font-semibold text-[#E5C17B] underline decoration-[#E5C17B]/50 underline-offset-4 hover:text-white"
                >
                  Privacy Policy
                </button>{' '}
                ·{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('cookies')}
                  className="font-semibold text-[#E5C17B] underline decoration-[#E5C17B]/50 underline-offset-4 hover:text-white"
                >
                  Cookie Notice
                </button>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={onOpenPreferences}
                className="col-span-2 inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-white/25 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/10 sm:col-span-1"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preferences</span>
              </button>
              <button
                type="button"
                onClick={onAcceptEssentialOnly}
                className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-md border border-white/30 bg-[#16355E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E4478] sm:px-3.5"
              >
                Essential Only
              </button>
              <button
                type="button"
                onClick={onAcceptAll}
                className="inline-flex min-h-[38px] items-center justify-center whitespace-nowrap rounded-md bg-[#7D1D25] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319] sm:px-4"
              >
                Accept All
              </button>
            </div>
          </div>
        </aside>
      )}

      {isPreferencesModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-prefs-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onClosePreferences();
            }
          }}
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-[#08162B]/70 p-2.5 backdrop-blur-xs sm:items-center sm:p-6"
        >
          <div className="flex max-h-[calc(100dvh-1.25rem)] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-[#E4DFD5] bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]">
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4DFD5] bg-[#FAF8F5] px-5 py-4 sm:px-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#7D1D25]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                    Consent &amp; Storage Settings
                  </p>
                  <h2
                    id="cookie-prefs-modal-title"
                    className="mt-0.5 font-serif text-xl font-bold text-[#0E233F]"
                  >
                    Manage Cookie &amp; Privacy Preferences
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClosePreferences}
                aria-label="Close cookie preferences dialog"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[#4E5968] transition-colors hover:bg-[#E4DFD5]/60 hover:text-[#0E233F]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 sm:p-6">
              <p className="text-sm leading-relaxed text-[#4E5968]">
                Choose which optional browser preferences you allow on the {schoolName} website.
                We never use third-party ad trackers. Review our full{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClosePreferences();
                    onNavigate('privacy');
                  }}
                  className="font-semibold text-[#7D1D25] underline underline-offset-4"
                >
                  Privacy Policy
                </button>{' '}
                or{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClosePreferences();
                    onNavigate('cookies');
                  }}
                  className="font-semibold text-[#7D1D25] underline underline-offset-4"
                >
                  Cookie Notice
                </button>
                .
              </p>

              <div className="space-y-3">
                <div className="rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0E233F]">
                      Strictly Necessary Storage
                    </p>
                    <span className="text-xs font-semibold text-[#0F766E]">Always Active</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4E5968]">
                    Essential to remember your consent decision, load published school bulletins,
                    and protect admissions, contact, and staff sign-in forms.
                  </p>
                </div>

                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-md border border-[#E4DFD5] bg-white p-4 hover:bg-[#FAF8F5]/60">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0E233F]">
                      Functional Site Preferences
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E5968]">
                      Remembers helpful interface conveniences such as display filters across visits.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={functional}
                    onChange={(e) => setFunctional(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#7D1D25]"
                  />
                </label>

                <label className="flex cursor-pointer items-start justify-between gap-4 rounded-md border border-[#E4DFD5] bg-white p-4 hover:bg-[#FAF8F5]/60">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0E233F]">
                      External Maps &amp; Media Links
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E5968]">
                      Enables enhanced previews for external campus directions and school portals.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={externalMedia}
                    onChange={(e) => setExternalMedia(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#7D1D25]"
                  />
                </label>
              </div>
            </div>

            <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-[#E4DFD5] bg-[#FAF8F5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                onClick={onAcceptEssentialOnly}
                className="inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-md border border-[#D4CEC2] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
              >
                Essential Only
              </button>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onSaveCustomPreferences(functional, externalMedia)}
                  className="inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-md border border-[#0E233F] bg-white px-4 py-2 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#0E233F] hover:text-white"
                >
                  Save Selection
                </button>
                <button
                  type="button"
                  onClick={onAcceptAll}
                  className="inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-md bg-[#7D1D25] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5F1319]"
                >
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
