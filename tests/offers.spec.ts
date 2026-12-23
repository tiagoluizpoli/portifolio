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
    filled: 'Preenchido com os dados do documento',
    madeUp: 'Documento e dados fictícios',
  },
];

const section = (page: Page, heading: string) =>
  page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: heading }) });

// The form's copy of the name: transparent until the card is read.
const formName = (page: Page, heading: string, name: string) =>
  section(page, heading).locator('figure').getByText(name, { exact: true }).last();
const isTransparent = (page: Page, heading: string, name: string) =>
  formName(page, heading, name).evaluate((el) => getComputedStyle(el).color === 'rgba(0, 0, 0, 0)');

for (const { path, heading, offers, firstText, card, name, filled, madeUp } of pages) {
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
      // Every picture, so an empty alt (which drops it from the img role) still fails.
      const images = offersBand.locator('img');
      await expect(images).not.toHaveCount(0);
      for (const img of await images.all()) await expect(img).toHaveAttribute('alt', /\S/);
    });

    test('marks the identity card as made up, with the brief labels', async ({ page }) => {
      await page.goto(path);
      const figure = section(page, heading).locator('figure');
      for (const label of card) await expect(figure.getByText(label, { exact: true }).first()).toBeVisible();
      await expect(figure.getByText(madeUp, { exact: true })).toBeVisible();
    });

    test('fills in the form when the card comes into view', async ({ page }) => {
      await page.goto(path);
      expect(await isTransparent(page, heading, name)).toBe(true);
      await section(page, heading).locator('figure').scrollIntoViewIfNeeded();
      await expect(section(page, heading).getByText(filled, { exact: true })).toBeVisible();
      await expect.poll(() => isTransparent(page, heading, name), { timeout: 5000 }).toBe(false);
    });

    test('shows the filled form at once with reduced motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      expect(await isTransparent(page, heading, name)).toBe(false);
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
      expect(await isTransparent(page, heading, name)).toBe(false);
    });
  }
});

test('puts the identity card beside its text on desktop and below it on phones', async ({ page }) => {
  const box = async () => {
    const offer = section(page, pages[0].heading).locator('article').last();
    const text = await offer.getByRole('heading', { level: 3 }).boundingBox();
    const figure = await offer.locator('figure').boundingBox();
    return text && figure && figure.y >= text.y + text.height;
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  expect(await box()).toBe(false);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await box()).toBe(true);
});
