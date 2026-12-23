// The GitHub counters: all-time contributions and days active in the last year, for the build and the
// function route. Any failure throws, so a caller keeps the numbers it has and never shows zero.
export interface Counters {
  allTimeContributions: number;
  activeDaysLastYear: number;
}

export const GITHUB_GRAPHQL = 'https://api.github.com/graphql';
const LOGIN = 'tiagoluizpoli';
const DEFAULT_TIMEOUT_MS = 5000;
export const CACHE_MS = 60 * 60 * 1000;
/** Tests send a fake GitHub address in this header; the function honours it only on a local server. */
export const FAKE_GITHUB_HEADER = 'x-counters-fake-github';

export interface GitHubSource {
  endpoint: string;
  token?: string;
  timeoutMs?: number;
}

/** The part of Cloudflare's Cache API the function uses, so tests can bring their own. */
export interface CounterCache {
  match(key: string): Promise<Response | undefined>;
  put(key: string, response: Response): Promise<void>;
}

async function ask(source: GitHubSource, query: string): Promise<any> {
  const { endpoint, token, timeoutMs = DEFAULT_TIMEOUT_MS } = source;
  if (!token) throw new Error('No GitHub token.');
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}.`);
  const { data, errors } = (await response.json()) as { data?: any; errors?: unknown[] };
  if (errors?.length || !data?.user) throw new Error('GitHub answered without the user.');
  return data.user;
}

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

export async function fetchCounters(source: GitHubSource): Promise<Counters> {
  // With no span, GitHub returns its default: the year ending today.
  const lastYear = await ask(
    source,
    `query($login: String!) { user(login: $login) { contributionsCollection {
      contributionYears contributionCalendar { weeks { contributionDays { contributionCount } } } } } }`,
  );
  const { contributionYears: years, contributionCalendar } = lastYear.contributionsCollection ?? {};
  const days = contributionCalendar?.weeks?.flatMap?.((week: any) => week?.contributionDays ?? []);
  if (!Array.isArray(years) || !years.length || !years.every(Number.isInteger) || !Array.isArray(days))
    throw new Error('GitHub answered without contribution years or a calendar.');
  const counts = days.map((day: any) => day?.contributionCount);
  if (!counts.every(isCount)) throw new Error('GitHub answered with a malformed calendar.');

  // A span may cover at most a year, so the all-time number is one span per year on the profile, summed.
  const spans = years.map(
    (year: number) =>
      `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") {
        contributionCalendar { totalContributions } }`,
  );
  const perYear = await ask(source, `query($login: String!) { user(login: $login) { ${spans.join(' ')} } }`);
  const totals = years.map((year: number) => perYear[`y${year}`]?.contributionCalendar?.totalContributions);
  if (!totals.every(isCount)) throw new Error('GitHub answered with a malformed yearly total.');

  return {
    allTimeContributions: totals.reduce((sum: number, total: number) => sum + total, 0),
    activeDaysLastYear: counts.filter((count: number) => count > 0).length,
  };
}

/** Asks GitHub at most once an hour per cache; a failure is never stored. */
export async function cachedCounters(
  options: GitHubSource & { cache: CounterCache; now: () => number },
): Promise<Counters> {
  const { cache, now, ...source } = options;
  // Cache keys must be web addresses; the endpoint is part of it, so a test's fake never meets the real answer.
  const key = `https://counters.cache/?endpoint=${encodeURIComponent(source.endpoint)}`;
  const stored = await cache.match(key);
  if (stored) {
    const { counters, fetchedAt } = (await stored.json()) as { counters: Counters; fetchedAt: number };
    if (now() - fetchedAt < CACHE_MS) return counters;
  }
  const counters = await fetchCounters(source);
  const maxAge = CACHE_MS / 1000;
  await cache.put(
    key,
    new Response(JSON.stringify({ counters, fetchedAt: now() }), { headers: { 'Cache-Control': `max-age=${maxAge}` } }),
  );
  return counters;
}
