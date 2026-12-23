import { type Page, expect, test } from '@playwright/test';

const pages = [
  {
    path: '/',
    experience: 'Experience',
    heading: 'AI agents write and review the code. I set the rules and make the decisions.',
    paragraphs: [
      'Every change starts from a written spec. AI builds it, AI reviews it, and automated tests run before it ships. I designed this process and I answer for what comes out of it.',
      'A real example: while working on Church’s speed, an agent noticed that if two leaders opened the same new schedule at the same moment, one of them would get an error. The product hadn’t even been released. The agent brought the decision to me, and the fix came with a test that recreates that exact moment.',
      'I run my work and my life with AI every day.',
    ],
    labels: ['Leader 1', 'Leader 2', 'New schedule', 'Opened at the same moment'],
    before: 'Before',
    after: 'After the fix',
    opening: 'Opening…',
    opens: 'Schedule opens',
    error: 'Gets an error',
  },
  {
    path: '/pt/',
    experience: 'Experiência',
    heading: 'Agentes de IA escrevem e revisam o código. Eu defino as regras e tomo as decisões.',
    paragraphs: [
      'Toda mudança começa com uma especificação escrita. A IA constrói, a IA revisa e testes automatizados rodam antes da entrega. Eu criei esse processo e respondo pelo que sai dele.',
      'Um exemplo real: enquanto trabalhava na velocidade do Church, um agente percebeu que, se dois líderes abrissem a mesma escala nova no mesmo instante, um deles receberia um erro. O produto nem tinha sido lançado. O agente trouxe a decisão para mim, e a correção veio com um teste que recria exatamente esse momento.',
      'Uso IA todos os dias, no trabalho e na vida pessoal.',
    ],
    labels: ['Líder 1', 'Líder 2', 'Nova escala', 'Os dois abrem ao mesmo tempo'],
    before: 'Antes',
    after: 'Depois da correção',
    opening: 'Abrindo…',
    opens: 'Escala aberta',
    error: 'Deu erro',
  },
];

// How long the example's dots run (1.3 s in the section's script), with room to spare.
const RUN_MS = 1500;

const section = (page: Page, heading: string) =>
  page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: heading }) });

for (const p of pages) {
  test.describe(p.path, () => {
    test('shows the approved copy right before Experience, with no links', async ({ page }) => {
      await page.goto(p.path);
      const how = section(page, p.heading);
      for (const text of p.paragraphs) await expect(how.getByText(text, { exact: true })).toBeVisible();
      for (const label of p.labels) await expect(how.getByText(label, { exact: true }).first()).toBeVisible();
      await expect(how.getByRole('link')).toHaveCount(0);
      const order = await page.$$eval('main h2', (h2s) => h2s.map((h) => h.textContent));
      expect(order.indexOf(p.heading)).toBe(order.indexOf(p.experience) - 1);
    });

    test('starts on before and switches by mouse or touch, announcing the outcome', async ({ page, isMobile }) => {
      // "Opening…" shows only while the dots run, so the test moves the page's clock itself.
      await page.clock.install();
      await page.goto(p.path);
      const how = section(page, p.heading);
      const group = how.getByRole('radiogroup', { name: p.labels[3] });
      await expect(group.getByRole('radio', { name: p.before })).toBeChecked();
      await how.scrollIntoViewIfNeeded();
      await page.clock.runFor(RUN_MS);
      await expect(how.getByText(p.error, { exact: true })).toBeVisible();

      const after = group.getByText(p.after, { exact: true });
      await (isMobile ? after.tap() : after.click());
      await expect(group.getByRole('radio', { name: p.after })).toBeChecked();
      await expect(how.getByText(p.opening, { exact: true }).first()).toBeVisible();
      await page.clock.runFor(RUN_MS);
      await expect(how.getByRole('status')).toHaveText(`${p.labels[0]}: ${p.opens}. ${p.labels[1]}: ${p.opens}.`);
      await expect(how.getByText(p.error, { exact: true })).toBeHidden();
      await expect(how.getByText(p.opening, { exact: true })).toHaveCount(2);
      await expect(how.getByText(p.opening, { exact: true }).first()).toBeHidden();
    });

    test('switches by keyboard', async ({ page }) => {
      await page.goto(p.path);
      const group = section(page, p.heading).getByRole('radiogroup');
      await group.getByRole('radio', { name: p.before }).focus();
      await page.keyboard.press('ArrowRight');
      await expect(group.getByRole('radio', { name: p.after })).toBeChecked();
      await expect(section(page, p.heading).getByRole('status')).toHaveText(
        `${p.labels[0]}: ${p.opens}. ${p.labels[1]}: ${p.opens}.`,
      );
      await page.keyboard.press('ArrowLeft');
      await expect(section(page, p.heading).getByRole('status')).toHaveText(
        `${p.labels[0]}: ${p.opens}. ${p.labels[1]}: ${p.error}.`,
      );
    });

    test('shows each state at once with reduced motion', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(p.path);
      const how = section(page, p.heading);
      await how.getByText(p.after, { exact: true }).click();
      await expect(how.getByText(p.opens, { exact: true })).toHaveCount(2);
      for (const el of await how.getByText(p.opens, { exact: true }).all()) await expect(el).toBeVisible();
      await expect(how.getByText(p.opening, { exact: true }).first()).toBeHidden();
      await expect(how.locator('[data-run]')).toHaveCount(0);
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const p of pages) {
    test(`${p.path} shows the finished before state, and after the fix when picked`, async ({ page }) => {
      await page.goto(p.path);
      const how = section(page, p.heading);
      await expect(how.getByText(p.error, { exact: true })).toBeVisible();
      await expect(how.getByText(p.opening, { exact: true }).first()).toBeHidden();
      await how.getByText(p.after, { exact: true }).click();
      await expect(how.getByText(p.error, { exact: true })).toBeHidden();
      for (const el of await how.getByText(p.opens, { exact: true }).all()) await expect(el).toBeVisible();
    });
  }
});

test('puts the example beside the text on desktop and below it on phones', async ({ page }) => {
  const below = async () => {
    const how = section(page, pages[0].heading);
    const text = await how.getByText(pages[0].paragraphs[2], { exact: true }).boundingBox();
    const example = await how.getByRole('radiogroup').boundingBox();
    return text && example && example.y >= text.y + text.height;
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  expect(await below()).toBe(false);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await below()).toBe(true);
});
