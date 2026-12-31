import { type Page, expect, test } from '@playwright/test';

const CSTI_URL = 'https://csticonsultoria.com.br';
const GRAZIAGO_URL = 'https://graziago-impressoes.lunalabs.com.br';

const pages = [
  {
    path: '/',
    heading: 'Projects',
    intro: 'Projects I work on',
    menu: 'Projects',
    projects: [
      {
        name: 'CSTI',
        texts: ['Partner company', 'Live since December 2026', 'The goal of this site', 'I designed and built it'],
      },
      {
        name: 'Church',
        texts: [
          'My own product',
          'Temporary name',
          'volunteers say when they are available',
          'I do all of it: product decisions',
          'Made-up data. The interface',
        ],
      },
      {
        name: 'Graziago Impressões',
        texts: ['My family’s print service', 'This page advertises what we do', 'a printer that prints each item'],
      },
    ],
    link: 'Visit csticonsultoria.com.br',
  },
  {
    path: '/pt/',
    heading: 'Projetos',
    intro: 'Projetos em que atuo',
    menu: 'Projetos',
    projects: [
      {
        name: 'CSTI',
        texts: ['Empresa parceira', 'No ar desde dezembro de 2026', 'O objetivo deste site', 'Fiz o design'],
      },
      {
        name: 'Church',
        texts: [
          'Produto próprio',
          'Nome provisório',
          'os voluntários avisam quando podem servir',
          'Faço tudo: decisões de produto',
          'Dados fictícios.',
        ],
      },
      {
        name: 'Graziago Impressões',
        texts: [
          'Serviço de impressão da minha família',
          'Esta página divulga o que fazemos',
          'uma impressora que vai imprimindo',
        ],
      },
    ],
    link: 'Visitar csticonsultoria.com.br',
  },
];

const work = (page: Page) => page.locator('#work');
const nameButton = (page: Page, name: string) => work(page).locator('nav').getByRole('button', { name, exact: true });
const project = (page: Page, index: number) => work(page).locator('[data-stop]').nth(index);
const isPhone = () => test.info().project.name === 'phone';

/** On phones the two paragraphs take turns, each under its own name. */
async function readable(page: Page, index: number, text: string) {
  const found = project(page, index).getByText(text);
  for (const part of await project(page, index).locator('label:visible').all())
    if (!(await found.isVisible())) await part.click();
  await expect(found).toBeVisible();
}

/** How far a project is from filling the window, sideways. */
const offset = (page: Page, index: number) =>
  project(page, index).evaluate((stop) => Math.round(Math.abs(stop.getBoundingClientRect().left)));

for (const { path, heading, intro, menu, projects, link } of pages) {
  test.describe(path, () => {
    test('comes right after the Hero, and the menu leads to it', async ({ page }) => {
      await page.goto(path);
      await expect(work(page).getByRole('heading', { level: 2 })).toHaveText(heading);
      await expect(work(page).getByText(intro)).toBeVisible();
      const afterHero = await page.evaluate(() => document.querySelector('#top ~ section')?.id);
      expect(afterHero).toBe('work');
      await expect(page.getByRole('banner').locator('a[href="#work"]').first()).toHaveText(menu);
    });

    test('has every project’s text and pictures', async ({ page }) => {
      await page.goto(path);
      for (const [index, { name, texts }] of projects.entries()) {
        await expect(project(page, index).getByRole('heading', { level: 3 })).toHaveText(name);
        for (const text of texts) await readable(page, index, text);
        await expect(project(page, index).getByRole('img', { name })).not.toHaveCount(0);
      }
    });

    test('walks to a project by its name, by mouse and keyboard', async ({ page }) => {
      await page.goto(path);
      for (const index of [2, 1]) {
        const button = nameButton(page, projects[index].name);
        if (index === 2) await button.click();
        else {
          await button.focus();
          await page.keyboard.press('Enter');
        }
        await expect.poll(() => offset(page, index)).toBeLessThanOrEqual(1);
        await expect(button).toHaveAttribute('aria-current', 'true');
        await expect(work(page).locator('[aria-current]')).toHaveCount(1);
        await expect(work(page).getByRole('heading', { level: 2 })).toBeInViewport();
      }
    });

    test('links to the live sites, and not to Church', async ({ page }) => {
      await page.goto(path);
      const hrefs = await work(page)
        .locator('a')
        .evaluateAll((links) => links.map((anchor) => anchor.getAttribute('href')));
      expect(hrefs).toEqual([CSTI_URL, GRAZIAGO_URL]);
      await expect(page.locator('a[href^="http"]:not([target="_blank"])'), 'other sites open in a new tab').toHaveCount(
        0,
      );
      await expect(work(page).getByRole('link', { name: link })).toBeVisible();
    });

    test('does not move when its script takes over', async ({ page, context }) => {
      const measure = async () => {
        await page.goto(path);
        return work(page).evaluate((section) => section.getBoundingClientRect().height);
      };
      const withScript = await measure();
      await context.route('**/*.js', (route) => route.abort());
      expect(await measure()).toEqual(withScript);
    });

    test('plays only the project on screen, and pauses for good when asked', async ({ page }) => {
      await page.goto(path);
      const [csti, , graziago] = projects;
      const playing = () =>
        work(page)
          .locator('video')
          .evaluateAll((all) => all.map((video) => !(video as HTMLVideoElement).paused));
      await nameButton(page, csti.name).click();
      await expect.poll(playing).toEqual([true, false]);
      await nameButton(page, graziago.name).click();
      await expect.poll(playing).toEqual([false, true]);
      await work(page).locator('[data-pause]').click();
      await expect.poll(playing).toEqual([false, false]);
      await nameButton(page, csti.name).click();
      await expect.poll(() => offset(page, 0)).toBeLessThanOrEqual(1);
      await expect(nameButton(page, csti.name)).toHaveAttribute('aria-current', 'true');
      expect(await playing()).toEqual([false, false]);
    });

    test('lets its animations go once out of sight, and takes them up where they were', async ({ page }) => {
      await page.goto(path);
      const times = () =>
        page.evaluate(() =>
          document
            .getAnimations()
            .filter(({ effect }) => {
              const target = effect instanceof KeyframeEffect ? effect.target : null;
              return (
                target?.closest('#work [data-scene]') && effect?.getTiming().iterations === Number.POSITIVE_INFINITY
              );
            })
            .map(({ currentTime }) => Number(currentTime)),
        );
      await nameButton(page, projects[1].name).click();
      await expect.poll(async () => Math.max(0, ...(await times()))).toBeGreaterThan(500);
      const before = Math.max(...(await times()));
      await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await expect.poll(times).toEqual([]);
      await page.waitForTimeout(500);
      await nameButton(page, projects[1].name).click();
      await expect.poll(async () => Math.max(0, ...(await times()))).toBeGreaterThanOrEqual(before);
    });

    test('stands still with reduced motion, and its names still work', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await nameButton(page, projects[1].name).click();
      expect(await offset(page, 1)).toBeLessThanOrEqual(1);
      const videos = work(page).locator('video');
      expect(await videos.evaluateAll((all) => all.every((video) => (video as HTMLVideoElement).paused))).toBe(true);
    });

    // Too short to pin it, the smallest it is pinned in, and common laptops.
    for (const [width, height] of [
      [1024, 640],
      [821, 760],
      [1200, 640],
      [1200, 560],
      [1280, 585],
      [1366, 633],
      [1290, 700],
      [1440, 780],
    ])
      test(`keeps every project clear of the title in a ${width}x${height} window`, async ({ page }) => {
        test.skip(isPhone(), 'only computers pin it');
        await page.setViewportSize({ width, height });
        await page.goto(path);
        const room = await work(page).evaluate((section) => {
          const box = (selector: string, from: Element = section) =>
            (from.querySelector(selector) as Element).getBoundingClientRect();
          const top = box('header').bottom;
          const { bottom } = box('[data-view]');
          return [...section.querySelectorAll('[data-stop]')].flatMap((stop) =>
            [stop.children[0].getBoundingClientRect(), box('.devices', stop)].flatMap((part) => [
              part.top - top,
              bottom - part.bottom,
            ]),
          );
        });
        for (const space of room) expect(space).toBeGreaterThanOrEqual(0);
      });

    test('walks from the first notch of the wheel, stops where the wheel stops, and never goes back', async ({
      page,
    }) => {
      test.skip(isPhone(), 'phones swipe');
      await page.goto(path);
      await page.getByRole('banner').locator('a[href="#work"]:visible').click();
      const view = work(page).locator('[data-view]');
      const top = () => view.evaluate((element) => Math.round(element.getBoundingClientRect().top));
      const left = () => project(page, 0).evaluate((stop) => -stop.getBoundingClientRect().left);
      // By frames drawn, not by time: a busy machine can go 150 ms without drawing one.
      const settled = () =>
        page.evaluate(
          () =>
            new Promise<void>((resolve) => {
              let before = scrollY;
              let same = 0;
              const look = () => {
                same = scrollY === before ? same + 1 : 0;
                before = scrollY;
                if (same < 20) requestAnimationFrame(look);
                else resolve();
              };
              requestAnimationFrame(look);
            }),
        );
      await expect.poll(top).toBe(0);
      await settled();
      expect(await left()).toBeCloseTo(0);

      await page.evaluate(() => {
        const track = document.querySelector('#work [data-track]') as HTMLElement;
        const seen: number[] = [];
        Object.assign(window, { seen });
        const look = () => {
          seen.push(-track.getBoundingClientRect().left);
          requestAnimationFrame(look);
        };
        look();
      });
      await page.mouse.move(600, 400);
      await page.mouse.wheel(0, 120);
      await settled();
      const after = await left();
      expect(after).toBeGreaterThan(20);
      expect(await top()).toBe(0);
      await page.waitForTimeout(500);
      expect(await left()).toBe(after);

      for (let notch = 0; notch < 4; notch++) await page.mouse.wheel(0, 240);
      await settled();
      const seen = await page.evaluate(() => (window as unknown as { seen: number[] }).seen);
      expect(seen.every((now, index) => index === 0 || now >= seen[index - 1] - 0.5)).toBe(true);
      expect(new Set(seen).size, 'it glides instead of jumping').toBeGreaterThan(8);
    });
  });

  test.describe(`${path} without JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test('shows the projects one under the other', async ({ page }) => {
      await page.goto(path);
      for (const [index, { texts }] of projects.entries()) {
        for (const text of texts) await readable(page, index, text);
        expect(await offset(page, index)).toBe(0);
      }
    });
  });
}
