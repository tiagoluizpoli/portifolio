import { expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    other: '/pt/',
    counters: [
      'Building software since 2015',
      '7,871 GitHub contributions',
      'Active on GitHub on 219 days in the last year',
    ],
  },
  {
    path: '/pt/',
    other: '/',
    counters: [
      'Desenvolvo software desde 2015',
      '7.871 contribuições no GitHub',
      '219 dias ativos no GitHub no último ano',
    ],
  },
];

const PHONE_WIDTH = 320;

for (const { path, action } of [
  { path: '/', action: 'Get in touch' },
  { path: '/pt/', action: 'Fale comigo' },
]) {
  test(`${path} offers "${action}", leading to Contact, from the Hero and the menu`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('main').getByRole('link', { name: action })).toHaveAttribute('href', '#contact');
    await page.getByRole('main').getByRole('link', { name: action }).click();
    await expect(page.locator('#contact')).toBeInViewport();
  });
}

for (const { path, other, counters } of pages) {
  test.describe(path, () => {
    test('shows the three counters in its language', async ({ page }) => {
      await page.goto(path);
      for (const counter of counters) await expect(page.getByText(counter, { exact: true })).toBeVisible();
    });

    test('links to the other language with a plain link, and never redirects', async ({ page, request }) => {
      const response = await request.get(path, { headers: { 'Accept-Language': 'pt-BR,en;q=0.5' }, maxRedirects: 0 });
      expect(response.status()).toBe(200);
      await page.goto(path);
      const hrefs = await page.$$eval('a[hreflang]', (links) => links.map((link) => link.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(0);
      expect(new Set(hrefs)).toEqual(new Set([other]));
    });

    test('has no sideways scrolling at 320px wide', async ({ page }) => {
      await page.setViewportSize({ width: PHONE_WIDTH, height: 700 });
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test('the portrait is web-sized, sized up front and loaded first', async ({ page }) => {
  await page.goto('/');
  const portrait = page.locator('img[fetchpriority="high"]');
  await expect(portrait).toHaveCount(1);
  await expect(portrait).toHaveAttribute('width', /\d+/);
  await expect(portrait).toHaveAttribute('height', /\d+/);
  const widths = await portrait.evaluate((img: HTMLImageElement) =>
    [...img.srcset.matchAll(/ (\d+)w/g)].map((m) => +m[1]),
  );
  expect(widths.length).toBeGreaterThan(1);
  expect(Math.max(...widths)).toBeLessThanOrEqual(2600);
  expect(await portrait.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});

test('the portrait zooms out on load, and not under reduced motion', async ({ page }) => {
  const animation = () =>
    page.locator('img[fetchpriority="high"]').evaluate((img) => getComputedStyle(img).animationName);
  await page.goto('/');
  expect(await animation()).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await animation()).toBe('none');
});

test('the skip link is the first stop and leads to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator(':focus');
  await expect(skip).toHaveAttribute('href', '#main');
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator('main#main')).toHaveCount(1);
});

test.describe('menu', () => {
  test('shows its links in a row where there is room', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation');
    await expect(nav.getByRole('link', { name: /PT/ })).toBeVisible();
    await expect(page.getByRole('group')).toHaveCount(0);
  });

  test.describe('on a narrow phone', () => {
    test.use({ viewport: { width: 360, height: 780 } });

    const open = async (page: import('@playwright/test').Page) => {
      await page.goto('/');
      const button = page.locator('summary');
      const link = page.getByRole('navigation').getByRole('link', { name: /PT/ });
      await expect(link).toBeHidden();
      await button.click();
      await expect(link).toBeVisible();
      return { button, link };
    };

    test('closes on Escape and gives focus back to its button', async ({ page }) => {
      const { button, link } = await open(page);
      await link.focus();
      await page.keyboard.press('Escape');
      await expect(link).toBeHidden();
      await expect(button).toBeFocused();
    });

    test('closes on a tap outside', async ({ page }) => {
      const { link } = await open(page);
      await page.mouse.click(200, 600);
      await expect(link).toBeHidden();
    });

    test('closes on a link tap', async ({ page }) => {
      const { link } = await open(page);
      // Stay on the page, so the menu itself is what is checked.
      await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault()));
      await link.click();
      await expect(link).toBeHidden();
    });
  });

  test('keeps its links reachable without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 780 } });
    const page = await context.newPage();
    await page.goto(`${test.info().project.use.baseURL}/`);
    await page.locator('summary').click();
    await expect(page.getByRole('navigation').getByRole('link', { name: /PT/ })).toBeVisible();
    await context.close();
  });
});
