import { defineConfig } from 'cf/config';

// shortcut: only the test Worker exists; #75 adds the production Worker and its domain.
export default defineConfig({
  worker: {
    name: 'portfolio-test',
    compatibilityDate: '2026-12-01',
    domains: ['develop.tiagopoli.dev'],
    workersDev: false,
    previewUrls: false,
  },
});
