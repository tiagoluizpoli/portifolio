import { getSecret } from 'astro:env/server';
import type { APIRoute } from 'astro';
import { FAKE_GITHUB_HEADER, GITHUB_GRAPHQL, cachedCounters } from '../../counters';

export const prerender = false;

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

// The page asks this for fresh numbers and keeps its own on any failure, so a failure carries no detail.
export const GET: APIRoute = async ({ request }) => {
  const { hostname } = new URL(request.url);
  // A deployed Worker is never on a local host, so it always asks the real GitHub.
  const fake = LOCAL_HOSTS.has(hostname) ? request.headers.get(FAKE_GITHUB_HEADER) : null;
  // Cloudflare's own cache for this location; the DOM types don't know `default`.
  const { default: cache } = caches as CacheStorage & { default: Cache };
  const token = fake ? 'fake' : getSecret('COUNTERS_GITHUB_TOKEN');
  try {
    const counters = await cachedCounters({
      endpoint: fake ?? GITHUB_GRAPHQL,
      token,
      cache,
      now: Date.now,
    });
    return Response.json(counters);
  } catch {
    return Response.json({ error: 'GitHub is unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
};
