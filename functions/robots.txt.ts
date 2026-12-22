// Cloudflare Pages Function: serves /robots.txt anchored to the canonical HTTPS origin
const CANONICAL_ORIGIN = 'https://inkiitomanohseniorschool.co.ke';

export async function onRequestGet(): Promise<Response> {
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${CANONICAL_ORIGIN}/sitemap.xml\n`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
