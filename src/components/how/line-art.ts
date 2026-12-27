// Draws the two lines of "How I work" at any second of their own story, `LINE_LENGTH` long.
import { attribute, clamp, out, part, style } from './player';

export const LINE_LENGTH = 11.4;

/** Vibe coding: it runs from 0.3 to 1.7 and breaks at 2.2. */
export function rushLine(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>('[data-rush-line]')!;
  const [rush, crack, runner] = ['rush', 'crack', 'runner'].map(
    (name) => box.querySelector<HTMLElement>(`[data-${name}]`)!,
  );
  let drawn = -1;
  return (t: number) => {
    if (t === drawn) return;
    drawn = t;
    // Measured before anything is written, so the browser lays the page out only once a frame.
    const distance = box.clientWidth - runner.offsetWidth;
    const run = part(t, 0.3, 1.7);
    const broken = part(t, 2.2, 2.6, out);
    style(rush, 'transform', `scaleX(${run})`);
    style(runner, 'transform', `translate(${(run - 1) * distance}px, ${broken * 12}px) scale(${1 - broken * 0.25})`);
    style(runner, 'background-color', broken > 0 ? '' : 'var(--color-ink)');
    style(crack, 'opacity', `${broken}`);
  };
}

/** The way Tiago works. */
export function workLine(root: HTMLElement) {
  const svg = root.querySelector<SVGSVGElement>('[data-work-line]')!;
  const all = <T extends SVGElement>(selector: string) => [...svg.querySelectorAll<T>(selector)];
  const measured = (path: SVGPathElement) => ({ path, length: path.getTotalLength() });
  const lines = new Map(all<SVGPathElement>('[data-line]').map((path) => [path.dataset.line!, measured(path)]));
  const back = measured(svg.querySelector<SVGPathElement>('[data-back]')!);
  const [options, heads, rings] = ['option', 'head', 'ring'].map((name) => all(`[data-${name}]`));
  const [gate, bloom, end] = ['gate', 'bloom', 'end'].map((name) => all(`[data-${name}]`)[0]);

  // When each line is drawn; `back` only carries the mistake.
  const TIMES: Record<string, [from: number, to: number]> = {
    chosen: [1.9, 2.7],
    split0: [3.2, 4.2],
    split1: [3.3, 4.2],
    split2: [3.4, 4.3],
    bar0: [4.3, 5.7],
    bar1: [4.3, 6.0],
    bar2: [4.4, 5.6],
    check0: [5.8, 6.4],
    check1: [6.1, 6.7],
    check2: [5.7, 6.3],
    join0: [8.4, 9.4],
    join1: [8.4, 9.3],
    join2: [8.4, 9.4],
    last: [10.1, 10.7],
  };
  // The third part is found wrong, goes back, is done again and passes.
  const CAUGHT = 6.4;
  const RETURN = [6.7, 7.3];
  const REDO = [7.3, 7.9];
  const PASSES = [7.9, 8.3];
  const ROUTES = [0, 1, 2].map((i) => [
    ...(i === 1 ? ['chosen'] : []),
    `split${i}`,
    `bar${i}`,
    `check${i}`,
    `join${i}`,
    ...(i === 1 ? ['last'] : []),
  ]);

  return (t: number) => {
    options.forEach((path, i) => {
      style(path, 'stroke-dasharray', `${part(t, 0.1 + i * 0.07, 1 + i * 0.07, out)} 2`);
      // Bright while they are being weighed, faint once one is chosen.
      style(path, 'stroke', 'var(--color-ink)');
      style(path, 'stroke-opacity', `${0.18 + 0.5 * (1 - part(t, 1.6, 2.1))}`);
    });
    const redone = t >= CAUGHT;
    for (const [name, { path, length }] of lines) {
      const [from, to] = redone && name === 'bar2' ? REDO : redone && name === 'check2' ? PASSES : TIMES[name];
      const drawn = part(t, from, to);
      // The mistake stays red until it is on its way back.
      const wrong = (name === 'bar2' || name === 'check2') && t >= CAUGHT - 0.1 && t < RETURN[0];
      style(path, 'stroke-dasharray', wrong ? 'none' : `${drawn * length} ${length * 2}`);
      style(path, 'visibility', drawn > 0 || wrong ? 'visible' : 'hidden');
      style(path, 'stroke', wrong ? 'var(--color-bad)' : '');
    }
    heads.forEach((head, i) => {
      let place: { path: SVGPathElement; length: number } | undefined;
      let along = 0;
      for (const name of ROUTES[i]) {
        const [from, to] = redone && name === 'bar2' ? REDO : redone && name === 'check2' ? PASSES : TIMES[name];
        if (t < from) continue;
        place = lines.get(name)!;
        along = part(t, from, to);
      }
      // Until the work is split, it is in Tiago's hands.
      const mine = t < TIMES.split0[0];
      const isBack = i === 2 && t >= CAUGHT && t < REDO[0];
      if (isBack) {
        place = back;
        along = part(t, RETURN[0], RETURN[1]);
      }
      const merged = i !== 1 && t > TIMES[`join${i}`][1];
      const seen = place && !merged && t < TIMES.last[1];
      style(head, 'opacity', seen ? '1' : '0');
      for (const circle of head.children as HTMLCollectionOf<SVGElement>)
        style(circle, 'fill', isBack ? 'var(--color-bad)' : mine ? 'var(--color-skin)' : '');
      // Finding a point on a path is the slowest step here.
      if (!place || !seen) return;
      const { x, y } = place.path.getPointAtLength(along * place.length);
      attribute(head, 'transform', `translate(${x} ${y})`);
    });
    [1.5, 2.8, 9.6].forEach((at, i) => {
      const [circle, dot] = rings[i].children as HTMLCollectionOf<SVGElement>;
      const grown = part(t, at, at + 0.45, out);
      style(rings[i], 'opacity', `${clamp(grown * 3)}`);
      attribute(circle, 'r', `${68 - 42 * grown}`);
      attribute(dot, 'r', `${10 * part(t, at + 0.2, at + 0.5, out)}`);
    });
    // The gate lights up as each part gets there.
    const light = Math.max(...[6.4, 6.7, 8.3].map((at) => (t < at ? 0 : 1 - part(t, at, at + 0.6, out))));
    style(gate, 'stroke-width', `${4 + light * 6}`);
    style(gate, 'stroke', t >= CAUGHT && t < CAUGHT + 0.35 ? 'var(--color-bad)' : '');
    const live = part(t, 10.7, 11.3, out);
    attribute(end, 'r', `${22 * live}`);
    attribute(bloom, 'r', `${22 + 96 * live}`);
    style(bloom, 'opacity', live > 0 ? `${1 - live}` : '0');
  };
}
