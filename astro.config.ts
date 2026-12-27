import { appendFile } from 'node:fs/promises';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { readContactSettings } from './src/contact';
import saved from './src/content/counters.json' with { type: 'json' };
import { type Counters, GITHUB_GRAPHQL, fetchCounters } from './src/counters';
import { NOINDEX_HEADER, isNoindex, siteFor } from './src/site';

const site = siteFor(process.env.SITE_ENV);
// Fails the build here, before any page renders, when a contact setting is missing or malformed.
const contact = readContactSettings(process.env);

// A build never depends on GitHub: without a token, or when GitHub fails, it uses the saved numbers.
async function countersForBuild(): Promise<Counters> {
  try {
    const counters = await fetchCounters({ endpoint: GITHUB_GRAPHQL, token: process.env.COUNTERS_GITHUB_TOKEN });
    console.log('Counters: from GitHub.');
    return counters;
  } catch (error) {
    // Only src/counters.ts's fixed messages, which never hold the token.
    const { message } = error as Error;
    console.log(`Counters: saved numbers from src/content/counters.json (${message})`);
    return saved;
  }
}
const counters = await countersForBuild();

export default defineConfig({
  site,
  // Pages are static by default; a function route opts out with `export const prerender = false`.
  adapter: cloudflare({ imageService: 'passthrough' }),
  // No session storage, so the adapter provisions no KV namespace.
  session: false,
  // pt/404.astro must become pt/404.html, the file Cloudflare serves for unknown addresses under /pt/.
  build: { format: 'preserve' },
  vite: {
    plugins: [tailwindcss()],
    define: { __CONTACT__: JSON.stringify(contact), __COUNTERS__: JSON.stringify(counters) },
  },
  // It would lie over the phone's menu bar.
  devToolbar: { enabled: false },
  integrations: [
    {
      name: 'noindex-headers',
      hooks: {
        // Static files never reach the Worker, so they get "noindex" from Cloudflare's _headers file.
        // Append, because the adapter writes its own rules there.
        'astro:build:done': async ({ dir }) => {
          if (!isNoindex(site)) return;
          await appendFile(new URL('_headers', dir), `/*\n  ${NOINDEX_HEADER.name}: ${NOINDEX_HEADER.value}\n`);
        },
      },
    },
  ],
});
