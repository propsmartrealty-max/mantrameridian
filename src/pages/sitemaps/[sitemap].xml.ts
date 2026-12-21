import type { APIRoute } from 'astro';

export const prerender = true;

export function getStaticPaths() {
  return [
    { params: { sitemap: 'properties-1' } },
    { params: { sitemap: 'properties-2' } },
    { params: { sitemap: 'properties-3' } },
    { params: { sitemap: 'properties-4' } },
    { params: { sitemap: 'properties-5' } },
    { params: { sitemap: 'properties-6' } },
    { params: { sitemap: 'properties-7' } },
    { params: { sitemap: 'properties-8' } },
    { params: { sitemap: 'properties-9' } },
    { params: { sitemap: 'properties-10' } },
    { params: { sitemap: 'properties-11' } },
  ];
}

export const GET: APIRoute = async () => {
  // Programmatic /properties/* routes are noindex, follow; do not serve them in XML sitemaps.
  return new Response('Gone', {
    status: 410,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex'
    }
  });
};
