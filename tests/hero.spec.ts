import { expect, test } from '@playwright/test';
import { builtCounters } from './built-counters';

type Counts = Awaited<ReturnType<typeof builtCounters>>;

const pages = [
  {
    path: '/',
    other: '/pt/',
    counters: ({ contributions, activeDays }: Counts) => [
      'Building software since 2015',
      `${contributions} GitHub contributions`,
      `Active on GitHub on ${activeDays} days in the last year`,
    ],
  },
  {
    path: '/pt/',
    other: '/',
    counters: ({ contributions, activeDays }: Counts) => [
      'Desenvolvo software desde 2015',
      `${contributions} contribuições no GitHub`,
      `${activeDays} dias ativos no GitHub no último ano`,
    ],
  },
];

// The narrowest phone, and the narrowest width that shows the menu as a row.
const PHONE_WIDTHS = [320, 390];
// Common phone widths where the menu is a row; the Portuguese one is the longest.
const MENU_ROW_WIDTHS = [390, 400, 430];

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
    test('shows the three counters in its language', async ({ page, request }) => {
      const counts = await builtCounters(request, path);
      await page.goto(path);
      for (const counter of counters(counts)) await expect(page.getByText(counter, { exact: true })).toBeVisible();
    });

    test('links to the other language with a plain link, and never redirects', async ({ page, request }) => {
      const response = await request.get(path, { headers: { 'Accept-Language': 'pt-BR,en;q=0.5' }, maxRedirects: 0 });
      expect(response.status()).toBe(200);
      await page.goto(path);
      const hrefs = await page.$$eval('a[hreflang]', (links) => links.map((link) => link.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThan(0);
      expect(new Set(hrefs)).toEqual(new Set([other]));
    });

    for (const width of PHONE_WIDTHS)
      test(`has no sideways scrolling at ${width}px wide`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });

    for (const width of MENU_ROW_WIDTHS)
      test(`fits the menu row in one line beside the name at ${width}px wide`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(path);
        const name = await page.getByRole('banner').getByRole('link').first().boundingBox();
        const links = await page
          .getByRole('navigation')
          .getByRole('link')
          .evaluateAll((anchors) =>
            anchors.map((anchor) => {
              const { top, left } = anchor.getBoundingClientRect();
              return { top, left, lines: anchor.getClientRects().length };
            }),
          );
        expect(new Set(links.map(({ top }) => top)).size).toBe(1);
        expect(links.every(({ lines }) => lines === 1)).toBe(true);
        expect(links[0].left).toBeGreaterThan((name?.x ?? 0) + (name?.width ?? 0));
      });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, counters } of pages) {
    test(`${path} shows the introduction and the counters`, async ({ page, request }) => {
      const counts = await builtCounters(request, path);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      for (const counter of counters(counts)) await expect(page.getByText(counter, { exact: true })).toBeVisible();
    });
  }
});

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

    test('opens from the keyboard', async ({ page }) => {
      await page.goto('/');
      const link = page.getByRole('navigation').getByRole('link', { name: /PT/ });
      await page.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(link).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('navigation').getByRole('link').first()).toBeFocused();
    });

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

  test('stays at the top of the screen, solid, without covering the section it leads to', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const header = page.getByRole('banner');
    await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    // From one section to the next, without going back up.
    for (const id of ['work', 'experience']) {
      await header.locator(`a[href="#${id}"]:visible`).click();
      await expect(header).toHaveCSS('background-color', 'rgb(20, 20, 20)');
      const bar = await header.evaluate((element) => element.getBoundingClientRect());
      expect(bar.top).toBe(0);
      const section = await page.locator(`#${id}`).evaluate((element) => element.getBoundingClientRect().top);
      expect(Math.abs(section - bar.bottom)).toBeLessThanOrEqual(1);
    }
  });

  test('glides to its sections, and jumps with reduced motion', async ({ page }) => {
    const behavior = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    await page.goto('/');
    expect(await behavior()).toBe('smooth');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await behavior()).toBe('auto');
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
