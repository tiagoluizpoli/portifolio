import { type Page, expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    heading: 'What I can do for you',
    offers: [
      'Build a web product from start to finish',
      'Build a fast website for your business',
      'Put AI to work inside your product',
    ],
    firstText:
      'From the first screen to the deployed system, including accounts, permissions and separate data for each customer. I led the build of a platform like this at TIVIT and am building Church on my own.',
    card: ['Identity card', 'Specimen', 'New customer', 'Name', 'Date of birth', 'Number', 'Valid until'],
    name: 'Ana Martins',
    filled: 'Filled in from the document',
    madeUp: 'Made-up document and data',
    pause: 'Pause animation',
    play: 'Play animation',
  },
  {
    path: '/pt/',
    heading: 'O que posso fazer por você',
    offers: [
      'Criar um produto web do começo ao fim',
      'Criar um site rápido para a sua empresa',
      'Colocar IA para trabalhar dentro do seu produto',
    ],
    firstText:
      'Da primeira tela ao sistema publicado, com contas, permissões e dados separados por cliente. Liderei o desenvolvimento de uma plataforma assim na TIVIT e estou construindo o Church por conta própria.',
    card: ['RG', 'Modelo', 'Cadastro de cliente', 'Nome', 'Data de nascimento', 'Número', 'Validade'],
    name: 'Ana Martins',
    filled: 'Preenchido a partir do documento',
    madeUp: 'Documento e dados fictícios',
    pause: 'Pausar animação',
    play: 'Reproduzir animação',
  },
];

const section = (page: Page, heading: string) =>
  page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: heading }) });

// The form's copy of the name: invisible until the card is read, and again once it goes back.
const isEmpty = (page: Page, heading: string, name: string) =>
  section(page, heading)
    .locator('figure')
    .getByText(name, { exact: true })
    .last()
    .evaluate((el) => getComputedStyle(el).opacity === '0');

for (const { path, heading, offers, firstText, card, name, filled, madeUp, pause, play } of pages) {
  test.describe(path, () => {
    test('shows the three offers with the approved copy, before Contact', async ({ page }) => {
      await page.goto(path);
      const offersBand = section(page, heading);
      await expect(offersBand.getByRole('heading', { level: 3 })).toHaveText(offers);
      await expect(offersBand.getByText(firstText, { exact: true })).toBeVisible();
      const order = await page.$$eval('main h2', (h2s) => h2s.map((h) => h.textContent));
      // Later sections (How I work, Experience) sit between it and Contact, the last h2.
      expect(order.indexOf(heading)).toBeGreaterThan(-1);
      expect(order.indexOf(heading)).toBeLessThan(order.length - 1);
      // Every picture, so an empty alt (which drops it from the img role) still fails. The empty schedule is
      // a hidden copy that only the animation uses.
      const images = offersBand.locator('img:not([aria-hidden] img)');
      await expect(images).not.toHaveCount(0);
      for (const img of await images.all()) await expect(img).toHaveAttribute('alt', /\S/);
    });

    test('marks the identity card as made up, with the brief labels', async ({ page }) => {
      await page.goto(path);
      const figure = section(page, heading).locator('figure');
      for (const label of card) await expect(figure.getByText(label, { exact: true }).first()).toBeVisible();
      await expect(figure.getByText(madeUp, { exact: true })).toBeVisible();
    });

    test('fills in the form, takes it back, and stops when paused', async ({ page }) => {
      await page.goto(path);
      const figure = section(page, heading).locator('figure');
      const empty = () => isEmpty(page, heading, name);
      await figure.scrollIntoViewIfNeeded();
      await expect.poll(empty).toBe(true);
      await expect.poll(empty, { timeout: 8000 }).toBe(false);
      await expect.poll(empty, { timeout: 12_000 }).toBe(true);

      await figure.getByRole('button', { name: pause }).press('Enter');
      const time = () => figure.locator('[data-to="0"]').evaluate((el) => Number(el.getAnimations()[0].currentTime));
      // A pause settles on the next frame.
      await figure.locator('[data-to="0"]').evaluate(async (el) => {
        await el.getAnimations()[0].ready;
      });
      const stopped = await time();
      await page.waitForTimeout(500);
      expect(await time()).toBe(stopped);
      await figure.getByRole('button', { name: play }).press('Enter');
      await expect.poll(time).toBeGreaterThan(stopped);
    });

    test('shows the filled form at once with reduced motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      expect(await isEmpty(page, heading, name)).toBe(false);
      await expect(section(page, heading).getByText(filled, { exact: true })).toBeVisible();
    });

    test('offers no prices, packages, automation or .NET', async ({ page }) => {
      await page.goto(path);
      const text = await section(page, heading).innerText();
      expect(text).not.toMatch(/R\$|\$|US\$|\.NET|automat|automa[çc]|pacote|package|price|preço/i);
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, heading, name } of pages) {
    test(`${path} shows the filled form`, async ({ page }) => {
      await page.goto(path);
      expect(await isEmpty(page, heading, name)).toBe(false);
    });
  }
});

test('fills the Church schedule, empties it, and stops when paused', async ({ page }) => {
  await page.goto('/');
  const board = page.locator('[data-board]');
  await board.scrollIntoViewIfNeeded();
  // How much of the full schedule the empty one still hides, from 1 to 0.
  const hidden = () =>
    board.locator('[data-empty]').evaluate((el) => 1 - Number.parseFloat(getComputedStyle(el).translate) / 100);
  await expect.poll(hidden).toBe(1);
  await expect.poll(hidden, { timeout: 8000 }).toBe(0);
  await expect.poll(hidden, { timeout: 12_000 }).toBe(1);
  await board.getByRole('button', { name: 'Pause animation' }).press('Enter');
  await expect(board.getByRole('button', { name: 'Play animation' })).toBeVisible();
  const states = await board
    .locator('[data-camera], [data-empty]')
    .evaluateAll((all) => all.map((el) => el.getAnimations()[0].playState));
  expect(states).toEqual(['paused', 'paused']);
});

test('puts the three offers side by side on desktop, with the card in the middle, and stacks them on phones', async ({
  page,
}) => {
  const boxes = () =>
    section(page, pages[0].heading)
      .locator('article')
      .evaluateAll((offers) => offers.map((offer) => offer.getBoundingClientRect().toJSON() as DOMRect));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const [product, website, ai] = await boxes();
  expect(product.right).toBeLessThan(ai.left);
  expect(ai.right).toBeLessThan(website.left);
  await page.setViewportSize({ width: 390, height: 844 });
  const [first, second, third] = await boxes();
  expect(second.top).toBeGreaterThan(first.bottom);
  expect(third.top).toBeGreaterThan(second.bottom);
});

for (const { path, heading } of pages) {
  test(`${path} fits the offers on one laptop screen, with both pictures whole`, async ({ page }) => {
    await page.setViewportSize({ width: 1290, height: 700 });
    await page.goto(path);
    const offers = section(page, heading);
    await offers.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    const box = await offers.boundingBox();
    // It starts under the menu bar, which stays on screen, and ends by the bottom of the window.
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(701);
    for (const clip of await offers.locator('[data-clip], [data-board]').all()) {
      const picture = await clip.boundingBox();
      // Both are 1280 x 800.
      expect((picture?.width ?? 0) / (picture?.height ?? 1)).toBeCloseTo(1.6, 1);
    }
  });
}
