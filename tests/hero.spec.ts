import { expect, test } from '@playwright/test';
import { builtCounters } from './built-counters';

type Counts = Awaited<ReturnType<typeof builtCounters>>;

const pages = [
  {
    path: '/',
    other: '/pt/',
    action: 'Get in touch',
    counters: ({ contributions, activeDays }: Counts) => [
      'Building software since 2015',
      `${contributions} GitHub contributions`,
      `Active on GitHub on ${activeDays} days in the last year`,
    ],
  },
  {
    path: '/pt/',
    other: '/',
    action: 'Fale comigo',
    counters: ({ contributions, activeDays }: Counts) => [
      'Desenvolvo software desde 2015',
      `${contributions} contribuições no GitHub`,
      `${activeDays} dias ativos no GitHub no último ano`,
    ],
  },
];

// The narrowest phone, and a common one.
const PHONE_WIDTHS = [320, 390];
// What a phone's browser leaves for the page, with its bars showing.
const SHORT_PHONES = [
  [320, 700],
  [390, 664],
];
// The narrowest widths where the menu is a row; the Portuguese one is the longest.
const MENU_ROW_WIDTHS = [680, 768, 821];

// What a laptop's browser window leaves for the page.
const LAPTOP_WINDOWS = [
  [1280, 585],
  [1366, 633],
  [1290, 700],
  [1440, 780],
  [1536, 730],
];

// Tablets on their side, with the browser's bars showing.
const TABLET_WINDOWS = [
  [1024, 690],
  [1180, 750],
];

// Phones held sideways, and a laptop window zoomed to 200%.
const SHORT_WIDE_WINDOWS = [
  [844, 390],
  [960, 475],
];

for (const [width, height] of SHORT_WIDE_WINDOWS)
  test(`the portrait stays within the first ${width}x${height} screen, so his face clears the text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/pt/');
    const portrait = page.locator('div:has(> picture > img[fetchpriority="high"])');
    expect((await portrait.boundingBox())?.height).toBeLessThanOrEqual(height);
  });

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

for (const { path, other, action, counters } of pages) {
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

    for (const [width, height] of SHORT_PHONES)
      test(`shows "${action}" on the first ${width}x${height} screen`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        await expect(page.getByRole('main').getByRole('link', { name: action })).toBeInViewport({ ratio: 1 });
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

const LOOPS = [
  {
    path: '/',
    endings: [
      'If it matters to you, it matters to me.',
      'Whatever the project, you get my best.',
      'I’m with you from start to finish.',
    ],
  },
  {
    path: '/pt/',
    endings: [
      'Se importa para você, importa para mim.',
      'Seja qual for o projeto, dou o meu melhor.',
      'Fico do seu lado do começo ao fim.',
    ],
  },
];

for (const { path, endings } of LOOPS)
  test(`${path} the headline types its three endings in turn`, async ({ page }) => {
    await page.clock.install();
    await page.goto(path);
    const heading = page.getByRole('heading', { level: 1 });
    const typed = heading.locator('[data-typed]');
    // Screen readers get all three at once.
    for (const ending of endings) await expect(heading).toHaveAccessibleName(new RegExp(ending));
    const { height } = (await heading.boundingBox())!;
    for (const ending of [...endings.slice(1), endings[0]]) {
      await expect(async () => {
        await page.clock.runFor(200);
        expect(await typed.textContent()).toBe(ending);
      }).toPass({ intervals: [10] });
      // Nothing below moves, whichever ending shows.
      expect((await heading.boundingBox())!.height).toBe(height);
    }
  });

test('the headline stays still under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  await page.clock.runFor(10_000);
  await expect(page.locator('[data-typed]')).toHaveText('If it matters to you, it matters to me.');
});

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
  expect(Math.max(...widths)).toBeLessThanOrEqual(3344);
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
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    const nav = page.getByRole('navigation');
    await expect(nav.getByRole('link', { name: /PT/ })).toBeVisible();
    await expect(page.getByRole('banner').getByRole('group')).toHaveCount(0);
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 664 } });

    test('is a bar at the bottom that leads to every section and marks the one on screen', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const path of ['/', '/pt/']) {
        await page.goto(path);
        const bar = page.locator('[data-tab-bar]');
        await expect(bar.locator('a[href="#top"]')).toHaveAttribute('aria-current', 'true');
        for (const id of ['work', 'offers', 'how', 'experience', 'contact', 'top']) {
          const tab = bar.locator(`a[href="#${id}"]`);
          await tab.click();
          await expect(tab).toHaveAttribute('aria-current', 'true');
          await expect(bar.locator('[aria-current]')).toHaveCount(1);
          const { y, height } = (await bar.boundingBox())!;
          expect(y + height).toBe(664);
          const top = await page.locator(`#${id}`).evaluate((element) => element.getBoundingClientRect().top);
          expect(Math.abs(top)).toBeLessThanOrEqual(1);
        }
      }
    });

    test('keeps the other language at the top of the page', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('banner').getByRole('link', { name: /PT/ })).toBeVisible();
    });

    for (const path of ['/', '/pt/'])
      for (const [width, height] of [
        [390, 664],
        [412, 730],
        [390, 750],
      ])
        test(`${path} fits every section above the bar on a ${width}x${height} screen`, async ({ page }) => {
          await page.setViewportSize({ width, height });
          await page.goto(path);
          await expect(page.locator('#experience [data-stage][data-ready]')).toBeAttached();
          const bar = 57;
          const heights = await page.$$eval('main > section', (all) =>
            all.map((section) => [section.id, section.getBoundingClientRect().height] as const),
          );
          for (const [id, sectionHeight] of heights) expect(sectionHeight, id).toBeLessThanOrEqual(height - bar + 1);
        });

    test('swipes to the introduction, with a dot for each page', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      const dots = page.locator('#top [data-dots] button');
      await expect(dots).toHaveCount(2);
      await dots.nth(1).click();
      await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('[data-counter]').first()).toBeInViewport();
    });
  });

  test('stays at the top of the screen, solid, without covering the section it leads to', async ({ page }) => {
    test.skip(test.info().project.name === 'phone', 'phones have the bar at the bottom');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const header = page.getByRole('banner');
    await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    // From one section to the next, without going back up.
    for (const id of ['work', 'offers', 'how', 'experience', 'contact']) {
      await header.locator(`a[href="#${id}"]:visible`).click();
      await expect(header).toHaveCSS('background-color', 'rgb(20, 20, 20)');
      const bar = await header.evaluate((element) => element.getBoundingClientRect());
      expect(bar.top).toBe(0);
      const section = await page.locator(`#${id}`).evaluate((element) => element.getBoundingClientRect().top);
      // Contact is the last section and shorter than the screen, so there the page simply ends.
      const atEnd = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1);
      if (id === 'contact' && atEnd) expect(section).toBeGreaterThanOrEqual(bar.bottom - 1);
      else expect(Math.abs(section - bar.bottom)).toBeLessThanOrEqual(1);
    }
  });

  for (const { path } of pages)
    test(`${path} links to every section, in page order`, async ({ page }) => {
      await page.goto(path);
      const sections = await page.$$eval('main > section', (all) => all.map(({ id }) => `#${id}`));
      const links = page.getByRole('banner').locator('nav').first().locator('a[href^="#"]');
      expect(['#top', ...(await links.evaluateAll((all) => all.map((link) => link.getAttribute('href'))))]).toEqual(
        sections,
      );
    });

  for (const { path } of pages)
    for (const [width, height] of [...LAPTOP_WINDOWS, ...TABLET_WINDOWS])
      test(`${path} fits every section on one ${width}x${height} screen`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        const bar = 57;
        const heights = await page.$$eval('main > section', (all) =>
          // Projects is as long as the walk through it; what has to fit is the part that stays on screen.
          all.map((section) => {
            const part = section.querySelector('[data-view]') ?? section;
            return [section.id, part.getBoundingClientRect().height] as const;
          }),
        );
        for (const [id, sectionHeight] of heights)
          expect(sectionHeight, id).toBeLessThanOrEqual((id === 'top' || id === 'work' ? height : height - bar) + 1);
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
    await expect(page.getByRole('banner').getByRole('link', { name: /PT/ })).toBeVisible();
    await expect(page.locator('[data-tab-bar] a[href="#contact"]')).toBeVisible();
    await context.close();
  });
});
