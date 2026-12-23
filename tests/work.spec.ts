import { type Page, expect, test } from '@playwright/test';

const CSTI_URL = 'https://csticonsultoria.com.br';

const pages = [
  {
    path: '/',
    heading: 'Work',
    menu: 'Work',
    projects: [
      {
        name: 'Church',
        texts: [
          'My own product',
          'Temporary name',
          'In Church, volunteers say when they are available',
          'I do all of it: product decisions',
          'Screenshots use made-up data.',
        ],
      },
      {
        name: 'CSTI',
        texts: ['Partner company', 'Live since December 2026', 'The goal of this site', 'I designed and built it'],
      },
      {
        name: 'Graziago Impressões',
        texts: ['My family’s print service', 'This page advertises what we do'],
      },
    ],
    link: 'Visit csticonsultoria.com.br',
  },
  {
    path: '/pt/',
    heading: 'Trabalhos',
    menu: 'Trabalhos',
    projects: [
      {
        name: 'Church',
        texts: [
          'Produto próprio',
          'Nome provisório',
          'No Church, os voluntários informam quando podem',
          'Faço tudo: decisões de produto',
          'As telas usam dados fictícios.',
        ],
      },
      {
        name: 'CSTI',
        texts: ['Empresa parceira', 'No ar desde dezembro de 2026', 'O objetivo deste site', 'Fiz o design'],
      },
      {
        name: 'Graziago Impressões',
        texts: ['Serviço de impressão da minha família', 'Esta página divulga o que fazemos'],
      },
    ],
    link: 'Visitar csticonsultoria.com.br',
  },
];

const work = (page: Page) => page.locator('#work');
const door = (page: Page, name: string) => work(page).getByRole('button', { name, exact: true });

async function expectOnlyOpen(page: Page, open: { name: string; texts: string[] }, all: { name: string }[]) {
  for (const { name } of all) {
    await expect(door(page, name)).toHaveAttribute('aria-expanded', String(name === open.name));
    // The open door does nothing, so it says so.
    await expect(door(page, name)).toHaveAttribute('aria-disabled', String(name === open.name));
  }
  for (const text of open.texts) await expect(work(page).getByText(text)).toBeVisible();
}

for (const { path, heading, menu, projects, link } of pages) {
  test.describe(path, () => {
    test('comes right after the introduction, and the menu leads to it', async ({ page }) => {
      await page.goto(path);
      await expect(work(page).getByRole('heading', { level: 2 })).toHaveText(heading);
      const afterHero = await page.evaluate(
        () => document.querySelector('#top')?.nextElementSibling?.nextElementSibling?.id,
      );
      expect(afterHero).toBe('work');
      await expect(page.getByRole('banner').locator('a[href="#work"]').first()).toHaveText(menu);
    });

    test('opens Church first, and exactly one project at a time by mouse and keyboard', async ({ page }) => {
      await page.goto(path);
      const [church, csti, graziago] = projects;
      await expectOnlyOpen(page, church, projects);

      await door(page, csti.name).click();
      await expectOnlyOpen(page, csti, projects);
      await expect(work(page).getByText(church.texts[2])).toBeHidden();

      await door(page, graziago.name).focus();
      await page.keyboard.press('Enter');
      await expectOnlyOpen(page, graziago, projects);
      await expect(work(page).getByText(csti.texts[2])).toBeHidden();
    });

    test('links only to CSTI', async ({ page }) => {
      await page.goto(path);
      const hrefs = await work(page)
        .locator('a')
        .evaluateAll((links) => links.map((anchor) => anchor.getAttribute('href')));
      expect(hrefs).toEqual([CSTI_URL]);
      await door(page, projects[1].name).click();
      await expect(work(page).getByRole('link', { name: link })).toBeVisible();
    });

    test('describes every image', async ({ page }) => {
      await page.goto(path);
      const alts = await work(page)
        .locator('img')
        .evaluateAll((images) => images.map((image) => image.getAttribute('alt') ?? ''));
      expect(alts).toHaveLength(projects.length);
      for (const alt of alts) expect(alt.length).toBeGreaterThan(0);
    });

    test('does not move when its script takes over', async ({ page, context }) => {
      const measure = async () => {
        await page.goto(path);
        return work(page).evaluate((section) => {
          const { height } = section.getBoundingClientRect();
          return { height, doors: section.querySelector('button')?.getBoundingClientRect().height };
        });
      };
      const withScript = await measure();
      // Astro inlines the section's small script, so the page is served without it.
      await context.route(`**${path}`, async (route) => {
        const response = await route.fetch();
        const html = await response.text();
        const stripped = html.replace(/<script type="module">[^<]*data-work-door[^<]*<\/script>/, '');
        expect(stripped, 'found the section script').not.toBe(html);
        await route.fulfill({ response, body: stripped });
      });
      const withoutScript = await measure();
      await expect(door(page, projects[1].name)).toHaveAttribute('aria-expanded', 'false');
      await door(page, projects[1].name).click();
      await expect(door(page, projects[1].name), 'the page really runs without the script').toHaveAttribute(
        'aria-expanded',
        'false',
      );
      expect(withoutScript).toEqual(withScript);
    });
  });

  test(`${path} switches projects at once with reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const label = door(page, projects[1].name).locator('span');
    // The project text, the door's label, the door's shade and the door itself.
    const durations = await label.evaluate((span) => {
      const doorBox = span.closest('button')?.parentElement as HTMLElement;
      const text = document.getElementById(span.closest('button')?.getAttribute('aria-controls') ?? '');
      const styles = [text, span, doorBox].map((el) => getComputedStyle(el as Element));
      styles.push(getComputedStyle(doorBox, '::after'));
      return styles.flatMap(({ transitionDuration, animationName }) => [transitionDuration, animationName]);
    });
    expect(new Set(durations)).toEqual(new Set(['0s', 'none']));
  });

  test.describe(`${path} without JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test('shows the text of all three projects', async ({ page }) => {
      await page.goto(path);
      for (const { texts } of projects) {
        for (const text of texts) await expect(work(page).getByText(text)).toBeVisible();
      }
    });
  });
}
