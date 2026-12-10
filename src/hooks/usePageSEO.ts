import { useEffect } from 'react';
import { PAGE_SEO } from '../data/schoolData';
import type { PageRoute, PageSEOConfig } from '../types/school';

export function usePageSEO(route: PageRoute, overrideConfig?: PageSEOConfig) {
  useEffect(() => {
    const config = overrideConfig ?? PAGE_SEO[route] ?? PAGE_SEO.home;
    document.title = config.title;

    const updateMeta = (selector: string, content: string) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      if (element) {
        element.setAttribute('content', content);
      }
    };

    updateMeta('meta[name="description"]', config.description);
    updateMeta('meta[property="og:title"]', config.title);
    updateMeta('meta[property="og:description"]', config.description);
    updateMeta('meta[name="twitter:title"]', config.title);
    updateMeta('meta[name="twitter:description"]', config.description);

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', route === 'admin' ? 'noindex, nofollow' : 'index, follow');

    const canonicalUrl = `${window.location.origin}${config.path}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    updateMeta('meta[property="og:url"]', canonicalUrl);
  }, [route, overrideConfig]);
}
