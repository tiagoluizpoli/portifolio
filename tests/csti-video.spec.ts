import { type Page, expect, test } from '@playwright/test';

const VIDEO_PATH = '/videos/csti.mp4';
const pages = [
  { path: '/', alt: 'CSTI home page with the 3D office', pause: 'Pause video', play: 'Play video' },
  { path: '/pt/', alt: 'Página inicial da CSTI com o escritório 3D', pause: 'Pausar vídeo', play: 'Reproduzir vídeo' },
];

const videoRequests = (page: Page) => {
  const seen: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === VIDEO_PATH) seen.push(request.url());
  });
  return seen;
};

// The still keeps the description; the video over it is decoration with its own button.
const clip = (page: Page) => page.locator('video');
const paused = (page: Page) => clip(page).evaluate((video: HTMLVideoElement) => video.paused);

test('the video is not requested on load, and is once the visitor gets near it', async ({ page }) => {
  const seen = videoRequests(page);
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(seen).toHaveLength(0);

  await clip(page).scrollIntoViewIfNeeded();
  await expect.poll(() => seen.length).toBeGreaterThan(0);
});

for (const { path, alt, pause, play } of pages) {
  test(`${path}: muted, plays while visible, and stays paused once paused`, async ({ page }) => {
    await page.goto(path);
    const video = clip(page);
    await expect(page.locator('[data-clip]').getByRole('img', { name: alt })).toBeAttached();
    await video.scrollIntoViewIfNeeded();
    expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
    await expect.poll(() => paused(page)).toBe(false);

    // Keyboard: focus the button and press Enter.
    const button = page.getByRole('button', { name: pause });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => paused(page)).toBe(true);
    await expect(page.getByRole('button', { name: play })).toBeVisible();

    // Scrolling away and back doesn't restart it.
    await page.evaluate(() => scrollTo(0, 0));
    await video.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(await paused(page)).toBe(true);

    await page.getByRole('button', { name: play }).press('Space');
    await expect.poll(() => paused(page)).toBe(false);
  });
}

test('plays when the visitor jumps straight to it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await clip(page).evaluate((video) => video.scrollIntoView());
  await expect.poll(() => paused(page)).toBe(false);
});

test('pauses while scrolled out of view', async ({ page }) => {
  await page.goto('/');
  await clip(page).scrollIntoViewIfNeeded();
  await expect.poll(() => paused(page)).toBe(false);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => paused(page)).toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('starts paused', async ({ page }) => {
    await page.goto('/');
    const { play } = pages[0];
    await clip(page).scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: play })).toBeVisible();
    await page.waitForTimeout(500);
    expect(await paused(page)).toBe(true);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('shows the still image and no button', async ({ page }) => {
    const seen = videoRequests(page);
    await page.goto('/');
    const still = page.locator('[data-clip]').getByRole('img', { name: pages[0].alt });
    await still.scrollIntoViewIfNeeded();
    await expect(still).toBeVisible();
    expect(await still.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.getByRole('button', { name: pages[0].play })).toHaveCount(0);
    await page.waitForLoadState('networkidle');
    expect(seen).toHaveLength(0);
  });
});
