import { type APIRequestContext, expect } from '@playwright/test';

// Each language's thousands separator: 7,871 in English, 7.871 in Portuguese.
const FORMATS: Record<string, RegExp> = { '/': /^\d{1,3}(,\d{3})*$/, '/pt/': /^\d{1,3}(\.\d{3})*$/ };

/**
 * The counters as the built page shows them before any script runs. A build with a GitHub token holds live
 * numbers, one without it the saved ones, so tests read them here instead of naming them.
 */
export async function builtCounters(request: APIRequestContext, path: string) {
  const response = await request.get(path);
  const html = await response.text();
  const count = (name: string) => {
    const [, text = ''] = html.match(new RegExp(`data-counter="${name}">([^<]*)<`)) ?? [];
    expect(text, `${name} on ${path}`).toMatch(FORMATS[path]);
    return text;
  };
  return { contributions: count('allTimeContributions'), activeDays: count('activeDaysLastYear') };
}
