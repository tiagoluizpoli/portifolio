import { randomUUID } from 'node:crypto';
import { type Server, createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { type Page, expect, test } from '@playwright/test';
import { type CounterCache, FAKE_GITHUB_HEADER, cachedCounters, fetchCounters } from '../src/counters';
import { builtCounters } from './built-counters';

// A fake GitHub GraphQL endpoint. Each path is a scenario, so parallel tests never share an answer.
// `/ok-*` answers like GitHub; `/error-*` with a 500; `/broken-*` with malformed data; `/slow-*` never answers.
const YEARS = { 2024: 1000, 2025: 2000, 2026: 345 };
// The default span's calendar: 3 active days among 5.
const DAYS = [3, 0, 1, 0, 7];

let server: Server;
let fake: string;
const hits = new Map<string, number>();

test.beforeAll(async () => {
  server = createServer(async (request, response) => {
    const path = request.url ?? '';
    hits.set(path, (hits.get(path) ?? 0) + 1);
    let body = '';
    for await (const chunk of request) body += chunk;
    if (path.startsWith('/slow-')) return;
    if (path.startsWith('/error-')) return response.writeHead(500).end('{"message":"down"}');
    const { query } = JSON.parse(body) as { query: string };
    const data = query.includes('contributionYears')
      ? {
          user: {
            contributionsCollection: {
              contributionYears: Object.keys(YEARS).map(Number).reverse(),
              contributionCalendar: {
                weeks: [{ contributionDays: DAYS.map((contributionCount) => ({ contributionCount })) }],
              },
            },
          },
        }
      : {
          user: Object.fromEntries(
            Object.entries(YEARS).map(([year, total]) => [
              `y${year}`,
              { contributionCalendar: { totalContributions: path.startsWith('/broken-') ? 'many' : total } },
            ]),
          ),
        };
    response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data }));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  fake = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

test.afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

type Counts = Awaited<ReturnType<typeof builtCounters>>;

const scenario = (kind: 'ok' | 'error' | 'broken' | 'slow') => `${fake}/${kind}-${randomUUID()}`;
const hitsOf = (endpoint: string) => hits.get(new URL(endpoint).pathname) ?? 0;

test.describe('the counter module', () => {
  // It runs in Node, so one browser project is enough.
  test.skip(() => test.info().project.name !== 'desktop');

  test('adds every year up to the all-time number, and counts only active days', async () => {
    expect(await fetchCounters({ endpoint: scenario('ok'), token: 'fake' })).toEqual({
      allTimeContributions: 3345,
      activeDaysLastYear: 3,
    });
  });

  for (const kind of ['error', 'broken', 'slow'] as const)
    test(`a ${kind} answer is a failure, never zero`, async () => {
      await expect(fetchCounters({ endpoint: scenario(kind), token: 'fake', timeoutMs: 300 })).rejects.toThrow();
    });

  test('a missing token is a failure, without asking GitHub', async () => {
    const endpoint = scenario('ok');
    await expect(fetchCounters({ endpoint })).rejects.toThrow();
    expect(hitsOf(endpoint)).toBe(0);
  });

  test('a token with a line break fails without the token in the message, and spaces around it are ignored', async () => {
    const token = 'fake-stand-in\nsecret-part';
    const error: unknown = await fetchCounters({ endpoint: scenario('ok'), token }).catch((caught) => caught);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).not.toContain('secret-part');
    expect(await fetchCounters({ endpoint: scenario('ok'), token: ' fake\n' })).toEqual({
      allTimeContributions: 3345,
      activeDaysLastYear: 3,
    });
  });

  test('keeps a good answer for an hour, and never keeps a failure', async () => {
    const store = new Map<string, Response>();
    const cache: CounterCache = {
      match: async (key) => store.get(key)?.clone(),
      put: async (key, response) => void store.set(key, response),
    };
    let clock = Date.parse('2026-12-23T12:00:00Z');
    const now = () => clock;
    const MINUTE = 60_000;

    const failing = scenario('error');
    await expect(cachedCounters({ endpoint: failing, token: 'fake', cache, now })).rejects.toThrow();
    await expect(cachedCounters({ endpoint: failing, token: 'fake', cache, now })).rejects.toThrow();
    expect(hitsOf(failing)).toBe(2);

    const endpoint = scenario('ok');
    const first = await cachedCounters({ endpoint, token: 'fake', cache, now });
    clock += 59 * MINUTE;
    expect(await cachedCounters({ endpoint, token: 'fake', cache, now })).toEqual(first);
    const asked = hitsOf(endpoint);
    clock += 2 * MINUTE;
    await cachedCounters({ endpoint, token: 'fake', cache, now });
    expect(hitsOf(endpoint)).toBeGreaterThan(asked);
  });
});

test.describe('the counters on the page', () => {
  // Sends the page's own call to the function on to a fake GitHub. Only a local build honours the header.
  const useFake = (page: Page, endpoint: string) =>
    page.route('**/api/counters', (route) =>
      route.continue({ headers: { ...route.request().headers(), [FAKE_GITHUB_HEADER]: endpoint } }),
    );
  const functionAnswer = (page: Page) => page.waitForResponse('**/api/counters');

  for (const { path, fresh, saved } of [
    {
      path: '/',
      fresh: ['3,345 GitHub contributions', 'Active on GitHub on 3 days in the last year'],
      saved: ({ contributions, activeDays }: Counts) => [
        `${contributions} GitHub contributions`,
        `Active on GitHub on ${activeDays} days in the last year`,
      ],
    },
    {
      path: '/pt/',
      fresh: ['3.345 contribuições no GitHub', '3 dias ativos no GitHub no último ano'],
      saved: ({ contributions, activeDays }: Counts) => [
        `${contributions} contribuições no GitHub`,
        `${activeDays} dias ativos no GitHub no último ano`,
      ],
    },
  ]) {
    test(`${path} updates from the function`, async ({ page }) => {
      await useFake(page, scenario('ok'));
      await page.goto(path);
      for (const text of fresh) await expect(page.getByText(text, { exact: true })).toBeVisible();
    });

    test(`${path} keeps the built numbers when GitHub fails`, async ({ page, request }) => {
      const counts = await builtCounters(request, path);
      await useFake(page, scenario('error'));
      const answer = functionAnswer(page);
      await page.goto(path);
      expect((await answer).ok()).toBe(false);
      for (const text of saved(counts)) await expect(page.getByText(text, { exact: true })).toBeVisible();
    });
  }

  test('without a token the function fails, and the page keeps the built numbers', async ({ page, request }) => {
    const { contributions } = await builtCounters(request, '/');
    const answer = functionAnswer(page);
    await page.goto('/');
    expect((await answer).ok()).toBe(false);
    await expect(page.getByText(`${contributions} GitHub contributions`, { exact: true })).toBeVisible();
  });
});

test('the function keeps a good answer, never a failure, and always says "noindex"', async ({ request }) => {
  const get = (endpoint: string) => request.get('/api/counters', { headers: { [FAKE_GITHUB_HEADER]: endpoint } });
  const endpoint = scenario('ok');
  const fresh = await get(endpoint);
  const asked = hitsOf(endpoint);
  const cached = await get(endpoint);
  expect(await fresh.json()).toEqual({ allTimeContributions: 3345, activeDaysLastYear: 3 });
  expect(await cached.json()).toEqual(await fresh.json());
  expect(hitsOf(endpoint)).toBe(asked);

  const failing = scenario('error');
  const failed = await get(failing);
  await get(failing);
  expect(failed.ok()).toBe(false);
  expect(hitsOf(failing)).toBe(2);
  expect(failed.headers()['cache-control']).toBe('no-store');

  // Only a SITE_ENV=production build may leave "noindex" out.
  const robots = process.env.SITE_ENV === 'production' ? undefined : 'noindex';
  for (const response of [fresh, cached, failed]) expect(response.headers()['x-robots-tag']).toBe(robots);
});
