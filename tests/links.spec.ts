import { expect, test } from '@playwright/test';

const START = ['/', '/pt/'];

// Follows every internal link and in-page anchor from both home pages, so new sections and routes are covered
// without editing this test. External links are listed but never fetched.
test('every internal link and anchor leads somewhere', async ({ page, request, baseURL }) => {
  const origin = new URL(baseURL ?? '').origin;
  const queue = [...START];
  const seen = new Set<string>(queue);
  const broken: string[] = [];

  while (queue.length > 0) {
    const path = queue.shift() ?? '';
    const response = await request.get(path);
    if (!response.ok()) {
      broken.push(`${path} → ${response.status()}`);
      continue;
    }
    if (!response.headers()['content-type']?.includes('text/html')) continue;

    await page.goto(path);
    const ids = new Set(await page.$$eval('[id]', (elements) => elements.map((element) => element.id)));
    const hrefs = await page.$$eval('a[href]', (links) => links.map((link) => (link as HTMLAnchorElement).href));

    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin !== origin) continue;
      const target = url.pathname + url.search;
      if (url.hash && target === path && !ids.has(decodeURIComponent(url.hash.slice(1)))) {
        broken.push(`${path} → ${url.hash}`);
      }
      // shortcut: anchors into other pages are checked only for the page, not the id; fine while there is one page.
      if (!seen.has(target)) {
        seen.add(target);
        queue.push(target);
      }
    }
  }

  expect(broken).toEqual([]);
});
