import { type Locator, type Page, expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    heading: 'What I can do for you',
    offers: [
      'Build a web product from start to finish',
      'Build a fast website for your business',
      'Put AI to work in your company',
    ],
    firstText:
      'From the first screen to the deployed system, including accounts, permissions and separate data for each customer. I led the build of a platform like this at TIVIT and am building Church on my own.',
    card: ['Identity card', 'Specimen', 'New customer', 'Name', 'Date of birth', 'Number', 'Valid until'],
    name: 'Ana Martins',
    examples: [
      { tab: 'Customers', caption: 'Answering a customer (made-up data)', shows: 'Approved and sent by Paula' },
      { tab: 'Meetings', caption: 'From a meeting to tasks (made-up data)', shows: 'Call the supplier' },
      { tab: 'Numbers', caption: 'Asking your own numbers (made-up data)', shows: 'The blender' },
      { tab: 'Documents', caption: 'From a document to data (made-up data)', shows: 'Filled in from the document' },
    ],
    pause: 'Pause animation',
    play: 'Play animation',
  },
  {
    path: '/pt/',
    heading: 'O que posso fazer por você',
    offers: [
      'Criar um produto web do começo ao fim',
      'Criar um site rápido para a sua empresa',
      'Levar IA para a sua empresa',
    ],
    firstText:
      'Da primeira tela ao sistema publicado, com contas, permissões e dados separados por cliente. Liderei o desenvolvimento de uma plataforma assim na TIVIT e estou construindo o Church por conta própria.',
    card: ['RG', 'Modelo', 'Cadastro de cliente', 'Nome', 'Data de nascimento', 'Número', 'Validade'],
    name: 'Ana Martins',
    examples: [
      { tab: 'Clientes', caption: 'Resposta para um cliente (dados fictícios)', shows: 'Aprovado e enviado por Paula' },
      { tab: 'Reuniões', caption: 'Da reunião às tarefas (dados fictícios)', shows: 'Ligar para o fornecedor' },
      { tab: 'Números', caption: 'Pergunta sobre as vendas (dados fictícios)', shows: 'O liquidificador' },
      {
        tab: 'Documentos',
        caption: 'Do documento ao cadastro (dados fictícios)',
        shows: 'Preenchido a partir do documento',
      },
    ],
    pause: 'Pausar animação',
    play: 'Reproduzir animação',
  },
];

const section = (page: Page, heading: string) =>
  page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: heading }) });

// The radio itself is invisible; its label is what a visitor clicks.
const pick = (page: Page, tab: string) => page.locator('[data-examples] label', { hasText: tab }).click();

const moving = (page: Page) =>
  page.locator('[data-stage]').evaluate((el) => el.getAnimations({ subtree: true }).length);

// How solid the text looks, counting everything around it.
const solidity = (text: Locator) =>
  text.evaluate((el) => {
    let opacity = getComputedStyle(el).visibility === 'visible' ? 1 : 0;
    for (let at: Element | null = el; at; at = at.parentElement) opacity *= Number(getComputedStyle(at).opacity);
    return opacity;
  });

for (const { path, heading, offers, firstText, card, name, examples, pause, play } of pages) {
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

    test('labels the identity card, and every example as made up', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const figure = section(page, heading).locator('figure');
      for (const { tab, caption } of examples) {
        await pick(page, tab);
        await expect(figure.getByText(caption, { exact: true })).toBeVisible();
      }
      for (const label of card) await expect(figure.getByText(label, { exact: true }).first()).toBeVisible();
    });

    test('plays the examples one after the other, and starts again after the last', async ({ page }) => {
      test.setTimeout(60_000);
      await page.goto(path);
      const figure = section(page, heading).locator('figure');
      await figure.scrollIntoViewIfNeeded();
      for (const { tab, shows } of [...examples, examples[0]]) {
        await expect(figure.getByRole('radio', { name: tab })).toBeChecked({ timeout: 12_000 });
        // It starts without its result and gets there.
        const result = figure.getByText(shows, { exact: true });
        await expect.poll(() => solidity(result)).toBe(0);
        await expect.poll(() => solidity(result), { timeout: 9000 }).toBe(1);
      }
    });

    test('jumps to an example, fills in the form, and holds when paused', async ({ page }) => {
      await page.goto(path);
      const figure = section(page, heading).locator('figure');
      const { tab, shows } = examples[3];
      const value = figure.locator('[data-to="0"]', { hasText: name });
      await figure.scrollIntoViewIfNeeded();
      await pick(page, tab);
      await expect.poll(() => solidity(value)).toBe(0);
      await expect.poll(() => solidity(value), { timeout: 8000 }).toBe(1);

      await figure.getByRole('button', { name: pause }).press('Enter');
      const time = () => figure.locator('[data-filled]').evaluate((el) => Number(el.getAnimations()[0]?.currentTime));
      // A pause settles on the next frame.
      await figure.locator('[data-filled]').evaluate(async (el) => {
        await el.getAnimations()[0].ready;
      });
      const stopped = await time();
      await page.waitForTimeout(500);
      expect(await time()).toBe(stopped);

      // Still paused, another example shows finished and stays.
      await pick(page, examples[1].tab);
      expect(await solidity(figure.getByText(examples[1].shows, { exact: true }))).toBe(1);
      expect(await moving(page)).toBe(0);
      await expect(figure.getByRole('button', { name: play })).toBeVisible();

      await pick(page, tab);
      await figure.getByRole('button', { name: play }).press('Enter');
      await expect.poll(() => solidity(figure.getByText(shows, { exact: true }))).toBe(0);
      await expect.poll(time).toBeGreaterThan(0);
    });

    test('keeps every example still and finished with reduced motion, by mouse or keyboard', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      const figure = section(page, heading).locator('figure');
      await figure.scrollIntoViewIfNeeded();
      await figure.getByRole('radio', { name: examples[0].tab }).focus();
      const { height } = (await figure.boundingBox())!;
      for (const { tab, shows } of examples) {
        await expect(figure.getByRole('radio', { name: tab })).toBeChecked();
        expect(await solidity(figure.getByText(shows, { exact: true }))).toBe(1);
        expect((await figure.boundingBox())?.height).toBe(height);
        expect(await moving(page)).toBe(0);
        await page.keyboard.press('ArrowRight');
      }
      await expect(figure.getByRole('radio', { name: examples[0].tab })).toBeChecked();
      await pick(page, examples[2].tab);
      expect(await solidity(figure.getByText(examples[2].shows, { exact: true }))).toBe(1);
    });

    test('offers no prices, packages, automation or .NET', async ({ page }) => {
      await page.goto(path);
      const text = await section(page, heading).innerText();
      expect(text).not.toMatch(/R\$|\$|US\$|\.NET|automat|automa[çc]|pacote|package|price|preço/i);
    });
  });
}

test('waits on an example picked with the keyboard until the visitor leaves the picker', async ({ page }) => {
  await page.goto('/');
  const figure = page.locator('[data-examples]');
  const example = (name: string) => figure.getByRole('radio', { name });
  await figure.scrollIntoViewIfNeeded();
  const clock = figure.locator('label', { hasText: 'Customers' }).locator('[data-clock]');
  await expect.poll(() => clock.evaluate((el) => Number(el.getAnimations()[0]?.currentTime))).toBeGreaterThan(0);
  await example('Customers').focus();
  await page.keyboard.press('ArrowRight');
  await expect(example('Meetings')).toBeChecked();
  await figure
    .locator('label', { hasText: 'Meetings' })
    .locator('[data-clock]')
    .evaluate((el) => el.getAnimations()[0].finish());
  await page.waitForTimeout(300);
  await expect(example('Meetings')).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(example('Numbers')).toBeChecked();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, heading, examples } of pages) {
    test(`${path} shows each example finished`, async ({ page }) => {
      await page.goto(path);
      for (const { tab, shows } of examples) {
        await pick(page, tab);
        expect(await solidity(section(page, heading).locator('figure').getByText(shows, { exact: true }))).toBe(1);
      }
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

test('puts the three offers side by side on desktop, with the AI examples in the middle, and stacks them on phones', async ({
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

for (const { path, examples } of pages) {
  test(`${path} keeps every example inside a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    for (const { tab } of examples) {
      await pick(page, tab);
      const outside = await page
        .locator('[data-examples]')
        .evaluate(
          (el) =>
            [...el.querySelectorAll('p, b, span, label')].filter(
              (text) => text.getBoundingClientRect().right > el.getBoundingClientRect().right + 1,
            ).length,
        );
      expect(outside).toBe(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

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
