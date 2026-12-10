import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  LogOut,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { SCHOOL_LOGO_PATH, SCHOOL_PROFILE } from '../data/schoolData';
import type { PageRoute, SchoolProfile } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface AdminAuthGateProps {
  schoolProfile?: SchoolProfile;
  user: User | null;
  authReady: boolean;
  roleChecking: boolean;
  authLoading: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function AdminAuthGate({
  schoolProfile = SCHOOL_PROFILE,
  user,
  authReady,
  roleChecking,
  authLoading,
  authError,
  onSignIn,
  onSignOut,
  onNavigate,
}: AdminAuthGateProps) {
  const [copiedUid, setCopiedUid] = useState(false);
  const isEmbeddedFrame =
    typeof window !== 'undefined' && window.self !== window.top;
  const adminTabUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/admin` : '/admin';

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2500);
    } catch {
      setCopiedUid(false);
    }
  };

  const portalTopBar = (
    <header className="sticky top-0 z-30 border-b border-[#E4DFD5] bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-3.5 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <ImageWithFallback
            src={SCHOOL_LOGO_PATH}
            alt={`${schoolProfile.name} crest`}
            className="h-9 w-9 shrink-0 rounded-full border border-[#E4DFD5] bg-white object-contain p-0.5"
          />
          <div className="min-w-0">
            <p className="truncate font-serif text-sm font-bold text-[#0E233F] sm:text-base">
              {schoolProfile.shortName}
            </p>
            <p className="text-[11px] font-semibold tracking-wider text-[#7D1D25] uppercase">
              Administration Portal
            </p>
          </div>
        </div>

        <nav aria-label="Return to public website" className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onNavigate('admissions')}
            className="hidden text-xs font-semibold text-[#4A5568] transition-colors hover:text-[#0E233F] sm:inline-flex"
          >
            Admissions
          </button>
          <button
            type="button"
            onClick={() => onNavigate('announcements')}
            className="hidden text-xs font-semibold text-[#4A5568] transition-colors hover:text-[#0E233F] sm:inline-flex"
          >
            Notices
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9] sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Landing Page</span>
          </button>
        </nav>
      </div>
    </header>
  );

  if (!authReady || roleChecking) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
        {portalTopBar}
        <section className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="w-full max-w-md rounded-lg border border-[#E4DFD5] bg-white p-8">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-[#F2EFE9]" />
              <div className="space-y-2">
                <div className="h-4 w-40 rounded bg-[#F2EFE9]" />
                <div className="h-3 w-28 rounded bg-[#FAF8F5]" />
              </div>
            </div>
            <div className="mt-6 space-y-3">
              <div className="h-6 w-3/4 rounded bg-[#F2EFE9]" />
              <div className="h-4 w-full rounded bg-[#FAF8F5]" />
              <div className="h-4 w-5/6 rounded bg-[#FAF8F5]" />
            </div>
            <div className="mt-8 h-11 w-full rounded-md bg-[#F2EFE9]" />
          </div>
        </section>
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
        {portalTopBar}
        <section className="flex flex-1 items-center justify-center px-3.5 py-10 sm:px-6 sm:py-14">
          <div className="w-full max-w-lg rounded-lg border border-[#E4DFD5] bg-white p-5 sm:p-8">
            <div className="flex items-center gap-3.5 border-b border-[#E4DFD5] pb-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#E4DFD5] bg-[#FDF5F5] text-[#7D1D25]">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                  Access Restricted
                </p>
                <h1 className="font-serif text-xl font-bold text-[#0E233F] sm:text-2xl">
                  Administrator Authorization Required
                </h1>
              </div>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#4A5568]">
              {authError && (
                <div
                  role="alert"
                  className="rounded-md border border-[#7D1D25]/40 bg-[#FDF5F5] p-3.5 text-xs font-medium text-[#7D1D25]"
                >
                  {authError}
                </div>
              )}

              <p>
                You are signed in as{' '}
                <strong className="break-all text-[#0E233F]">{user.email ?? 'Unknown User'}</strong>,
                which is not authorized in the {schoolProfile.name} CMS administrator registry.
              </p>
              {!user.emailVerified && (
                <p className="rounded-md border border-[#7D1D25]/30 bg-[#FDF5F5] p-3 text-xs font-medium text-[#7D1D25]">
                  Your Google email address is not marked as verified. Only verified accounts may
                  access administrative records.
                </p>
              )}
              <p>
                To request editor access from the school Super Administrator, share your Firebase User
                UID below:
              </p>
              <div className="flex flex-col gap-2 rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-3 sm:flex-row sm:items-center sm:justify-between">
                <code className="break-all font-mono text-xs text-[#0E233F]">{user.uid}</code>
                <button
                  type="button"
                  onClick={handleCopyUid}
                  className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded border border-[#D4CEC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#0E233F] hover:bg-[#F2EFE9]"
                >
                  {copiedUid ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy UID</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-[#E4DFD5] pt-6 sm:flex-row">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#7D1D25] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#61141B]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Sign Out &amp; Switch Account</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#D4CEC2] bg-white px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Website</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
      {portalTopBar}
      <section className="flex flex-1 items-center justify-center px-3.5 py-10 sm:px-6 sm:py-14">
        <div className="w-full max-w-md rounded-lg border border-[#E4DFD5] bg-white p-5 sm:p-8">
          <div className="flex items-center gap-3.5 border-b border-[#E4DFD5] pb-6">
            <ImageWithFallback
              src={SCHOOL_LOGO_PATH}
              alt={`${schoolProfile.name} crest`}
              className="h-12 w-12 shrink-0 rounded-full border border-[#E4DFD5] bg-white object-contain p-1"
            />
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#7D1D25] uppercase">
                {schoolProfile.shortName} · Admin Console
              </p>
              <h1 className="font-serif text-xl font-bold text-[#0E233F] sm:text-2xl">
                CMS &amp; Portal Sign In
              </h1>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <p className="text-sm leading-relaxed text-[#4A5568]">
              Authenticate with an authorized school Google administrator account to update school
              profile details, CBE pathways, fee schedules, news, notices, and review submitted forms.
            </p>

            <div className="rounded-md border border-[#E4DFD5] bg-[#FAF8F5] p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0E233F]" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-[#4A5568]">
                  Protected by Firebase Authentication &amp; role-based Firestore security rules. Public
                  school pages serve statically without loading authentication scripts.
                </p>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-md border border-[#7D1D25]/40 bg-[#FDF5F5] p-3.5 text-xs leading-relaxed font-medium text-[#7D1D25]"
              >
                {authError}
              </div>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={authLoading}
                onClick={onSignIn}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-3 rounded-md bg-[#0E233F] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#17365E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                  <path
                    fill="#FFFFFF"
                    d="M21.35 11.1h-9.17v2.92h5.27c-.45 2.38-2.55 4.02-5.27 4.02a5.88 5.88 0 0 1 0-11.76c1.55 0 2.95.58 4.02 1.54l2.18-2.18A8.93 8.93 0 0 0 12.18 3a9 9 0 1 0 0 18c5.18 0 8.62-3.64 8.62-8.76 0-.59-.07-1.15-.18-1.66Z"
                  />
                </svg>
                <span>{authLoading ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>

              {isEmbeddedFrame && (
                <a
                  href={adminTabUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#D4CEC2] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Admin Sign-In in New Tab (if popup is blocked)</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-[#D4CEC2] bg-white px-5 py-2.5 text-sm font-semibold text-[#0E233F] transition-colors hover:bg-[#F2EFE9]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to School Website</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
