import { expect, test } from '@playwright/test';

// The local build is the test environment, which must stay out of search results.
test('every response carries "noindex", and robots.txt does not block crawling', async ({ page, request }) => {
  const responses: { url: string; robots: string | null }[] = [];
  page.on('response', async (response) => {
    responses.push({ url: response.url(), robots: await response.headerValue('x-robots-tag') });
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.goto('/pt/', { waitUntil: 'networkidle' });

  const robots = await request.get('/robots.txt');
  const missing = await request.get('/no-such-page');
  responses.push(
    { url: robots.url(), robots: robots.headers()['x-robots-tag'] ?? null },
    { url: missing.url(), robots: missing.headers()['x-robots-tag'] ?? null },
  );

  expect(responses.length).toBeGreaterThan(3);
  expect(responses.filter(({ robots }) => robots !== 'noindex')).toEqual([]);
  expect(await robots.text()).not.toMatch(/^Disallow:\s*\/\s*$/m);
});
