// Cloudflare Pages Function: dynamically serves /robots.txt anchored to the active deployment origin
interface CloudflareContext {
  request: Request;
}

export async function onRequestGet(context: CloudflareContext): Promise<Response> {
  const url = new URL(context.request.url);
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${url.origin}/sitemap.xml\n`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
