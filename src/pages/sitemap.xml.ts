import type { APIRoute } from 'astro';
import { languages } from '../content';

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const alternates = [
    ...Object.values(languages).map(
      (l) => `<xhtml:link rel="alternate" hreflang="${l.htmlLang}" href="${url(l.path)}"/>`,
    ),
    `<xhtml:link rel="alternate" hreflang="x-default" href="${url(languages.en.path)}"/>`,
  ].join('');
  const urls = Object.values(languages)
    .map((l) => `<url><loc>${url(l.path)}</loc>${alternates}</url>`)
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>\n`,
    { headers: { 'content-type': 'application/xml' } },
  );
};
