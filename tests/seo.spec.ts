import { expect, test } from '@playwright/test';

// The suite runs against whichever build was made: SITE_ENV=production checks the live addresses.
const production = process.env.SITE_ENV === 'production';
const site = production ? 'https://tiagopoli.dev' : 'https://develop.tiagopoli.dev';

const pages = [
  {
    path: '/',
    lang: 'en',
    title: 'Tiago Poli · Senior Software Engineer',
    description:
      'Senior software engineer working across backend, frontend and infrastructure. See my work and get in touch.',
    ogLocale: 'en_US',
    jobTitle: 'Senior Software Engineer',
  },
  {
    path: '/pt/',
    lang: 'pt-BR',
    title: 'Tiago Poli · Engenheiro de Software Sênior',
    description:
      'Engenheiro de software sênior em backend, frontend e infraestrutura. Veja meus trabalhos e fale comigo.',
    ogLocale: 'pt_BR',
    jobTitle: 'Engenheiro de Software Sênior',
  },
];

for (const p of pages) {
  test(`${p.path} has its own title, description, canonical, alternates and link preview`, async ({
    page,
    request,
  }) => {
    await page.goto(p.path);
    const attr = (selector: string, name = 'content') => page.locator(selector).getAttribute(name);

    await expect(page).toHaveTitle(p.title);
    expect(await attr('meta[name="description"]')).toBe(p.description);
    expect(await attr('link[rel="canonical"]', 'href')).toBe(`${site}${p.path}`);
    const alternates = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((links) => links.map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')]));
    expect(alternates).toEqual([
      ['en', `${site}/`],
      ['pt-BR', `${site}/pt/`],
      ['x-default', `${site}/`],
    ]);

    expect(await attr('meta[property="og:title"]')).toBe(p.title);
    expect(await attr('meta[property="og:description"]')).toBe(p.description);
    expect(await attr('meta[property="og:url"]')).toBe(`${site}${p.path}`);
    expect(await attr('meta[property="og:locale"]')).toBe(p.ogLocale);
    expect(await attr('meta[name="twitter:card"]')).toBe('summary_large_image');
    const image = (await attr('meta[property="og:image"]')) ?? '';
    expect(image.startsWith(`${site}/`)).toBe(true);
    expect(await attr('meta[property="og:image:width"]')).toBe('1200');
    expect(await attr('meta[property="og:image:height"]')).toBe('630');
    expect(await attr('meta[property="og:image:alt"]')).toBeTruthy();
    // The image itself is served by this build.
    const served = await request.get(new URL(image).pathname);
    expect(served.status()).toBe(200);
    expect(served.headers()['content-type']).toMatch(/^image\//);
  });

  test(`${p.path} carries Person data`, async ({ page }) => {
    await page.goto(p.path);
    const json = await page.locator('script[type="application/ld+json"]').textContent();
    // "<" never appears raw, so the data can't close its own script tag.
    expect(json).not.toContain('<');
    expect(JSON.parse(json ?? '')).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Tiago Poli',
      jobTitle: p.jobTitle,
      url: `${site}${p.path}`,
      sameAs: ['https://www.linkedin.com/in/tiago-seuaciuc', 'https://github.com/tiagoluizpoli'],
    });
  });
}

test('the favicon is served', async ({ page, request }) => {
  await page.goto('/');
  const icons = await page.locator('link[rel~="icon"]').evaluateAll((l) => l.map((e) => e.getAttribute('href')));
  expect(icons.length).toBeGreaterThan(0);
  for (const href of [...icons, '/favicon.ico']) {
    const response = await request.get(href ?? '');
    expect(response.status(), href ?? '').toBe(200);
    expect(response.headers()['content-type']).toMatch(/^image\//);
  }
});

test('the sitemap lists both languages and robots.txt points to it', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toEqual([`${site}/`, `${site}/pt/`]);
  expect(sitemap).toContain(`hreflang="pt-BR" href="${site}/pt/"`);

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${site}/sitemap.xml`);
  expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);
});

const missing = [
  { path: '/no-such-page', lang: 'en', text: "This page doesn't exist.", home: 'Go to the home page', href: '/' },
  { path: '/a/b/c/deep', lang: 'en', text: "This page doesn't exist.", home: 'Go to the home page', href: '/' },
  { path: '/pt/nada-aqui', lang: 'pt-BR', text: 'Essa página não existe.', home: 'Ir para o início', href: '/pt/' },
  { path: '/pt/a/b/fundo', lang: 'pt-BR', text: 'Essa página não existe.', home: 'Ir para o início', href: '/pt/' },
];

for (const m of missing) {
  test(`${m.path} answers 404 in its language with a link home`, async ({ page }) => {
    const response = await page.goto(m.path);
    expect(response?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', m.lang);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(m.text);
    await page.getByRole('link', { name: m.home }).click();
    await expect(page).toHaveURL(m.href);
  });
}
