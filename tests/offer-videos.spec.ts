import { type Page, expect, test } from '@playwright/test';

const VIDEO_PATHS = ['/videos/church.mp4', '/videos/csti.mp4'];
const CSTI = 'CSTI home page with the 3D office';
const en = { path: '/', pause: 'Pause video', play: 'Play video' };
const pt = { path: '/pt/', pause: 'Pausar vídeo', play: 'Reproduzir vídeo' };
const pages = [
  { ...en, alt: 'Church: building the February 2027 schedule' },
  { ...en, alt: CSTI },
  { ...pt, alt: 'Church: montagem da escala de fevereiro de 2027' },
  { ...pt, alt: 'Página inicial da CSTI com o escritório 3D' },
];

const videoRequests = (page: Page) => {
  const seen: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (VIDEO_PATHS.includes(pathname) && !seen.includes(pathname)) seen.push(pathname);
  });
  return seen;
};

// The still keeps the description; the video over it is decoration with its own button.
const picture = (page: Page, alt: string) =>
  page.locator('[data-clip]').filter({ has: page.getByRole('img', { name: alt }) });
const clip = (page: Page, alt = CSTI) => picture(page, alt).locator('video');
const paused = (page: Page, alt = CSTI) => clip(page, alt).evaluate((video: HTMLVideoElement) => video.paused);
const time = (page: Page, alt = CSTI) => clip(page, alt).evaluate((video: HTMLVideoElement) => video.currentTime);
// Playing means the picture moves, not just that the element says so.
const expectPlaying = async (page: Page, alt = CSTI) => {
  const start = await time(page, alt);
  await expect.poll(() => time(page, alt)).toBeGreaterThan(start);
};
// Scrolling can glide, so wait until the video is really out of view.
const scrollAway = async (page: Page, alt = CSTI) => {
  await page.evaluate(() => scrollTo(0, 0));
  await expect(clip(page, alt)).not.toBeInViewport();
};

test('the videos are not requested on load, and are once the visitor gets near it', async ({ page }) => {
  const seen = videoRequests(page);
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(seen).toHaveLength(0);

  await clip(page).scrollIntoViewIfNeeded();
  await expect.poll(() => seen.length).toBe(VIDEO_PATHS.length);
});

for (const { path, alt, pause, play } of pages) {
  test(`${path} ${alt}: muted, plays while visible, and stays paused once paused`, async ({ page }) => {
    await page.goto(path);
    const video = clip(page, alt);
    await video.scrollIntoViewIfNeeded();
    expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
    await expectPlaying(page, alt);

    // Keyboard: focus the button and press Enter.
    const button = picture(page, alt).getByRole('button', { name: pause });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => paused(page, alt)).toBe(true);
    await expect(picture(page, alt).getByRole('button', { name: play })).toBeVisible();

    // Scrolling away and back doesn't restart it.
    await scrollAway(page, alt);
    await video.scrollIntoViewIfNeeded();
    const stopped = await time(page, alt);
    await page.waitForTimeout(500);
    expect(await paused(page, alt)).toBe(true);
    expect(await time(page, alt)).toBe(stopped);

    await picture(page, alt).getByRole('button', { name: play }).press('Space');
    await expectPlaying(page, alt);
  });
}

test('plays when the visitor jumps straight to it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await clip(page).evaluate((video) => video.scrollIntoView({ behavior: 'instant' }));
  await expectPlaying(page);
});

test('pauses while scrolled out of view', async ({ page }) => {
  await page.goto('/');
  await clip(page).scrollIntoViewIfNeeded();
  await expectPlaying(page);
  await scrollAway(page);
  await expect.poll(() => paused(page)).toBe(true);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('starts paused', async ({ page }) => {
    await page.goto('/');
    const { play } = pages[0];
    await clip(page).scrollIntoViewIfNeeded();
    await expect(picture(page, CSTI).getByRole('button', { name: play })).toBeVisible();
    await page.waitForTimeout(500);
    expect(await paused(page)).toBe(true);
    expect(await time(page)).toBe(0);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('shows the still image and no button', async ({ page }) => {
    const seen = videoRequests(page);
    await page.goto('/');
    const still = picture(page, CSTI).getByRole('img');
    await still.scrollIntoViewIfNeeded();
    await expect(still).toBeVisible();
    expect(await still.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(picture(page, CSTI).getByRole('button', { name: pages[0].play })).toHaveCount(0);
    await page.waitForLoadState('networkidle');
    expect(seen).toHaveLength(0);
  });
});
