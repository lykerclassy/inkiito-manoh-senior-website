import { useCallback, useState } from 'react';
import { PRIVACY_POLICY_VERSION } from '../data/schoolData';
import type { CookieConsentDecision, CookieConsentPreferences } from '../types/school';

const CONSENT_STORAGE_KEY = 'imss_cookie_consent_v1';
const CONSENT_COOKIE_NAME = 'imss_consent_status';

const DEFAULT_PREFERENCES: CookieConsentPreferences = {
  version: PRIVACY_POLICY_VERSION,
  necessary: true,
  functional: false,
  externalMedia: false,
  decision: null,
  updatedAt: null,
};

function readStoredPreferences(): CookieConsentPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PREFERENCES;

    const decision: CookieConsentDecision | null =
      parsed.decision === 'accepted_all' ||
      parsed.decision === 'essential_only' ||
      parsed.decision === 'custom'
        ? parsed.decision
        : null;

    if (!decision) return DEFAULT_PREFERENCES;

    return {
      version: typeof parsed.version === 'string' && parsed.version ? parsed.version : PRIVACY_POLICY_VERSION,
      necessary: true,
      functional: Boolean(parsed.functional),
      externalMedia: Boolean(parsed.externalMedia),
      decision,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function writeConsentCookie(decision: CookieConsentDecision | null) {
  if (typeof document === 'undefined') return;
  try {
    const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
    if (!decision) {
      document.cookie = `${CONSENT_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax${
        isSecure ? '; Secure' : ''
      }`;
      return;
    }
    // Six months (180 days) first-party non-sensitive consent preference cookie
    document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(decision)}; path=/; max-age=15552000; SameSite=Lax${
      isSecure ? '; Secure' : ''
    }`;
  } catch {
    // Ignore cookie write errors in restricted iframe contexts
  }
}

function persistPreferences(prefs: CookieConsentPreferences) {
  try {
    if (prefs.decision) {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
    } else {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode blocks cleanly
  }
  writeConsentCookie(prefs.decision);
}

export function useCookieConsent() {
  const [preferences, setPreferences] = useState<CookieConsentPreferences>(() =>
    readStoredPreferences()
  );
  const [isPreferencesModalOpen, setIsPreferencesModalOpen] = useState(false);

  const hasDecided = preferences.decision !== null;

  const commitPreferences = useCallback((next: CookieConsentPreferences) => {
    persistPreferences(next);
    setPreferences(next);
    setIsPreferencesModalOpen(false);
  }, []);

  const acceptAll = useCallback(() => {
    commitPreferences({
      version: PRIVACY_POLICY_VERSION,
      necessary: true,
      functional: true,
      externalMedia: true,
      decision: 'accepted_all',
      updatedAt: new Date().toISOString(),
    });
  }, [commitPreferences]);

  const acceptEssentialOnly = useCallback(() => {
    commitPreferences({
      version: PRIVACY_POLICY_VERSION,
      necessary: true,
      functional: false,
      externalMedia: false,
      decision: 'essential_only',
      updatedAt: new Date().toISOString(),
    });
  }, [commitPreferences]);

  const saveCustomPreferences = useCallback(
    (functional: boolean, externalMedia: boolean) => {
      const decision: CookieConsentDecision =
        functional && externalMedia
          ? 'accepted_all'
          : !functional && !externalMedia
          ? 'essential_only'
          : 'custom';
      commitPreferences({
        version: PRIVACY_POLICY_VERSION,
        necessary: true,
        functional,
        externalMedia,
        decision,
        updatedAt: new Date().toISOString(),
      });
    },
    [commitPreferences]
  );

  const resetConsent = useCallback(() => {
    const cleared: CookieConsentPreferences = { ...DEFAULT_PREFERENCES };
    persistPreferences(cleared);
    setPreferences(cleared);
  }, []);

  return {
    preferences,
    hasDecided,
    isPreferencesModalOpen,
    openPreferences: () => setIsPreferencesModalOpen(true),
    closePreferences: () => setIsPreferencesModalOpen(false),
    acceptAll,
    acceptEssentialOnly,
    saveCustomPreferences,
    resetConsent,
  };
}
