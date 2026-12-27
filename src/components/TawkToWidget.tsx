import { useEffect, useRef } from 'react';

const TAWK_SCRIPT_ID = 'tawk-to-script';
const TAWK_EMBED_URL = 'https://embed.tawk.to/6b3122ea8331e403d2e68090/1karv0pdj';

interface TawkApi {
  onLoad?: () => void;
  hideWidget?: () => void;
  showWidget?: () => void;
  minimize?: () => void;
}

declare global {
  interface Window {
    Tawk_API?: TawkApi;
    Tawk_LoadStart?: Date;
  }
}

interface TawkToWidgetProps {
  /** Whether the visitor is on a public route where live chat belongs */
  enabled: boolean;
  /** Hide temporarily during full-screen modals, popups, or mobile cookie prompt */
  hidden: boolean;
}

export function TawkToWidget({ enabled, hidden }: TawkToWidgetProps) {
  const shouldShow = enabled && !hidden;
  const shouldShowRef = useRef(shouldShow);
  shouldShowRef.current = shouldShow;

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    const applyVisibility = () => {
      try {
        if (shouldShowRef.current) {
          window.Tawk_API?.showWidget?.();
        } else {
          window.Tawk_API?.minimize?.();
          window.Tawk_API?.hideWidget?.();
        }
      } catch {
        // Ignore third-party widget timing errors
      }
    };

    const existingApi = window.Tawk_API ?? {};
    const prevOnLoad = existingApi.onLoad;
    window.Tawk_API = {
      ...existingApi,
      onLoad: () => {
        prevOnLoad?.();
        applyVisibility();
      },
    };
    window.Tawk_LoadStart = window.Tawk_LoadStart ?? new Date();

    if (!document.getElementById(TAWK_SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = TAWK_SCRIPT_ID;
      script.async = true;
      script.src = TAWK_EMBED_URL;
      script.charset = 'UTF-8';
      script.setAttribute('crossorigin', '*');
      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        document.head.appendChild(script);
      }
    } else {
      applyVisibility();
    }
  }, [enabled]);

  useEffect(() => {
    const apply = () => {
      try {
        if (shouldShow) {
          window.Tawk_API?.showWidget?.();
        } else {
          window.Tawk_API?.minimize?.();
          window.Tawk_API?.hideWidget?.();
        }
      } catch {
        // Ignore third-party widget timing errors
      }
    };
    apply();
    const retryTimer = window.setTimeout(apply, 600);
    return () => window.clearTimeout(retryTimer);
  }, [shouldShow]);

  return null;
}
