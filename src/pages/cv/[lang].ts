import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';

export const prerender = false;

// The file each language downloads as. Anything else is a 404.
const fileNames: Record<string, string> = { en: 'Tiago-Poli-CV.pdf', pt: 'Tiago-Poli-Curriculo.pdf' };

// Read from R2 on every request, so uploading a new file under the same key changes the next download.
export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang ?? '';
  const fileName = Object.hasOwn(fileNames, lang) ? fileNames[lang] : undefined;
  const file = fileName && (await env.CV.get(`cv/cv-${lang}.pdf`));
  if (!file) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
  return new Response(file.body, {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${fileName}"`,
      'cache-control': 'no-cache',
      etag: file.httpEtag,
    },
  });
};
