// When each Experience row ran, by month, in the same order as `experience.jobs` (newest first).
// Both languages draw their bars from these. `end` is the last month worked; no `end` is the current role,
// which runs to the build date. The months come from the CV; Self-employed ended when Mobdec began.
export type Month = `${number}-${number}`;

export const careerSpans: [Span, Span, Span, Span, Span] = [
  { start: '2026-03' },
  { start: '2023-04', end: '2026-03' },
  { start: '2022-01', end: '2025-09' },
  { start: '2022-02', end: '2023-03' },
  { start: '2015-01', end: '2022-01' },
];

interface Span {
  start: Month;
  end?: Month;
}
