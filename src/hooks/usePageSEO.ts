import { useEffect } from 'react';
import { PAGE_SEO, SCHOOL_LOGO_PATH } from '../data/schoolData';
import type { PageRoute, PageSEOConfig } from '../types/school';

export interface ExtraPageSEO {
  keywords?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown> | null;
}

const DEFAULT_KEYWORDS =
  'Inkiito Manoh Senior School, Inkiito Manoh Secondary School, Kenya Senior School, CBE Senior School Pathways, Kajiado School, KJSEA, Grade 10 Admissions Kenya';

const CANONICAL_ORIGIN = 'https://inkiitomanohseniorschool.co.ke';

function getCanonicalOrigin(): string {
  if (typeof window === 'undefined') return CANONICAL_ORIGIN;
  const { hostname, origin } = window.location;
  if (
    hostname === 'inkiitomanohseniorschool.co.ke' ||
    hostname === 'www.inkiitomanohseniorschool.co.ke'
  ) {
    return CANONICAL_ORIGIN;
  }
  return origin;
}

export function usePageSEO(
  route: PageRoute,
  overrideConfig?: PageSEOConfig,
  extraSeo?: ExtraPageSEO
) {
  useEffect(() => {
    const config = overrideConfig ?? PAGE_SEO[route] ?? PAGE_SEO.home;
    const rawPath = extraSeo?.canonicalPath || config.path || '/';
    const effectivePath =
      rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.replace(/\/+$/, '') : rawPath;
    const canonicalOrigin = getCanonicalOrigin();
    document.title = config.title;

    const updateMeta = (selector: string, content: string) => {
      const element = document.querySelector<HTMLMetaElement>(selector);
      if (element) {
        element.setAttribute('content', content);
      }
    };

    updateMeta('meta[name="description"]', config.description);
    updateMeta('meta[name="keywords"]', extraSeo?.keywords || DEFAULT_KEYWORDS);
    updateMeta('meta[property="og:type"]', extraSeo?.ogType || 'website');
    updateMeta('meta[property="og:title"]', config.title);
    updateMeta('meta[property="og:description"]', config.description);
    updateMeta('meta[name="twitter:title"]', config.title);
    updateMeta('meta[name="twitter:description"]', config.description);

    const safeImage =
      extraSeo?.ogImage && !extraSeo.ogImage.startsWith('data:')
        ? extraSeo.ogImage
        : SCHOOL_LOGO_PATH;
    const absoluteImage = safeImage.startsWith('http')
      ? safeImage
      : `${canonicalOrigin}${safeImage.startsWith('/') ? '' : '/'}${safeImage}`;
    updateMeta('meta[property="og:image"]', absoluteImage);
    updateMeta('meta[name="twitter:image"]', absoluteImage);

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', route === 'admin' ? 'noindex, nofollow' : 'index, follow');

    const canonicalUrl = `${canonicalOrigin}${effectivePath}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    updateMeta('meta[property="og:url"]', canonicalUrl);

    const existingJsonLd = document.getElementById('dynamic-page-jsonld');
    if (extraSeo?.jsonLd && route !== 'admin') {
      const scriptEl =
        existingJsonLd instanceof HTMLScriptElement
          ? existingJsonLd
          : document.createElement('script');
      scriptEl.id = 'dynamic-page-jsonld';
      scriptEl.type = 'application/ld+json';
      scriptEl.textContent = JSON.stringify(extraSeo.jsonLd);
      if (!existingJsonLd) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [route, overrideConfig, extraSeo]);
}
