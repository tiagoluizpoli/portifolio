import { expect, test } from '@playwright/test';

// The build and this test read the same settings. Assertions compare and report a boolean, so a failure never
// prints an address or a number.
function setting(name: 'CONTACT_EMAIL' | 'WHATSAPP_NUMBER'): string {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} to the value the site was built with`);
  return value;
}

const emailHref = `mailto:${setting('CONTACT_EMAIL')}`;
const whatsappHref = `https://wa.me/${setting('WHATSAPP_NUMBER').replace(/\D/g, '')}`;
const LINKEDIN = 'https://www.linkedin.com/in/tiago-seuaciuc';
const GITHUB = 'https://github.com/tiagoluizpoli';

const pages = [
  {
    path: '/',
    heading: 'Tell me what you need.',
    order: ['linkedin', 'whatsapp', 'email'],
    start: 'Hi Tiago! I saw your portfolio and I’d like to talk about a role on my team.',
    other: { label: 'I have a project', text: 'Hi Tiago! I saw your portfolio and I’d like to talk about a project.' },
  },
  {
    path: '/pt/',
    heading: 'Me conta do que você precisa.',
    order: ['whatsapp', 'linkedin', 'email'],
    start: 'Oi, Tiago! Vi seu portfólio e queria conversar sobre um projeto.',
    other: {
      label: 'Estou contratando',
      text: 'Oi, Tiago! Vi seu portfólio e queria conversar sobre uma vaga no meu time.',
    },
  },
];

/** Where a link leads and the message it carries. */
const read = (href: string | null) => {
  const [base, query] = (href ?? '').split('?');
  const values = new URLSearchParams(query);
  return { base, message: values.get('text') ?? values.get('body') };
};

for (const { path, heading, order, start, other } of pages) {
  test(`${path} sends the visitor's own message to the app they pick`, async ({ page }) => {
    await page.goto(path);
    const contact = page.locator('#contact');
    const box = contact.getByRole('textbox');
    const send = (app: string) => contact.locator(`[data-send="${app}"]`);
    const sent = async (app: string) => read(await send(app).getAttribute('href'));
    await expect(contact.getByRole('heading', { level: 2 })).toHaveText(heading);
    const apps = await contact
      .locator('[data-send]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('data-send')));
    expect(apps).toEqual(order);

    const email = await sent('email');
    const whatsapp = await sent('whatsapp');
    expect(email.base === emailHref, 'the email link has the built address').toBe(true);
    expect(whatsapp.base === whatsappHref, 'the WhatsApp link has the built number').toBe(true);
    expect([email.message, whatsapp.message]).toEqual([start, start]);
    await expect(send('linkedin')).toHaveAttribute('href', LINKEDIN);

    // Another topic changes the opening and keeps what the visitor wrote; "&" and line breaks arrive whole.
    const own = '\nAna & Leo, 50%?';
    await box.fill(start + own);
    const topic = contact.getByRole('button', { name: other.label });
    await topic.click();
    await expect(box).toHaveValue(other.text + own);
    await expect(topic).toHaveAttribute('aria-pressed', 'true');
    expect((await sent('whatsapp')).message).toBe(other.text + own);
    expect((await sent('email')).message).toBe((other.text + own).replace('\n', '\r\n'));

    // A message written from scratch is never replaced, only given an opening.
    await box.fill('Call me.');
    await topic.click();
    await expect(box).toHaveValue(`${other.text} Call me.`);

    await box.fill('');
    expect((await sent('whatsapp')).message).toBeNull();
  });

  test(`${path} copies the message on the way to LinkedIn`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await context.route('https://www.linkedin.com/**', (route) => route.fulfill({ body: 'LinkedIn' }));
    await page.goto(path);
    const opened = context.waitForEvent('page');
    const panel = page.locator('[data-copied-panel]');
    await expect(panel).toBeHidden();
    await page.locator('#contact [data-send="linkedin"]').click();
    // The visitor is told while the page is still in front of them.
    await expect(panel).toBeVisible();
    await expect(page.locator('#contact').getByRole('status')).toHaveText(/\S/);
    expect(context.pages().length, 'LinkedIn waits').toBe(1);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(start);
    await opened;
    await expect.poll(() => context.pages().at(-1)?.url()).toBe(LINKEDIN);
    await expect(panel).toBeHidden();
  });

  test(`${path} still copies the message, and says so, when the browser refuses the clipboard`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await context.route('https://www.linkedin.com/**', (route) => route.fulfill({ body: 'LinkedIn' }));
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error('refused'));
    });
    await page.goto(path);
    const own = `${start} ${path} refused`;
    await page.locator('#contact').getByRole('textbox').fill(own);
    await page.locator('#contact [data-send="linkedin"]').click();
    await expect(page.locator('[data-copied-panel]')).toBeVisible();
    expect(context.pages().length, 'LinkedIn waits').toBe(1);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(own);
  });

  test(`${path} has GitHub and the CV in the footer, and LinkedIn only once on the page`, async ({ page }) => {
    await page.goto(path);
    const footer = page.getByRole('contentinfo');
    await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', GITHUB);
    await expect(footer.locator('a[href^="/cv/"]')).toHaveCount(1);
    await expect(page.locator(`a[href="${LINKEDIN}"]`)).toHaveCount(1);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, heading, start } of pages) {
    test(`${path} shows the message and links that carry it`, async ({ page }) => {
      await page.goto(path);
      const contact = page.locator('#contact');
      await expect(contact.getByRole('heading', { level: 2, name: heading })).toBeVisible();
      await expect(contact.getByRole('textbox')).toHaveValue(start);
      await expect(contact.getByRole('textbox')).toHaveAttribute('readonly');
      await expect(contact.getByRole('button')).toHaveCount(0);
      await expect(contact.getByRole('link')).toHaveCount(3);
      for (const link of await contact.getByRole('link').all()) await expect(link).toBeVisible();
    });
  }
});
