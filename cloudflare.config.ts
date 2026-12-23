import { bindings, defineConfig } from 'cf/config';

// shortcut: only the test Worker exists; #75 adds the production Worker and its domain.
export default defineConfig({
  worker: {
    name: 'portfolio-test',
    compatibilityDate: '2026-12-01',
    domains: ['develop.tiagopoli.dev'],
    workersDev: false,
    previewUrls: false,
    // Unknown addresses get the nearest 404.html with status 404: pt/404.html under /pt/, 404.html elsewhere.
    assets: { notFoundHandling: '404-page' },
    // The private bucket Tiago uploads the CVs to (cv/cv-en.pdf, cv/cv-pt.pdf). It already exists; deploy with
    // --no-provision so nothing is created. Local runs use Cloudflare's local simulation, never the real bucket.
    env: { CV: bindings.r2({ name: 'portfolio' }) },
  },
});
