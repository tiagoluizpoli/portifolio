import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    lang: 'en',
    title: 'Senior Software Engineer',
    headline: 'Hi, I’m Tiago. If it matters to you, it matters to me.',
  },
  {
    path: '/pt/',
    lang: 'pt-BR',
    title: 'Engenheiro de Software Sênior',
    headline: 'Oi, eu sou o Tiago. Se importa para você, importa para mim.',
  },
];

for (const { path, lang, title, headline } of pages) {
  test.describe(path, () => {
    test('shows name, title and headline in its language', async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      // The footer repeats the name; the first one is the page's own.
      await expect(page.getByText('Tiago Poli', { exact: true }).first()).toBeVisible();
      await expect(page.locator('#top').getByText(title, { exact: true })).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(headline);
    });

    test('passes the automatic accessibility check', async ({ page }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      // Rule ids and counts only: axe's node HTML would print the contact links' addresses.
      expect(violations.map(({ id, nodes }) => `${id} (${nodes.length})`)).toEqual([]);
    });

    test('loads everything, the font included, from the site itself', async ({ page, baseURL }) => {
      const origins = new Set<string>();
      page.on('request', (request) => {
        origins.add(new URL(request.url()).origin);
      });
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(await page.evaluate(() => document.fonts.check('16px "Hanken Grotesk Variable"'))).toBe(true);
      expect([...origins]).toEqual([new URL(baseURL ?? '').origin]);
    });
  });
}
