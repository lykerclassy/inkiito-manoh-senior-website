// Cloudflare Pages Function: dynamically serves /sitemap.xml with live origin and Firestore lastmod dates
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
  { path: '/news', changefreq: 'weekly', priority: '0.9', section: 'bulletins' },
  { path: '/campus-life', changefreq: 'monthly', priority: '0.8', section: 'media' },
  { path: '/gallery', changefreq: 'monthly', priority: '0.8', section: 'media' },
  { path: '/announcements', changefreq: 'weekly', priority: '0.8', section: 'bulletins' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8', section: 'identity' },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function fetchSectionUpdatedDates(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/${FIRESTORE_DATABASE_ID}/documents/site_content?pageSize=10`;
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return result;
    const json = (await response.json()) as {
      documents?: Array<{
        name?: string;
        updateTime?: string;
        fields?: { updatedAt?: { timestampValue?: string } };
      }>;
    };
    for (const doc of json.documents ?? []) {
      const id = doc.name?.split('/').pop();
      const rawTime = doc.fields?.updatedAt?.timestampValue || doc.updateTime;
      if (id && rawTime) {
        const isoDay = rawTime.slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(isoDay)) {
          result[id] = isoDay;
        }
      }
    }
  } catch {
    // Gracefully fall back to current date if Firestore REST is unreachable
  }
  return result;
}

export async function onRequestGet(context: CloudflareContext): Promise<Response> {
  const url = new URL(context.request.url);
  const origin = url.origin;
  const fallbackDate = new Date().toISOString().slice(0, 10);
  const sectionDates = await fetchSectionUpdatedDates();
  const latestOverall =
    Object.values(sectionDates).sort().pop() || fallbackDate;

  const entries = PUBLIC_PATHS.map((entry) => {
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
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
