// Cloudflare Pages Function: dynamically serves /sitemap.xml with live origin, Firestore lastmod dates, and published news article URLs
interface CloudflareContext {
  request: Request;
}

const FIRESTORE_PROJECT_ID = 'dazzling-precept-t7cdj';
const FIRESTORE_DATABASE_ID = 'ai-studio-inkiitomanohseni-d402b0ab-2846-4d2d-9fe0-c4bc318ae52f';

const PUBLIC_PATHS: Array<{ path: string; changefreq: string; priority: string; section?: string }> = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8', section: 'identity' },
  { path: '/academics', changefreq: 'monthly', priority: '0.9', section: 'academics' },
  { path: '/academics/departments', changefreq: 'monthly', priority: '0.8', section: 'academics' },
  { path: '/academics/calendar', changefreq: 'monthly', priority: '0.8', section: 'academics' },
  { path: '/events', changefreq: 'weekly', priority: '0.8', section: 'bulletins' },
  { path: '/admissions', changefreq: 'weekly', priority: '0.9', section: 'academics' },
  { path: '/news', changefreq: 'daily', priority: '0.9', section: 'bulletins' },
  { path: '/campus-life', changefreq: 'monthly', priority: '0.8', section: 'media' },
  { path: '/gallery', changefreq: 'monthly', priority: '0.8', section: 'media' },
  { path: '/announcements', changefreq: 'weekly', priority: '0.8', section: 'bulletins' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8', section: 'identity' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.5', section: 'identity' },
  { path: '/cookies', changefreq: 'yearly', priority: '0.5', section: 'identity' },
  { path: '/terms', changefreq: 'yearly', priority: '0.5', section: 'identity' },
];

interface FirestoreValue {
  stringValue?: string;
  timestampValue?: string;
  mapValue?: { fields?: Record<string, FirestoreValue> };
  arrayValue?: { values?: FirestoreValue[] };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

const CANONICAL_ORIGIN = 'https://inkiitomanohseniorschool.co.ke';
const SITE_SECTION_IDS = ['identity', 'academics', 'bulletins', 'media', 'settings'] as const;

interface FirestoreDoc {
  name?: string;
  updateTime?: string;
  fields?: Record<string, FirestoreValue>;
}

async function fetchSiteContentMetadata(): Promise<{
  sectionDates: Record<string, string>;
  articleEntries: Array<{ path: string; lastmod?: string }>;
}> {
  const sectionDates: Record<string, string> = {};
  const articleEntries: Array<{ path: string; lastmod?: string }> = [];

  try {
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DATABASE_ID}/documents/site_content`;
    const responses = await Promise.all(
      SITE_SECTION_IDS.map(async (id) => {
        try {
          const response = await fetch(`${baseUrl}/${id}`, {
            headers: { Accept: 'application/json' },
          });
          if (!response.ok) return null;
          const doc = (await response.json()) as FirestoreDoc;
          return { id, doc };
        } catch {
          return null;
        }
      })
    );

    for (const entry of responses) {
      if (!entry) continue;
      const { id, doc } = entry;
      const rawTime = doc.fields?.updatedAt?.timestampValue || doc.updateTime;
      if (rawTime) {
        const isoDay = rawTime.slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(isoDay)) {
          sectionDates[id] = isoDay;
        }
      }

      if (id === 'bulletins') {
        const posts = doc.fields?.data?.mapValue?.fields?.newsPosts?.arrayValue?.values ?? [];
        const seen = new Set<string>();
        for (const item of posts) {
          const fields = item.mapValue?.fields;
          if (!fields) continue;
          const customSlug = fields.slug?.stringValue ? slugifyTitle(fields.slug.stringValue) : '';
          const titleSlug = fields.title?.stringValue ? slugifyTitle(fields.title.stringValue) : '';
          const postId = fields.id?.stringValue?.trim() || '';
          const slug = customSlug || titleSlug || postId;
          if (!slug || seen.has(slug)) continue;
          seen.add(slug);

          const rawDate = fields.isoDate?.stringValue?.slice(0, 10);
          articleEntries.push({
            path: `/news/${slug}`,
            lastmod: rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : undefined,
          });
        }
      }
    }
  } catch {
    // Gracefully fall back to static paths if Firestore REST is unreachable
  }

  return { sectionDates, articleEntries };
}

export async function onRequestGet(_context: CloudflareContext): Promise<Response> {
  const origin = CANONICAL_ORIGIN;
  const fallbackDate = new Date().toISOString().slice(0, 10);
  const { sectionDates, articleEntries } = await fetchSiteContentMetadata();
  const latestOverall =
    Object.values(sectionDates).sort().pop() || fallbackDate;

  const baseEntries = PUBLIC_PATHS.map((entry) => {
    const lastmod =
      (entry.section && sectionDates[entry.section]) || latestOverall || fallbackDate;
    const loc = `${origin}${entry.path}`;
    return [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${entry.changefreq}</changefreq>`,
      `    <priority>${entry.priority}</priority>`,
      '  </url>',
    ].join('\n');
  });

  const newsXmlEntries = articleEntries.map((article) => {
    const lastmod = article.lastmod || sectionDates.bulletins || latestOverall || fallbackDate;
    const loc = `${origin}${article.path}`;
    return [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '    <changefreq>monthly</changefreq>',
      '    <priority>0.8</priority>',
      '  </url>',
    ].join('\n');
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...baseEntries, ...newsXmlEntries].join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
