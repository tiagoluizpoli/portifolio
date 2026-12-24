import { expect, test } from '@playwright/test';

test('keeps what is in a box inside it while one example turns into the next', async ({ page }) => {
  await page.goto('/');
  const figure = page.locator('[data-examples]');
  const pick = (name: string) => figure.locator('label', { hasText: name }).click();
  await figure.scrollIntoViewIfNeeded();
  await expect.poll(() => figure.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBeGreaterThan(0);
  await pick('Documents');
  await page.waitForTimeout(1200);
  await pick('Numbers');
  const outside = await figure.evaluate((el) => {
    const boxes = [...el.querySelectorAll('[data-ghost] > [data-ghost]')];
    const animations = el.getAnimations({ subtree: true });
    for (const animation of animations) animation.pause();
    let worst = 0;
    for (let at = 0; at < 950; at += 50) {
      for (const animation of animations) animation.currentTime = at;
      for (const box of boxes) {
        const [a, b] = [box, box.parentElement!].map((item) => item.getBoundingClientRect());
        worst = Math.max(worst, b.left - a.left, b.top - a.top, a.right - b.right, a.bottom - b.bottom);
      }
    }
    return { boxes: boxes.length, worst };
  });
  expect(outside.boxes).toBe(4);
  expect(outside.worst).toBeLessThanOrEqual(1);
});
