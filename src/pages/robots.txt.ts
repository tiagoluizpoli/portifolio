import type { APIRoute } from 'astro';

// Never block crawling: the test address relies on its "noindex" header being seen.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`, {
    headers: { 'content-type': 'text/plain' },
  });
