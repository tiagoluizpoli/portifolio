import { type Page, expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    heading: 'Experience',
    jobs: ['Coforge', 'TIVIT', 'Kronus Tecnologia', 'Mobdec', 'Self-employed'],
    dates: ['Mar 2026 – Present', 'Apr 2023 – Mar 2026', '2022 – 2025', '2022 – 2023', '2015 – 2022'],
    texts: [/^Working on moving/, /^Led the development/, /^Web systems/, /^Backend and internal/, /^Desktop tools/],
    phrase: 'Used at TIVIT',
    skills: 'Skills',
    education: 'Education and languages',
    contact: 'Tell me what you need.',
  },
  {
    path: '/pt/',
    heading: 'Experiência',
    jobs: ['Coforge', 'TIVIT', 'Kronus Tecnologia', 'Mobdec', 'Autônomo'],
    dates: ['Mar 2026 – Atual', 'Abr 2023 – Mar 2026', '2022 – 2025', '2022 – 2023', '2015 – 2022'],
    texts: [
      /^Trabalho na migração/,
      /^Liderei o desenvolvimento/,
      /^Sistemas web/,
      /^Backend e portais/,
      /^Programas desktop/,
    ],
    phrase: 'Usadas na TIVIT',
    skills: 'Competências',
    education: 'Formação e idiomas',
    contact: 'Me conta do que você precisa.',
  },
];
const TIVIT_SKILLS = [
  'Node.js',
  'TypeScript',
  '.NET',
  'C#',
  'NestJS',
  'Drizzle',
  'Prisma',
  'PostgreSQL',
  'DynamoDB',
  'React',
  'TypeScript',
  'MUI',
  'AWS',
  'S3',
  'Cognito',
  'API Gateway',
  'Fargate',
  'GitLab CI/CD',
  'Docker',
  'Terraform',
  'OpenAI',
  'Textract',
  'Azure OpenAI',
  'Rekognition',
  'Azure Document Intelligence',
  'Vitest',
];
const WINDOWS = [
  { width: 1662, height: 955 },
  { width: 1440, height: 900 },
  { width: 1290, height: 700 },
  { width: 1280, height: 720 },
  { width: 1366, height: 633 },
  { width: 1280, height: 585 },
];

const section = (page: Page) => page.locator('section#experience');
const job = (page: Page, name: string) => section(page).getByRole('button', { name, exact: true });
/** Opens the page and brings the timeline into view. */
async function visit(page: Page, path: string) {
  await page.goto(path);
  await expect(section(page).locator('[data-stage]')).toHaveAttribute('data-ready');
  await section(page).locator('[data-stage]').scrollIntoViewIfNeeded();
}

for (const { path, heading, jobs, dates, texts, phrase, skills, education, contact } of pages) {
  test.describe(path, () => {
    test('shows every job with its dates, just before Contact', async ({ page }) => {
      await visit(page, path);
      const band = section(page);
      await expect(band.getByRole('heading', { level: 2 })).toHaveText(heading);
      await expect(band.locator('article h3')).toHaveText(jobs);
      for (const date of dates) await expect(band.getByText(date, { exact: true })).toBeVisible();
      const order = await page.$$eval('main h2', (h2s) => h2s.map((h) => h.textContent));
      expect(order.slice(-2)).toEqual([heading, contact]);
    });

    test('opens a job where it is, without moving the page', async ({ page }) => {
      test.setTimeout(60_000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await visit(page, path);
      await expect(job(page, jobs[0])).toHaveAttribute('aria-expanded', 'true');
      for (const i of [1, 2, 3, 4, 0]) {
        await job(page, jobs[i]).scrollIntoViewIfNeeded();
        const before = await page.evaluate(() => scrollY);
        await job(page, jobs[i]).press('Enter');
        await expect(job(page, jobs[i])).toHaveAttribute('aria-expanded', 'true');
        await expect(section(page).locator('[aria-expanded=true]')).toHaveCount(1);
        await expect(section(page).getByText(texts[i])).toBeVisible();
        expect(await page.evaluate(() => scrollY)).toBe(before);
      }
    });

    test('lights the skills used in the open job', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await visit(page, path);
      const band = section(page);
      await expect(band.getByRole('heading', { level: 3, name: skills })).toBeVisible();
      await expect(band.getByRole('heading', { level: 3, name: education })).toBeVisible();
      await job(page, 'TIVIT').press('Enter');
      await expect(band.locator('[data-phrase]')).toHaveText(phrase);
      const lit = () =>
        band.locator('[data-skill][data-lit]').evaluateAll((all) => all.map((one) => one.textContent?.split(':')[0]));
      await expect.poll(lit).toEqual(TIVIT_SKILLS);
      expect(await band.innerText()).not.toMatch(/%|★/);
    });

    test('fits one desktop screen', async ({ page }) => {
      for (const size of WINDOWS) {
        await page.setViewportSize(size);
        await visit(page, path);
        // The header's height once the page scrolls.
        const room = await page.evaluate(
          () => innerHeight - Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
        );
        const { height } = (await section(page).boundingBox())!;
        expect(height).toBeLessThanOrEqual(room + 1);
        // Every chip is inside its area's box, and the boxes are within the timeline's edges.
        const stage = (await section(page).locator('[data-stage]').boundingBox())!;
        for (const area of await section(page).locator('[data-skills] [role=group]').all()) {
          const box = (await area.boundingBox())!;
          expect(box.x + box.width).toBeLessThanOrEqual(stage.x + stage.width);
          const chips = await area
            .getByRole('button')
            .evaluateAll((all) =>
              all.map((one) => one.getBoundingClientRect()).map(({ right, bottom }) => ({ right, bottom })),
            );
          for (const { right, bottom } of chips) {
            expect(right).toBeLessThanOrEqual(box.x + box.width);
            expect(bottom).toBeLessThanOrEqual(box.y + box.height);
          }
        }
      }
    });

    test('has a menu link that leads here', async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('banner').locator('a[href="#experience"]').first()).toHaveText(heading);
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, jobs, dates, texts } of pages) {
    test(`${path} shows every job in full`, async ({ page }) => {
      await page.goto(path);
      const band = section(page);
      await expect(band.locator('article h3')).toHaveText(jobs);
      for (const text of [...dates, ...texts]) await expect(band.getByText(text)).toBeVisible();
    });
  }
});

test('runs the timeline to the day it was built', async ({ page }) => {
  await page.goto('/');
  const to = Number(await section(page).locator('article').first().getAttribute('data-to'));
  const now = new Date();
  expect(Math.abs(to - (now.getUTCFullYear() + now.getUTCMonth() / 12))).toBeLessThan(0.2);
});

test('hides the years and the drawings from screen readers', async ({ page }) => {
  await visit(page, '/');
  const snapshot = await section(page).ariaSnapshot();
  expect(snapshot).not.toContain('2019');
  await expect(section(page).locator('[data-axis], [data-drawing]')).toHaveCount(6);
  await expect(
    section(page).locator('[data-axis]:not([aria-hidden=true]), [data-drawing]:not([aria-hidden=true])'),
  ).toHaveCount(0);
});

test('gives every open drawing its room, however wide the window is', async ({ page }) => {
  for (const width of [390, 768, 820, 960, 999]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    await expect(page.locator('#experience [data-stage][data-ready]')).toBeAttached();
    const heights = await page
      .locator('#experience [data-box]')
      .evaluateAll((boxes) => boxes.map((box) => box.clientHeight));
    expect(Math.min(...heights), `${width}px: ${heights}`).toBeGreaterThan(150);
  }
});

test('keeps the drawings tall enough on a desktop, however many skills there are', async ({ page }) => {
  await page.setViewportSize({ width: 1653, height: 957 });
  for (const { path } of pages) {
    await page.goto(path);
    await expect(page.locator('#experience [data-stage][data-ready]')).toBeAttached();
    const heights = await page
      .locator('#experience [data-box]')
      .evaluateAll((boxes) => boxes.map((box) => box.clientHeight));
    // Under 290 Coforge loses its third column and what stands at its sides.
    expect(heights[0]).toBeGreaterThanOrEqual(290);
    expect(Math.min(...heights), `${path}: ${heights}`).toBeGreaterThanOrEqual(240);
  }
});

test('brings the requests at Coforge to their end, also in a wide, low window', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 870 });
  await page.goto('/');
  await page.locator('#experience [data-stage]').scrollIntoViewIfNeeded();
  const [requests, answers] = await page.locator('[data-drawing="0"] [data-belt]').all();
  // They repeat every 15em: with one that near the end at any moment, none is ever missing.
  await expect
    .poll(() =>
      requests.evaluate((belt) => {
        const end = belt.parentElement!.getBoundingClientRect().right;
        const last = Math.max(...[...belt.children].map((request) => request.getBoundingClientRect().right));
        return last - end;
      }),
    )
    .toBeGreaterThanOrEqual(0);
  const covered = await answers.evaluate((belt) => {
    const { left, right } = belt.parentElement!.getBoundingClientRect();
    return [...belt.children].some((answer) => {
      const box = answer.getBoundingClientRect();
      return box.right > left && box.left < right;
    });
  });
  expect(covered).toBe(true);
});

test('plays the open drawing in a loop, until it is paused', async ({ page }) => {
  await visit(page, '/');
  const drawing = section(page).locator('[data-drawing="0"]');
  const running = () =>
    drawing.evaluate((el) => el.getAnimations({ subtree: true }).filter((one) => one.playState === 'running').length);
  await drawing.scrollIntoViewIfNeeded();
  await expect.poll(running).toBeGreaterThan(0);
  // Its clock has no frames. At the end of the loop it begins again, exactly one loop later.
  const clock = () =>
    drawing.evaluate((el) => {
      const [one] = el.getAnimations().filter(({ effect }) => !(effect as KeyframeEffect).getKeyframes().length);
      return { began: Number(one.startTime), length: Number(one.effect?.getTiming().duration) };
    });
  const { began, length } = await clock();
  await expect.poll(async () => (await clock()).began, { timeout: length + 5_000 }).toBeCloseTo(began + length, 1);
  await expect.poll(running).toBeGreaterThan(0);
  await section(page).getByRole('button', { name: 'Pause animation' }).click();
  await expect.poll(running).toBe(0);
});

test('stays still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit(page, '/');
  const playing = await section(page).evaluate((el) => el.getAnimations({ subtree: true }).length);
  expect(playing).toBe(0);
});

test("cuts no job's text, on small laptops and sideways tablets too", async ({ page }) => {
  for (const { path } of pages)
    for (const [width, height] of [
      [1280, 585],
      [1366, 633],
      [1024, 690],
      [1440, 780],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await expect(page.locator('#experience [data-stage][data-ready]')).toBeAttached();
      const spare = await page.locator('#experience [data-job] > [data-body]').evaluateAll((bodies) =>
        bodies.map((body) => {
          const text = document.createRange();
          text.selectNodeContents([...body.querySelectorAll('p[data-words]')].pop() as Element);
          return body.getBoundingClientRect().bottom - text.getBoundingClientRect().bottom;
        }),
      );
      expect(Math.min(...spare), `${path} ${width}x${height}: ${spare}`).toBeGreaterThanOrEqual(0);
    }
});
