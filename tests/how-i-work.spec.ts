import { type Page, expect, test } from '@playwright/test';
import en from '../src/content/en';
import pt from '../src/content/pt';
import type { HowContent } from '../src/content/types';

const pages = [
  { path: '/', content: en },
  { path: '/pt/', content: pt },
];

const section = (page: Page) => page.locator('#how');
/** Holds the animation at a second of its story, the way it looks then. */
const seek = (page: Page, second: number) =>
  section(page).evaluate((element, detail) => element.dispatchEvent(new CustomEvent('seek', { detail })), second);
const opacity = (page: Page, selector: string) =>
  section(page)
    .locator(selector)
    .evaluateAll((elements) => elements.map((element) => Number(getComputedStyle(element).opacity)));

/** The whole picture as it ends: both pages online, only one of them right. */
async function expectFinished(page: Page, how: HowContent) {
  expect(await opacity(page, '[data-live]')).toEqual([1, 1]);
  expect(await opacity(page, '[data-say]')).toEqual([0, 0, 0, 0, 1]);
  await expect(section(page).locator('[data-say]').last()).toHaveText(how.stages[4][1]);
  await expect(section(page).getByText(how.broke).filter({ visible: true })).toHaveCount(1);
}

for (const { path, content } of pages) {
  const { how, experience } = content;

  test.describe(path, () => {
    test('shows one section with both ways of working, right before Experience', async ({ page }) => {
      await page.goto(path);
      const shown = section(page);
      await expect(shown).toHaveCount(1);
      await expect(shown.getByRole('heading', { level: 2 })).toHaveText(how.heading);
      await expect(shown.getByRole('heading', { level: 3 })).toHaveText([how.shortcut, how.process]);
      await expect(shown.getByText(how.lead, { exact: true })).toBeVisible();
      // Each page has its line under it, and only one of them has checks that pass.
      await expect(shown.locator('[data-window]')).toHaveCount(2);
      await expect(shown.locator('[data-rush-line], [data-work-line]')).toHaveCount(2);
      await expect(shown.getByRole('listitem').filter({ hasText: how.checks[0] })).toHaveCount(1);
      await expect(shown.locator('[data-tick]')).toHaveCount(how.checks.length);
      await expect(shown.getByRole('link')).toHaveCount(0);
      const order = await page.$$eval('main h2', (h2s) => h2s.map((h) => h.textContent));
      expect(order.indexOf(how.heading)).toBe(order.indexOf(experience.heading) - 1);
    });

    test('tells the story: a changed plan, a mistake that is caught, and the release', async ({ page }) => {
      await page.goto(path);
      const stage = section(page).locator('[data-stage-text][data-state=now]');
      const chosen = how.decisions.map(({ options, chosen }) => options[chosen]).join(' · ');
      await expect(section(page).locator('[data-note]').last()).toHaveText(chosen);

      await seek(page, 5);
      await expect(stage).toHaveText(how.stages[1][0]);
      expect(await opacity(page, '[data-note]')).toEqual([1, 0, 0]);
      await seek(page, 6.5);
      expect(await opacity(page, '[data-note]')).toEqual([0, 1, 0]);
      await seek(page, 11.5);
      expect(await opacity(page, '[data-note]')).toEqual([0, 0, 1]);

      await seek(page, 16.8);
      await expect(stage).toHaveText(how.stages[3][0]);
      expect(await opacity(page, '[data-flag]')).toEqual([1]);

      await seek(page, 22);
      await expectFinished(page, content.how);
      expect(await opacity(page, '[data-flag]')).toEqual([0]);
    });

    test('is finished and still with reduced motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expectFinished(page, content.how);
      // Only the phone's two tabs are left.
      await expect(section(page).locator('button:not([data-tab])').filter({ visible: true })).toHaveCount(0);
    });

    for (const [width, height] of [
      [1440, 900],
      [1280, 720],
      [1024, 768],
    ])
      test(`fits one ${width}x${height} screen under the menu`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(path);
        // As the menu's link leaves it.
        await section(page).evaluate((element) => element.scrollIntoView({ behavior: 'instant' }));
        const box = (await section(page).boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThanOrEqual(height + 1);
        const past = await section(page).evaluate((element) => element.scrollHeight - element.clientHeight);
        expect(past).toBeLessThanOrEqual(0);
      });
  });
}

test('plays on screen, and pauses and goes on with its button', async ({ page }) => {
  await page.goto('/');
  await section(page).scrollIntoViewIfNeeded();
  const drawing = () => section(page).locator('[data-rush]').getAttribute('style');
  const first = await drawing();
  await expect.poll(drawing).not.toBe(first);
  await section(page).getByRole('button', { name: en.how.motion.pause }).press('Enter');
  const play = section(page).getByRole('button', { name: en.how.motion.play });
  await expect(play).toBeVisible();
  const all = () => section(page).evaluate((element) => element.innerHTML);
  const held = await all();
  await page.waitForTimeout(400);
  expect(await all()).toBe(held);
  await play.press('Enter');
  await expect.poll(all).not.toBe(held);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, content } of pages)
    test(`${path} shows the finished picture`, async ({ page }) => {
      await page.goto(path);
      await expectFinished(page, content.how);
    });
});
