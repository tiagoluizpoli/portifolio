import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    lang: 'en',
    title: 'Senior Software Engineer',
    headline: 'I help companies run better with technology, and I care how it turns out.',
  },
  {
    path: '/pt/',
    lang: 'pt-BR',
    title: 'Engenheiro de Software Sênior',
    headline: 'Ajudo empresas a funcionar melhor com tecnologia e me importo de verdade com o resultado.',
  },
];

for (const { path, lang, title, headline } of pages) {
  test.describe(path, () => {
    test('shows name, title and headline in its language', async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByText('Tiago Poli', { exact: true })).toBeVisible();
      await expect(page.getByText(title, { exact: true })).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(headline);
    });

    test('passes the automatic accessibility check', async ({ page }) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(violations).toEqual([]);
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
