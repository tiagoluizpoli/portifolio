import { type Page, expect, test } from '@playwright/test';
import en from '../src/content/offers-en';
import pt from '../src/content/offers-pt';

const pages = [
  { path: '/', text: en },
  { path: '/pt/', text: pt },
];
const GROUPS = [
  ['book', 'orders', 'quote', 'stock', 'visit'],
  ['site', 'shop', 'menu', 'event', 'homes'],
  ['reply', 'tasks', 'chart', 'document', 'inbox', 'product'],
];
const EXAMPLES = GROUPS.flatMap((ids, group) => ids.map((id) => ({ id, group })));

const offers = (page: Page) => page.locator('#offers');
const radio = (page: Page, id: string) => offers(page).locator(`input[value="${id}"]`);
/** The radio itself is invisible; its label is what a visitor presses. */
const chip = (page: Page, id: string) =>
  offers(page).locator('.picker label', { has: page.locator(`[value="${id}"]`) });
const title = (page: Page, group: number) => offers(page).locator('.opener').nth(group);

/** Opens an example as a visitor does: on phones and without JavaScript its offer comes first. */
async function pick(page: Page, { id, group }: { id: string; group: number }) {
  await title(page, group).click();
  await chip(page, id).click();
}

const showing = (page: Page) =>
  offers(page)
    .locator('[data-scene]')
    .evaluateAll((scenes) =>
      scenes
        .filter((scene) => scene.checkVisibility({ visibilityProperty: true, contentVisibilityAuto: true }))
        .map((scene) => (scene as HTMLElement).dataset.scene),
    );

const clock = (page: Page, id: string) => chip(page, id).locator('[data-clock]');
const time = (page: Page, id: string) =>
  clock(page, id).evaluate((line) => Number(line.getAnimations()[0]?.currentTime ?? 0));
const finish = (page: Page, id: string) => clock(page, id).evaluate((line) => line.getAnimations()[0].finish());

/** Words of the example on screen that reach past the sides of the page. */
const cutWords = (page: Page) =>
  offers(page).evaluate((section) => {
    const [scene] = [...section.querySelectorAll('[data-scene]')].filter((each) =>
      each.checkVisibility({ visibilityProperty: true }),
    );
    const { left, right } = section.getBoundingClientRect();
    return [...scene.querySelectorAll('p, b, span, small')]
      .filter((words) => words.textContent?.trim() && words.checkVisibility({ visibilityProperty: true }))
      .filter((words) => {
        const box = words.getBoundingClientRect();
        return box.right > right + 1 || box.left < left - 1;
      })
      .map((words) => words.textContent);
  });

for (const { path, text } of pages) {
  test.describe(path, () => {
    test('has its title, introduction and three offers', async ({ page }) => {
      await page.goto(path);
      await expect(offers(page).getByRole('heading', { level: 2 })).toHaveText(text.heading);
      await expect(offers(page).getByText(text.intro)).toBeVisible();
      await expect(offers(page).getByRole('heading', { level: 3 })).toHaveText(text.offers.map((offer) => offer.title));
      await expect(offers(page).getByText(text.offers[0].text)).toBeVisible();
    });

    for (const width of [320, 390]) {
      test(`shows every example still and whole at ${width} px with reduced motion`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(path);
        await offers(page).scrollIntoViewIfNeeded();
        await expect(offers(page).getByRole('button', { name: text.motion.play }).first()).toBeVisible();
        for (const example of EXAMPLES) {
          await pick(page, example);
          await expect.poll(() => showing(page)).toEqual([example.id]);
          expect(await cutWords(page), example.id).toEqual([]);
        }
        expect(await offers(page).evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    }

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test('shows every example finished, and no pause button', async ({ page }) => {
        await page.goto(path);
        for (const example of EXAMPLES) {
          await pick(page, example);
          expect(await showing(page)).toEqual([example.id]);
        }
        await expect(offers(page).getByRole('button')).toHaveCount(0);
      });
    });
  });
}

test('plays one example after the other, at one height, until paused', async ({ page }) => {
  await page.goto('/');
  await offers(page).scrollIntoViewIfNeeded();
  await expect.poll(() => time(page, 'book')).toBeGreaterThan(0);
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  for (const [now, next] of [
    ['book', 'orders'],
    ['visit', 'site'],
    ['product', 'book'],
  ]) {
    const example = EXAMPLES.find(({ id }) => id === now)!;
    if (now !== 'book') await pick(page, example);
    // The change to it is over once its clock runs.
    await expect.poll(() => time(page, now)).toBeGreaterThan(0);
    await finish(page, now);
    await expect.poll(() => showing(page)).toEqual([next]);
    expect(await height()).toBe(before);
  }

  await expect.poll(() => time(page, 'book')).toBeGreaterThan(0);
  await offers(page).getByRole('button', { name: en.motion.pause }).press('Enter');
  await expect(offers(page).getByRole('button', { name: en.motion.play })).toBeVisible();
  // A pause settles on the next frame.
  await clock(page, 'book').evaluate((line) => line.getAnimations()[0].ready);
  const stopped = await time(page, 'book');
  await page.waitForTimeout(400);
  expect(await time(page, 'book')).toBe(stopped);
});

test('lets go of its animations off screen and takes them up where they were', async ({ page }) => {
  await page.goto('/');
  await offers(page).scrollIntoViewIfNeeded();
  await expect.poll(() => time(page, 'book')).toBeGreaterThan(1000);
  await offers(page).getByRole('button', { name: en.motion.pause }).press('Enter');
  await clock(page, 'book').evaluate((line) => line.getAnimations()[0].ready);
  const paused = () =>
    offers(page).evaluate((section) =>
      section
        .getAnimations({ subtree: true })
        .filter(({ playState }) => playState === 'paused')
        .map(({ currentTime }) => Number(currentTime))
        .sort((a, b) => a - b),
    );
  const before = await paused();
  expect(before.length).toBeGreaterThan(0);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect.poll(paused).toEqual([]);
  await offers(page).scrollIntoViewIfNeeded();
  await expect.poll(paused).toEqual(before);
});

test('is where it was from the first frame after a jump back to it', async ({ page }) => {
  await page.goto('/');
  await offers(page).scrollIntoViewIfNeeded();
  await expect.poll(() => time(page, 'book')).toBeGreaterThan(1000);
  const counts = await offers(page).evaluate(async (section) => {
    const frame = () => new Promise(requestAnimationFrame);
    const count = () =>
      section.getAnimations({ subtree: true }).filter((animation) => !(animation instanceof CSSTransition)).length;
    const back = scrollY;
    const before = count();
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    while (count() === before) await frame();
    // Between frames, as when a visitor jumps.
    await new Promise((resolve) => setTimeout(resolve, 100));
    scrollTo({ top: back, behavior: 'instant' });
    // Scroll events come before this frame's callbacks, and observers after them.
    await frame();
    return [before, count()];
  });
  expect(counts[1]).toBe(counts[0]);
});

test('keeps the words where they are until the chosen example is ready', async ({ page }) => {
  // Its pictures never come, so it waits for as long as it may.
  await page.route('**/images/examples/bike*', () => {});
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  // Also after the window has changed size.
  await page.setViewportSize({ width: 1440, height: 900 });
  await offers(page).scrollIntoViewIfNeeded();
  await expect.poll(() => time(page, 'book')).toBeGreaterThan(0);
  const places = await chip(page, 'orders').evaluate(async (name) => {
    const words = name.closest('.offer')!.querySelector('.text')!;
    const place = () => Math.round(words.getBoundingClientRect().left);
    const all = [place()];
    (name as HTMLElement).click();
    for (const start = performance.now(); performance.now() - start < 150; ) {
      await new Promise(requestAnimationFrame);
      all.push(place());
    }
    return [...new Set(all)];
  });
  expect(places).toHaveLength(1);
});

test('keeps an example picked with the keyboard until the visitor leaves the names', async ({ page }) => {
  await page.goto('/');
  await offers(page).scrollIntoViewIfNeeded();
  await expect.poll(() => time(page, 'book')).toBeGreaterThan(0);
  await radio(page, 'book').focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => time(page, 'orders')).toBeGreaterThan(0);
  await finish(page, 'orders');
  await page.waitForTimeout(300);
  await expect(radio(page, 'orders')).toBeChecked();
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await expect(radio(page, 'quote')).toBeChecked();
});

test('keeps what is on a device inside it while one example turns into the next', async ({ page }) => {
  // On phones one screen rises whole over the other instead.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await offers(page).scrollIntoViewIfNeeded();
  await expect.poll(() => time(page, 'book')).toBeGreaterThan(0);
  await chip(page, 'stock').click();
  await page.waitForTimeout(1200);
  await chip(page, 'visit').click();
  const nested = offers(page).locator('[data-ghost] > [data-ghost]');
  await expect(nested).not.toHaveCount(0);
  const worst = await offers(page).evaluate((section) => {
    const boxes = [...section.querySelectorAll('[data-ghost] > [data-ghost]')];
    const animations = section.getAnimations({ subtree: true });
    for (const animation of animations) animation.pause();
    let past = 0;
    for (let at = 0; at < 950; at += 50) {
      for (const animation of animations) animation.currentTime = at;
      for (const box of boxes) {
        const [inner, outer] = [box, box.parentElement!].map((item) => item.getBoundingClientRect());
        past = Math.max(
          past,
          outer.left - inner.left,
          outer.top - inner.top,
          inner.right - outer.right,
          inner.bottom - outer.bottom,
        );
      }
    }
    return past;
  });
  expect(worst).toBeLessThanOrEqual(1);
});

test('goes to the next example with a swipe, and back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await offers(page).scrollIntoViewIfNeeded();
  // Paused, so the show doesn't move on by itself meanwhile.
  await offers(page).getByRole('button').first().click();
  const swipe = (from: number, to: number) =>
    offers(page)
      .locator('.stack')
      .first()
      .evaluate(
        (stack, [start, end]) => {
          const send = (type: string, clientX: number) => {
            const touch = new Touch({ identifier: 1, target: stack, clientX, clientY: 300 });
            const touches = type === 'touchstart' ? [touch] : [];
            stack.dispatchEvent(new TouchEvent(type, { bubbles: true, touches, changedTouches: [touch] }));
          };
          send('touchstart', start);
          send('touchend', end);
        },
        [from, to],
      );
  const chosen = () => offers(page).locator('[data-offer=system] .picker input:checked').getAttribute('value');
  await swipe(300, 80);
  expect(await chosen()).toBe('orders');
  await swipe(80, 300);
  expect(await chosen()).toBe('book');
});
