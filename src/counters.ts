// The GitHub counters: all-time contributions and days active in the last year, for the build and the
// function route. Any failure throws, so a caller keeps the numbers it has and never shows zero. Every error
// thrown carries one of the fixed messages below, never the token, so callers may log it.
export interface Counters {
  allTimeContributions: number;
  activeDaysLastYear: number;
}

export const GITHUB_GRAPHQL = 'https://api.github.com/graphql';
const LOGIN = 'tiagoluizpoli';
const DEFAULT_TIMEOUT_MS = 5000;
const CACHE_SECONDS = 60 * 60;
const MS_PER_SECOND = 1000;
export const CACHE_MS = CACHE_SECONDS * MS_PER_SECOND;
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

type Data = Record<string, unknown>;
const isData = (value: unknown): value is Data => typeof value === 'object' && value !== null;
const fieldsOf = (value: unknown): Data => (isData(value) ? value : {});
const isYear = (value: unknown): value is number => Number.isInteger(value);
const isCount = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 0;

async function ask(source: GitHubSource, query: string): Promise<Data> {
  const { endpoint, timeoutMs = DEFAULT_TIMEOUT_MS } = source;
  const token = source.token?.trim();
  if (!token) throw new Error('No GitHub token.');
  const body = JSON.stringify({ query, variables: { login: LOGIN } });
  const request = {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio' },
    body,
    signal: AbortSignal.timeout(timeoutMs),
  };
  // fetch's own message can quote the token (a line break in it makes a bad header), so it never leaves here.
  const response = await fetch(endpoint, request).catch(() => {
    throw new Error('Could not reach GitHub.');
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}.`);
  const answer: unknown = await response.json().catch(() => {
    throw new Error('GitHub answered without JSON.');
  });
  const { data, errors } = fieldsOf(answer);
  const { user } = fieldsOf(data);
  if ((Array.isArray(errors) && errors.length > 0) || !isData(user))
    throw new Error('GitHub answered without the user.');
  return user;
}

// A week's days; anything but a list stays in, so the count check below rejects it.
const daysOf = (week: unknown): unknown[] => {
  const { contributionDays = [] } = fieldsOf(week);
  return Array.isArray(contributionDays) ? contributionDays : [contributionDays];
};

export async function fetchCounters(source: GitHubSource): Promise<Counters> {
  // With no span, GitHub returns its default: the year ending today.
  const lastYear = await ask(
    source,
    `query($login: String!) { user(login: $login) { contributionsCollection {
      contributionYears contributionCalendar { weeks { contributionDays { contributionCount } } } } } }`,
  );
  const { contributionYears: years, contributionCalendar } = fieldsOf(lastYear.contributionsCollection);
  const { weeks } = fieldsOf(contributionCalendar);
  if (!Array.isArray(years) || !years.length || !years.every(isYear) || !Array.isArray(weeks))
    throw new Error('GitHub answered without contribution years or a calendar.');
  const counts = weeks.flatMap(daysOf).map((day) => fieldsOf(day).contributionCount);
  if (!counts.every(isCount)) throw new Error('GitHub answered with a malformed calendar.');

  // A span may cover at most a year, so the all-time number is one span per year on the profile, summed.
  const spans = years.map(
    (year) =>
      `y${year}: contributionsCollection(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z") {
        contributionCalendar { totalContributions } }`,
  );
  const perYearQuery = `query($login: String!) { user(login: $login) { ${spans.join(' ')} } }`;
  const perYear = await ask(source, perYearQuery);
  const totals = years.map((year) => {
    const { contributionCalendar: calendar } = fieldsOf(perYear[`y${year}`]);
    return fieldsOf(calendar).totalContributions;
  });
  if (!totals.every(isCount)) throw new Error('GitHub answered with a malformed yearly total.');

  return {
    allTimeContributions: totals.reduce((sum, total) => sum + total, 0),
    activeDaysLastYear: counts.filter((count) => count > 0).length,
  };
}

/** Asks GitHub at most once an hour per cache; a failure is never stored. */
export async function cachedCounters(
  options: GitHubSource & { cache: CounterCache; now: () => number },
): Promise<Counters> {
  const { cache, now, ...source } = options;
  const { endpoint } = source;
  // Cache keys must be web addresses; the endpoint is part of it, so a test's fake never meets the real answer.
  const key = `https://counters.cache/?endpoint=${encodeURIComponent(endpoint)}`;
  const stored = await cache.match(key);
  if (stored) {
    const { counters, fetchedAt } = (await stored.json()) as { counters: Counters; fetchedAt: number };
    if (now() - fetchedAt < CACHE_MS) return counters;
  }
  const counters = await fetchCounters(source);
  const entry = JSON.stringify({ counters, fetchedAt: now() });
  const response = new Response(entry, { headers: { 'Cache-Control': `max-age=${CACHE_SECONDS}` } });
  await cache.put(key, response);
  return counters;
}
