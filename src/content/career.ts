// When each Experience row ran, by month, in the same order as `experience.jobs` (newest first).
// Both languages draw their bars from these. `end` is the last month worked; no `end` is the current role,
// which runs to the build date. Rows whose copy gives only years use the prototype's spans.
export type Month = `${number}-${number}`;

export const careerSpans: [Span, Span, Span, Span, Span] = [
  { start: '2026-03' },
  { start: '2023-04', end: '2026-03' },
  { start: '2022-01', end: '2025-09' },
  { start: '2022-02', end: '2023-02' },
  { start: '2015-01', end: '2021-12' },
];

interface Span {
  start: Month;
  end?: Month;
}
