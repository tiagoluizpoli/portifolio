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

const pages = [
  { path: '/', first: 'email', heading: 'Tell me what you need.', order: [emailHref, whatsappHref] },
  { path: '/pt/', first: 'WhatsApp', heading: 'Me conte o que você precisa.', order: [whatsappHref, emailHref] },
];

for (const { path, first, heading, order } of pages) {
  test(`${path} contact offers ${first} first, then the other app and LinkedIn`, async ({ page }) => {
    await page.goto(path);
    const contact = page.locator('#contact');
    await expect(contact.getByRole('heading', { level: 2 })).toHaveText(heading);

    const hrefs = await contact
      .locator('a[href^="mailto:"], a[href^="https://wa.me/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(hrefs.length, 'two contact links').toBe(2);
    expect(hrefs[0] === order[0], 'first link is the expected app, with the built setting').toBe(true);
    expect(hrefs[1] === order[1], 'second link is the expected app, with the built setting').toBe(true);

    await expect(contact.locator(`a[href="${LINKEDIN}"]`)).toHaveCount(1);
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      LINKEDIN,
    );
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { path, heading } of pages) {
    test(`${path} shows the contact text and links`, async ({ page }) => {
      await page.goto(path);
      const contact = page.locator('#contact');
      await expect(contact.getByRole('heading', { level: 2, name: heading })).toBeVisible();
      await expect(contact.locator('p').first()).toHaveText(/\S/);
      await expect(contact.getByRole('link')).toHaveCount(4);
      for (const link of await contact.getByRole('link').all()) await expect(link).toBeVisible();
    });
  }
});
