// The one place that knows each environment's address. Build with SITE_ENV=production for the live site.
export const sites = {
  test: 'https://develop.tiagopoli.dev',
  production: 'https://tiagopoli.dev',
} as const;

export type SiteEnv = keyof typeof sites;

export function siteFor(env: string | undefined): string {
  const name = env ?? 'test';
  if (!(name in sites))
    throw new Error(`Unknown SITE_ENV "${name}", expected one of: ${Object.keys(sites).join(', ')}`);
  return sites[name as SiteEnv];
}

/** Every address except the live one stays out of search results. */
export function isNoindex(site: string | URL | undefined): boolean {
  return String(site).replace(/\/$/, '') !== sites.production;
}

export const NOINDEX_HEADER = { name: 'X-Robots-Tag', value: 'noindex' } as const;

/** Function routes return their response through this, so the test address keeps "noindex" on every response. */
export function withSiteHeaders(response: Response): Response {
  if (!isNoindex(import.meta.env.SITE)) return response;
  // A copy, because a response from Cloudflare's cache or fetch has headers that can't be changed.
  const copy = new Response(response.body, response);
  copy.headers.set(NOINDEX_HEADER.name, NOINDEX_HEADER.value);
  return copy;
}
