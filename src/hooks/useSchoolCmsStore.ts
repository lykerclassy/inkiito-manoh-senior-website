import { useEffect, useState } from 'react';
import {
  ACHIEVEMENTS,
  CAMPUS_GALLERY_ITEMS,
  HERO_SLIDES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_NEWS_POSTS,
  PAGE_SEO,
  UPCOMING_EVENTS,
} from '../data/schoolData';
import type {
  AchievementItem,
  CampusGalleryItem,
  HeroSlide,
  NewsletterSubscriber,
  NewsletterSubscriberRole,
  PageRoute,
  PageSEOConfig,
  SchoolAnnouncement,
  SchoolCmsState,
  SchoolEvent,
  SchoolNewsPost,
} from '../types/school';

const CMS_STORAGE_KEY = 'inkiito_manoh_cms_store_v1';
const LEGACY_ANNOUNCEMENTS_KEY = 'inkiito_manoh_announcements_v1';

function createDefaultCmsState(): SchoolCmsState {
  return {
    newsPosts: INITIAL_NEWS_POSTS,
    announcements: INITIAL_ANNOUNCEMENTS,
    events: UPCOMING_EVENTS,
    achievements: ACHIEVEMENTS,
    heroSlides: HERO_SLIDES,
    galleryItems: CAMPUS_GALLERY_ITEMS,
    newsletterSubscribers: [],
    seoByRoute: { ...PAGE_SEO },
    lastUpdated: new Date().toISOString(),
  };
}

function loadInitialCmsState(): SchoolCmsState {
  const defaults = createDefaultCmsState();

  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SchoolCmsState>;
      return {
        newsPosts:
          Array.isArray(parsed.newsPosts) && parsed.newsPosts.length > 0
            ? parsed.newsPosts
            : defaults.newsPosts,
        announcements:
          Array.isArray(parsed.announcements) && parsed.announcements.length > 0
            ? parsed.announcements
            : defaults.announcements,
        events:
          Array.isArray(parsed.events) && parsed.events.length > 0
            ? parsed.events
            : defaults.events,
        achievements:
          Array.isArray(parsed.achievements) && parsed.achievements.length > 0
            ? parsed.achievements
            : defaults.achievements,
        heroSlides:
          Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
            ? parsed.heroSlides
            : defaults.heroSlides,
        galleryItems:
          Array.isArray(parsed.galleryItems) && parsed.galleryItems.length > 0
            ? parsed.galleryItems
            : defaults.galleryItems,
        newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
          ? parsed.newsletterSubscribers
          : defaults.newsletterSubscribers,
        seoByRoute: {
          ...defaults.seoByRoute,
          ...(parsed.seoByRoute ?? {}),
        },
        lastUpdated: parsed.lastUpdated ?? defaults.lastUpdated,
      };
    }

    // Migrate legacy announcements storage key cleanly if present
    const legacyRaw = window.localStorage.getItem(LEGACY_ANNOUNCEMENTS_KEY);
    if (legacyRaw) {
      const legacyAnnouncements = JSON.parse(legacyRaw) as SchoolAnnouncement[];
      if (Array.isArray(legacyAnnouncements) && legacyAnnouncements.length > 0) {
        return {
          ...defaults,
          announcements: legacyAnnouncements,
        };
      }
    }
  } catch {
    // Fallback cleanly to bundled static defaults
  }

  return defaults;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function triggerFileDownload(filename: string, mimeType: string, contents: string) {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function useSchoolCmsStore() {
  const [cms, setCms] = useState<SchoolCmsState>(() => loadInitialCmsState());

  useEffect(() => {
    try {
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cms));
    } catch {
      // Ignore browser storage quota errors cleanly
    }
  }, [cms]);

  const stamp = () => new Date().toISOString();

  // News CRUD
  const addNewsPost = (post: SchoolNewsPost) => {
    setCms((prev) => ({
      ...prev,
      newsPosts: [post, ...prev.newsPosts],
      lastUpdated: stamp(),
    }));
  };

  const updateNewsPost = (updated: SchoolNewsPost) => {
    setCms((prev) => ({
      ...prev,
      newsPosts: prev.newsPosts.map((item) => (item.id === updated.id ? updated : item)),
      lastUpdated: stamp(),
    }));
  };

  const deleteNewsPost = (id: string) => {
    setCms((prev) => ({
      ...prev,
      newsPosts: prev.newsPosts.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  // Announcements & Adverts CRUD
  const addAnnouncement = (newItem: SchoolAnnouncement) => {
    setCms((prev) => {
      const normalized = newItem.pinned
        ? prev.announcements.map((item) => ({ ...item, pinned: false }))
        : prev.announcements;
      return {
        ...prev,
        announcements: [newItem, ...normalized],
        lastUpdated: stamp(),
      };
    });
  };

  const updateAnnouncement = (updated: SchoolAnnouncement) => {
    setCms((prev) => {
      const normalized = updated.pinned
        ? prev.announcements.map((item) =>
            item.id === updated.id ? updated : { ...item, pinned: false }
          )
        : prev.announcements.map((item) => (item.id === updated.id ? updated : item));
      return {
        ...prev,
        announcements: normalized,
        lastUpdated: stamp(),
      };
    });
  };

  const togglePinAnnouncement = (id: string) => {
    setCms((prev) => {
      const target = prev.announcements.find((item) => item.id === id);
      const willPin = !(target?.pinned ?? false);
      return {
        ...prev,
        announcements: prev.announcements.map((item) => ({
          ...item,
          pinned: item.id === id ? willPin : willPin ? false : item.pinned,
        })),
        lastUpdated: stamp(),
      };
    });
  };

  const deleteAnnouncement = (id: string) => {
    setCms((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  // Events CRUD
  const addEvent = (evt: SchoolEvent) => {
    setCms((prev) => ({
      ...prev,
      events: [evt, ...prev.events],
      lastUpdated: stamp(),
    }));
  };

  const deleteEvent = (id: string) => {
    setCms((prev) => ({
      ...prev,
      events: prev.events.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  // Achievements CRUD
  const addAchievement = (ach: AchievementItem) => {
    setCms((prev) => ({
      ...prev,
      achievements: [ach, ...prev.achievements],
      lastUpdated: stamp(),
    }));
  };

  const deleteAchievement = (id: string) => {
    setCms((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  // Hero Slider CRUD
  const addHeroSlide = (slide: HeroSlide) => {
    setCms((prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, slide],
      lastUpdated: stamp(),
    }));
  };

  const updateHeroSlide = (updated: HeroSlide) => {
    setCms((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s) => (s.id === updated.id ? updated : s)),
      lastUpdated: stamp(),
    }));
  };

  const deleteHeroSlide = (id: string) => {
    setCms((prev) => {
      if (prev.heroSlides.length <= 1) return prev;
      return {
        ...prev,
        heroSlides: prev.heroSlides.filter((s) => s.id !== id),
        lastUpdated: stamp(),
      };
    });
  };

  // Gallery CRUD
  const addGalleryItem = (item: CampusGalleryItem) => {
    setCms((prev) => ({
      ...prev,
      galleryItems: [item, ...prev.galleryItems],
      lastUpdated: stamp(),
    }));
  };

  const deleteGalleryItem = (id: string) => {
    setCms((prev) => ({
      ...prev,
      galleryItems: prev.galleryItems.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  // Newsletter Subscribers CRUD & CSV Export
  const addNewsletterSubscriber = (
    rawEmail: string,
    role: NewsletterSubscriberRole = 'Parent / Guardian'
  ): {
    ok: boolean;
    alreadySubscribed?: boolean;
    subscriber?: NewsletterSubscriber;
    error?: string;
  } => {
    const normalizedEmail = rawEmail.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    const existing = cms.newsletterSubscribers.find(
      (item) => item.email.toLowerCase() === normalizedEmail
    );
    if (existing) {
      return { ok: true, alreadySubscribed: true, subscriber: existing };
    }

    const newSubscriber: NewsletterSubscriber = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      email: normalizedEmail,
      role,
      subscribedAt: stamp(),
    };

    setCms((prev) => {
      if (
        prev.newsletterSubscribers.some(
          (item) => item.email.toLowerCase() === normalizedEmail
        )
      ) {
        return prev;
      }
      return {
        ...prev,
        newsletterSubscribers: [newSubscriber, ...prev.newsletterSubscribers],
        lastUpdated: stamp(),
      };
    });

    return { ok: true, subscriber: newSubscriber };
  };

  const deleteNewsletterSubscriber = (id: string) => {
    setCms((prev) => ({
      ...prev,
      newsletterSubscribers: prev.newsletterSubscribers.filter((item) => item.id !== id),
      lastUpdated: stamp(),
    }));
  };

  const exportSubscribersCsv = () => {
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const header = 'Email,Subscriber Role,Subscribed At';
    const rows = cms.newsletterSubscribers.map((sub) =>
      [escapeCsv(sub.email), escapeCsv(sub.role), escapeCsv(sub.subscribedAt)].join(',')
    );
    const csv = [header, ...rows].join('\n');
    triggerFileDownload(
      'inkiito-manoh-newsletter-subscribers.csv',
      'text/csv;charset=utf-8',
      csv
    );
  };

  // SEO Metadata Update
  const updatePageSeo = (route: PageRoute, config: PageSEOConfig) => {
    setCms((prev) => ({
      ...prev,
      seoByRoute: {
        ...prev.seoByRoute,
        [route]: config,
      },
      lastUpdated: stamp(),
    }));
  };

  // Static Deployment Export & Import Helpers
  const exportStaticBundleJson = () => {
    const payload = JSON.stringify(cms, null, 2);
    triggerFileDownload('inkiito-manoh-static-cms-bundle.json', 'application/json', payload);
  };

  const exportSitemapXml = () => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://inkiitomanoh.sc.ke';
    const today = new Date().toISOString().split('T')[0];

    const publicRoutes = (Object.keys(cms.seoByRoute) as PageRoute[]).filter(
      (route) => route !== 'admin'
    );

    const urlEntries = publicRoutes
      .map((route) => {
        const cfg = cms.seoByRoute[route];
        const loc = route === 'home' ? `${origin}/` : `${origin}/#${cfg.path}`;
        const priority =
          route === 'home' ? '1.0' : route === 'admissions' || route === 'news' ? '0.9' : '0.8';
        return [
          '  <url>',
          `    <loc>${escapeXml(loc)}</loc>`,
          `    <lastmod>${today}</lastmod>`,
          '    <changefreq>weekly</changefreq>',
          `    <priority>${priority}</priority>`,
          '  </url>',
        ].join('\n');
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
    triggerFileDownload('sitemap.xml', 'application/xml', xml);
  };

  const importStaticBundleJson = (jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<SchoolCmsState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON structure.' };
      }

      const defaults = createDefaultCmsState();
      setCms({
        newsPosts: Array.isArray(parsed.newsPosts) ? parsed.newsPosts : defaults.newsPosts,
        announcements: Array.isArray(parsed.announcements)
          ? parsed.announcements
          : defaults.announcements,
        events: Array.isArray(parsed.events) ? parsed.events : defaults.events,
        achievements: Array.isArray(parsed.achievements)
          ? parsed.achievements
          : defaults.achievements,
        heroSlides:
          Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
            ? parsed.heroSlides
            : defaults.heroSlides,
        galleryItems: Array.isArray(parsed.galleryItems)
          ? parsed.galleryItems
          : defaults.galleryItems,
        newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
          ? parsed.newsletterSubscribers
          : defaults.newsletterSubscribers,
        seoByRoute: {
          ...defaults.seoByRoute,
          ...(parsed.seoByRoute ?? {}),
        },
        lastUpdated: stamp(),
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file. Please export a valid CMS bundle.' };
    }
  };

  const resetAllToDefaults = () => {
    const defaults = createDefaultCmsState();
    setCms(defaults);
    try {
      window.localStorage.removeItem(LEGACY_ANNOUNCEMENTS_KEY);
    } catch {
      // Ignore storage errors cleanly
    }
  };

  return {
    cms,
    addNewsPost,
    updateNewsPost,
    deleteNewsPost,
    addAnnouncement,
    updateAnnouncement,
    togglePinAnnouncement,
    deleteAnnouncement,
    addEvent,
    deleteEvent,
    addAchievement,
    deleteAchievement,
    addHeroSlide,
    updateHeroSlide,
    deleteHeroSlide,
    addGalleryItem,
    deleteGalleryItem,
    addNewsletterSubscriber,
    deleteNewsletterSubscriber,
    exportSubscribersCsv,
    updatePageSeo,
    exportStaticBundleJson,
    exportSitemapXml,
    importStaticBundleJson,
    resetAllToDefaults,
  };
}

