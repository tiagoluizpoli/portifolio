import { bindings, defineConfig } from 'cf/config';
import { isNoindex, siteFor } from './src/site.ts';

// One Worker per environment, chosen by SITE_ENV at build time like the site's address.
const site = siteFor(process.env.SITE_ENV);

export default defineConfig({
  worker: {
    name: isNoindex(site) ? 'portfolio-test' : 'portfolio-live',
    compatibilityDate: '2026-12-01',
    domains: [new URL(site).hostname],
    workersDev: false,
    previewUrls: false,
    // Unknown addresses get the nearest 404.html with status 404: pt/404.html under /pt/, 404.html elsewhere.
    // The function routes run first: otherwise a browser opening one as a page, like a click on the CV link, gets that
    // 404 without reaching the function.
    assets: { notFoundHandling: '404-page', runWorkerFirst: ['/cv/*', '/api/*'] },
    // The private bucket Tiago uploads the CVs to (cv/cv-en.pdf, cv/cv-pt.pdf). It already exists; deploy with
    // --no-provision so nothing is created. Local runs use Cloudflare's local simulation, never the real bucket.
    env: { CV: bindings.r2({ name: 'portfolio' }) },
  },
});
