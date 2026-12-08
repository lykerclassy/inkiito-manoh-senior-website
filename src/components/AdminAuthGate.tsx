import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import { SCHOOL_INFO, SCHOOL_LOGO_PATH } from '../data/schoolData';
import type { PageRoute } from '../types/school';
import { ImageWithFallback } from './ImageWithFallback';

interface AdminAuthGateProps {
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

  // Loading / Verifying skeleton matching the centered portal card
  if (!authReady || roleChecking) {
    return (
      <section className="flex min-h-[calc(100vh-120px)] items-center justify-center bg-[#F8FAFC] px-4 py-16">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-slate-200" />
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-slate-200" />
              <div className="h-3 w-28 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-6 space-y-3">
            <div className="h-6 w-3/4 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-5/6 rounded bg-slate-100" />
          </div>
          <div className="mt-8 h-11 w-full rounded-md bg-slate-200" />
        </div>
      </section>
    );
  }

  // Signed in with an unauthorized account
  if (user) {
    return (
      <section className="flex min-h-[calc(100vh-120px)] items-center justify-center bg-[#F8FAFC] px-4 py-14 sm:px-6">
        <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-7 sm:p-9">
          <div className="flex items-center gap-3.5 border-b border-slate-200 pb-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#FFF5F5] text-[#7A1C24]">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
                Access Restricted
              </p>
              <h1 className="font-serif text-xl font-bold text-[#0B1F3A] sm:text-2xl">
                Administrator Authorization Required
              </h1>
            </div>
          </div>

          <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600">
            <p>
              You are currently signed in as{' '}
              <strong className="break-all text-[#0B1F3A]">{user.email ?? 'Unknown User'}</strong>,
              which is not authorized in the {SCHOOL_INFO.name} CMS administrator registry.
            </p>
            {!user.emailVerified && (
              <p className="rounded-md border border-[#7A1C24]/30 bg-[#FFF5F5] p-3 text-xs font-medium text-[#7A1C24]">
                Your Google email address is not marked as verified. Only verified accounts may
                access administrative records.
              </p>
            )}
            <p>
              To request editor access from the school Super Administrator, share your Firebase User
              UID below:
            </p>
            <div className="flex flex-col gap-2 rounded-md border border-slate-200 bg-[#F8FAFC] p-3 sm:flex-row sm:items-center sm:justify-between">
              <code className="break-all font-mono text-xs text-[#0B1F3A]">{user.uid}</code>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-50"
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

          <div className="mt-7 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#7A1C24] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E131A]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out &amp; Switch Account</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Website</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Unauthenticated Login View
  return (
    <section className="flex min-h-[calc(100vh-120px)] items-center justify-center bg-[#F8FAFC] px-4 py-14 sm:px-6">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-7 sm:p-9">
        <div className="flex items-center gap-3.5 border-b border-slate-200 pb-6">
          <ImageWithFallback
            src={SCHOOL_LOGO_PATH}
            alt="Inkiito Manoh Senior School crest"
            className="h-12 w-12 shrink-0 rounded-full border border-slate-200 bg-white object-contain p-1"
          />
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#7A1C24] uppercase">
              {SCHOOL_INFO.shortName} · Admin Console
            </p>
            <h1 className="font-serif text-xl font-bold text-[#0B1F3A] sm:text-2xl">
              CMS &amp; SEO Sign In
            </h1>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <p className="text-sm leading-relaxed text-slate-600">
            Authenticate with an authorized school Google administrator account to publish news
            articles, notices, posters, events, SEO metadata, and retrieve newsletter subscribers.
          </p>

          <div className="rounded-md border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0B1F3A]" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-slate-600">
                Protected by Firebase Authentication &amp; role-based Firestore security rules. Public
                school pages continue serving statically at full speed.
              </p>
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-md border border-[#7A1C24]/40 bg-[#FFF5F5] p-3.5 text-xs font-medium text-[#7A1C24]"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-3 rounded-md bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#132D54] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                <path
                  fill="#FFFFFF"
                  d="M21.35 11.1h-9.17v2.92h5.27c-.45 2.38-2.55 4.02-5.27 4.02a5.88 5.88 0 0 1 0-11.76c1.55 0 2.95.58 4.02 1.54l2.18-2.18A8.93 8.93 0 0 0 12.18 3a9 9 0 1 0 0 18c5.18 0 8.62-3.64 8.62-8.76 0-.59-.07-1.15-.18-1.66Z"
                />
              </svg>
              <span>{authLoading ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to School Website</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
