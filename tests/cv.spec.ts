import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

// These tests change the CVs in Cloudflare's local R2 (.cloudflare/state), never the real bucket: every call has
// --local, and runs with an empty HOME and no CLOUDFLARE_* settings, so no credentials are in reach.
// They run in their own project before the others and leave small fake PDFs behind for the link crawl.
const scratch = mkdtempSync(join(tmpdir(), 'cv-test-'));
const cfEnv = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('CLOUDFLARE_')));

function r2(...args: string[]): void {
  execFileSync('node_modules/.bin/cf', ['r2', 'objects', ...args, '--local', '--bucket-name', 'portfolio'], {
    env: { ...cfEnv, HOME: scratch },
    stdio: 'ignore',
  });
}

function upload(lang: string, text: string): string {
  const body = `%PDF-1.4\n% fake CV for tests: ${text}\n`;
  const file = join(scratch, `cv-${lang}.pdf`);
  writeFileSync(file, body);
  r2('put', `cv/cv-${lang}.pdf`, '--file', file, '--content-type', 'application/pdf');
  return body;
}

const remove = (lang: string) => r2('delete', `cv/cv-${lang}.pdf`, '--force');
const noindex = process.env.SITE_ENV === 'production' ? undefined : 'noindex';

test.describe.configure({ mode: 'serial' });
test.afterAll(() => rmSync(scratch, { recursive: true, force: true }));

test('a missing file or an unknown language is a 404', async ({ request }) => {
  remove('en');
  remove('pt');
  for (const path of ['/cv/en', '/cv/pt', '/cv/de', '/cv/EN', '/cv/constructor', '/cv/en.pdf']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(response.headers()['x-robots-tag'], path).toBe(noindex);
  }
});

for (const { lang, fileName } of [
  { lang: 'en', fileName: 'Tiago-Poli-CV.pdf' },
  { lang: 'pt', fileName: 'Tiago-Poli-Curriculo.pdf' },
]) {
  test(`/cv/${lang} downloads its PDF as ${fileName}, and a replaced file shows on the next request`, async ({
    request,
  }) => {
    const first = upload(lang, `${lang} first`);
    const response = await request.get(`/cv/${lang}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('application/pdf');
    expect(response.headers()['content-disposition']).toBe(`attachment; filename="${fileName}"`);
    expect(response.headers()['cache-control']).toBe('no-cache');
    expect(response.headers()['x-robots-tag']).toBe(noindex);
    expect(await response.text()).toBe(first);

    const second = upload(lang, `${lang} replaced`);
    expect(await (await request.get(`/cv/${lang}`)).text()).toBe(second);
  });
}

for (const { path, lang, label, fileName } of [
  { path: '/', lang: 'en', label: 'Download CV', fileName: 'Tiago-Poli-CV.pdf' },
  { path: '/pt/', lang: 'pt', label: 'Baixar currículo', fileName: 'Tiago-Poli-Curriculo.pdf' },
]) {
  test(`${path} links the Hero and the footer to the ${lang} CV`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('#top').getByRole('link', { name: label })).toHaveAttribute('href', `/cv/${lang}`);
    await expect(page.getByRole('contentinfo').getByRole('link', { name: label })).toHaveAttribute(
      'href',
      `/cv/${lang}`,
    );
  });

  // A real click, not a plain request: Cloudflare can answer a browser's page navigation before the function runs.
  test(`clicking the CV link on ${path} downloads ${fileName}`, async ({ page }) => {
    await page.goto(path);
    const download = page.waitForEvent('download');
    await page.locator('#top').getByRole('link', { name: label }).click();
    expect((await download).suggestedFilename()).toBe(fileName);
  });
}
