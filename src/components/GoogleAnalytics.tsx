import { useEffect, useRef } from 'react';
import type { PageRoute } from '../types/school';

const GA_MEASUREMENT_ID = 'G-RQ8NR3NV0H';
const GA_SCRIPT_ID = 'ga4-gtag-script';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

interface GoogleAnalyticsProps {
  currentRoute: PageRoute;
  pagePath: string;
  analyticsAllowed: boolean;
}

export function GoogleAnalytics({
  currentRoute,
  pagePath,
  analyticsAllowed,
}: GoogleAnalyticsProps) {
  const initializedRef = useRef(false);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (initializedRef.current) return;

    window.dataLayer = window.dataLayer ?? [];
    window.gtag =
      window.gtag ??
      function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };

    window.gtag('consent', 'default', {
      analytics_storage: analyticsAllowed ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });

    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      anonymize_ip: true,
    });

    if (!document.getElementById(GA_SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = GA_SCRIPT_ID;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
      document.head.appendChild(script);
    }

    initializedRef.current = true;
  }, [analyticsAllowed]);

  useEffect(() => {
    if (!initializedRef.current || !window.gtag) return;
    window.gtag('consent', 'update', {
      analytics_storage: analyticsAllowed ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }, [analyticsAllowed]);

  useEffect(() => {
    if (typeof window === 'undefined' || !initializedRef.current || !window.gtag) return;
    // Never record staff admin CMS activity in public visitor analytics
    if (currentRoute === 'admin') {
      lastTrackedPathRef.current = null;
      return;
    }
    if (lastTrackedPathRef.current === pagePath) return;

    const timer = window.setTimeout(() => {
      window.gtag?.('event', 'page_view', {
        page_path: pagePath,
        page_title: document.title,
        page_location: window.location.href,
      });
      lastTrackedPathRef.current = pagePath;
    }, 120);

    return () => window.clearTimeout(timer);
  }, [currentRoute, pagePath]);

  return null;
}
