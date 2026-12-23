import { type Page, expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    heading: 'Experience',
    jobs: ['Coforge', 'TIVIT', 'Kronus Tecnologia', 'Mobdec', 'Self-employed'],
    dates: ['Mar 2026 – Present', 'Apr 2023 – Mar 2026', '2022 – 2025', '2022 – 2023', '2015 – 2022'],
    coforge: /^Worked on moving a large SaaS platform/,
    tivit: /^Led the development of a multi-tenant platform/,
    now: 'now',
    skills: 'Skills',
    skill: 'Node.js, TypeScript, .NET, C#, PostgreSQL, SQL Server, MongoDB',
    education: 'Education and languages',
    contact: 'Tell me what you need.',
  },
  {
    path: '/pt/',
    heading: 'Experiência',
    jobs: ['Coforge', 'TIVIT', 'Kronus Tecnologia', 'Mobdec', 'Autônomo'],
    dates: ['Mar 2026 – Atual', 'Abr 2023 – Mar 2026', '2022 – 2025', '2022 – 2023', '2015 – 2022'],
    coforge: /^Trabalhei na migração de uma grande plataforma SaaS/,
    tivit: /^Liderei o desenvolvimento de uma plataforma multi-tenant/,
    now: 'hoje',
    skills: 'Competências',
    skill: 'Node.js, TypeScript, .NET, C#, PostgreSQL, SQL Server, MongoDB',
    education: 'Formação e idiomas',
    contact: 'Me conte o que você precisa.',
  },
];

const section = (page: Page) => page.locator('section#experience');
// Each bar's box, in timeline order (rows top to bottom).
const bars = (page: Page) =>
  section(page)
    .locator('[data-bar]')
    .evaluateAll((els) =>
      els.map((el) => {
        const bar = el.getBoundingClientRect();
        const lane = (el.parentElement as HTMLElement).getBoundingClientRect();
        return { left: bar.left - lane.left, width: bar.width, laneWidth: lane.width };
      }),
    );

// Month counts from the approved dates: TIVIT Apr 2023 – Mar 2026, Self-employed 2015 – 2022 (the prototype's span).
const TIVIT_MONTHS = 36;
const SELF_EMPLOYED_MONTHS = 84;
const PIXEL_TOLERANCE = 1.5;

for (const { path, heading, jobs, dates, coforge, tivit, now, skills, skill, education, contact } of pages) {
  test.describe(path, () => {
    test('lists the five roles with their dates as text, just before Contact', async ({ page }) => {
      await page.goto(path);
      const band = section(page);
      await expect(band.getByRole('heading', { level: 2 })).toHaveText(heading);
      await expect(band.locator('article h3')).toHaveText(jobs);
      for (const date of dates) await expect(band.getByText(date)).toBeVisible();
      const order = await page.$$eval('main h2', (h2s) => h2s.map((h) => h.textContent));
      expect(order.slice(-2)).toEqual([heading, contact]);
    });

    test('gives Coforge and TIVIT their text, and the other three a single line', async ({ page }) => {
      await page.goto(path);
      const rows = section(page).locator('article');
      await expect(rows.nth(0).getByText(coforge)).toBeVisible();
      await expect(rows.nth(1).getByText(tivit)).toBeVisible();
      for (const i of [2, 3, 4]) await expect(rows.nth(i).locator('p')).toHaveCount(1);
    });

    test('hides the bars and the axis from screen readers', async ({ page }) => {
      await page.goto(path);
      const snapshot = await section(page).ariaSnapshot();
      expect(snapshot).not.toContain(now);
      expect(snapshot).not.toContain('2017');
      await expect(section(page).getByText(now, { exact: true })).toBeVisible();
    });

    test('shows skills as plain lines, then education and languages', async ({ page }) => {
      await page.goto(path);
      const band = section(page);
      await expect(band.getByRole('heading', { level: 3, name: skills })).toBeVisible();
      await expect(band.getByRole('heading', { level: 3, name: education })).toBeVisible();
      await expect(band.getByText(skill).first()).toBeVisible();
      expect(await band.innerText()).not.toMatch(/%|★|level|nível/i);
    });

    test('has a menu link that leads here', async ({ page }) => {
      await page.goto(path);
      const link = page.getByRole('banner').getByRole('link', { name: heading, exact: true }).first();
      await expect(link).toHaveAttribute('href', '#experience');
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, jobs, dates, coforge } of pages) {
    test(`${path} shows the roles, their dates and text, and the bars drawn`, async ({ page }) => {
      await page.goto(path);
      const band = section(page);
      await expect(band.locator('article h3')).toHaveText(jobs);
      for (const date of dates) await expect(band.getByText(date)).toBeVisible();
      await expect(band.getByText(coforge)).toBeVisible();
      const clips = await band
        .locator('[data-bar]')
        .evaluateAll((els) => els.map((el) => getComputedStyle(el).clipPath));
      expect(clips).toEqual(jobs.map(() => 'inset(0px)'));
    });
  }
});

test('draws the bars to scale, with the current role reaching today', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const [coforge, tivit, , , selfEmployed] = await bars(page);
  expect(selfEmployed.left).toBeCloseTo(0, 0);
  expect(coforge.left + coforge.width).toBeGreaterThan(coforge.laneWidth - PIXEL_TOLERANCE);
  const expected = (selfEmployed.width * TIVIT_MONTHS) / SELF_EMPLOYED_MONTHS;
  expect(Math.abs(tivit.width - expected)).toBeLessThan(PIXEL_TOLERANCE);
});

test('the Experience menu link scrolls to the section', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('banner').getByRole('link', { name: 'Experience', exact: true }).first().click();
  await expect(section(page)).toBeInViewport();
});

test('draws the bars in when they come into view, and at once without motion', async ({ page }) => {
  const hidden = () =>
    section(page)
      .locator('[data-bar]')
      .first()
      .evaluate((el) => getComputedStyle(el).clipPath.startsWith('inset(0px 100%'));
  await page.goto('/');
  expect(await hidden()).toBe(true);
  await section(page).locator('[data-bar]').first().scrollIntoViewIfNeeded();
  await expect.poll(hidden).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await hidden()).toBe(false);
});

test('puts the bars beside the roles on desktop and above them on phones', async ({ page }) => {
  const beside = async () => {
    const row = section(page).locator('article').first();
    const lane = await row.locator('[data-bar]').boundingBox();
    const title = await row.locator('h3').boundingBox();
    return lane && title && title.x > lane.x + lane.width;
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  expect(await beside()).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await beside()).toBe(false);
});
