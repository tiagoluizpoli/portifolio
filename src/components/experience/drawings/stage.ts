// What the drawings' tellings are written with.
import type { Frames } from '../../../examples-player';

export const SETTLE = 'cubic-bezier(.16,1,.3,1)';
export const GLIDE = 'cubic-bezier(.65,0,.35,1)';
export const FALL = 'cubic-bezier(.5,0,.9,.6)';
/** Goes a little past its place and comes back. */
export const SPRING = 'cubic-bezier(.34,1.45,.5,1)';

export interface Stage {
  all(selector: string, within?: Element): Element[];
  one(selector: string, within?: Element): Element;
  /**
   * Plays [time in ms, style] steps, once in every loop. The part holds the first style before them and the last one after
   * them, so the two must look the same for the loop to close. A part takes all its steps for a property in one call.
   */
  add(part: Element, steps: Frames): void;
  /** Repeats for as long as the drawing plays. */
  loop(part: Element, frames: Keyframe[], duration: number): void;
  /** From the centre of `to` to the centre of `from`, in CSS pixels before any scaling by the page. */
  gap(from: Element, to: Element): { x: number; y: number };
}

export interface Telling {
  /** One loop, in ms. It ends exactly as it begins. */
  length: number;
  tell(stage: Stage): void;
}

/** A value from its first moment to its last, with the easing towards the next one. */
type Point = [time: number, value: string, easing: string];

/**
 * One property's steps as only the stretches in which it changes. Each ends with a moment of its last value: the browser
 * can round its end to just before it, where a stepped easing isn't there yet.
 */
function changes(points: Point[]): Point[][] {
  const runs: Point[][] = [];
  let run: Point[] | undefined;
  for (const [i, to] of points.slice(1).entries()) {
    const from = points[i];
    if (from[1] === to[1]) run = undefined;
    else if (from[2] === 'step-end') {
      runs.push([to]);
      run = undefined;
    } else if (run) run.push(to);
    else {
      run = [from, to];
      runs.push(run);
    }
  }
  return runs.map((points) => {
    const [time, value] = points[points.length - 1];
    return [...points, [time + 1, value, 'linear']];
  });
}

// Movements are made this long before they begin, looked for twice as often, in ms.
const AHEAD = 240;

export interface Playing {
  pause(): void;
  resume(): void;
  /** Back to the resting frame. */
  stop(): void;
}

/**
 * Plays the telling in a loop. An animation that waits, or holds a value, still has the browser repaint its part on every
 * frame. So each change is an animation of its own, made just before it begins.
 */
export function stage(drawing: HTMLElement, { length, tell }: Telling): Playing {
  const firsts: (() => Animation)[] = [];
  const moves: { start: number; play(): Animation }[] = [];
  const loops: (() => Animation)[] = [];
  const all = (selector: string, within: Element = drawing) => [...within.querySelectorAll(selector)];
  tell({
    all,
    one: (selector, within) => all(selector, within)[0],
    add(part, steps) {
      const names = new Set(steps.flatMap(([, style]) => Object.keys(style)));
      names.delete('easing');
      for (const name of names) {
        const points = steps
          .filter(([, style]) => name in style)
          .map(([time, style]): Point => [time, String(style[name]), style.easing ?? 'linear']);
        // Where the first or last step leaves it out, it starts or ends as in the resting frame.
        const resting = () => getComputedStyle(part)[name as 'opacity'];
        if (!(name in steps[0][1])) points.unshift([0, resting(), 'linear']);
        if (!(name in steps[steps.length - 1][1])) points.push([length, resting(), 'linear']);
        firsts.push(() => part.animate({ [name]: [points[0][1], points[0][1]] }, { duration: 0, fill: 'forwards' }));
        for (const run of changes(points)) {
          const start = run[0][0];
          const duration = run[run.length - 1][0] - start;
          const frames = run.map(([time, value, easing]) => ({
            [name]: value,
            easing,
            offset: (time - start) / duration,
          }));
          moves.push({ start, play: () => part.animate(frames, { delay: start, duration, fill: 'forwards' }) });
        }
      }
    },
    loop(part, frames, duration) {
      loops.push(() => part.animate(frames, { duration, iterations: Number.POSITIVE_INFINITY }));
    },
    gap(from, to) {
      const [a, b] = [from.getBoundingClientRect(), to.getBoundingClientRect()];
      const zoom = drawing.getBoundingClientRect().width / drawing.offsetWidth || 1;
      return {
        x: (a.left + a.width / 2 - b.left - b.width / 2) / zoom,
        y: (a.top + a.height / 2 - b.top - b.height / 2) / zoom,
      };
    },
  });
  moves.sort((a, b) => a.start - b.start);

  // Everything is measured before the first animation changes it.
  const running = loops.map((play) => play());
  // Has no frames, it only keeps the time of the loop.
  const clock = drawing.animate(null, length);
  const now = () => Number(document.timeline.currentTime);
  let began = now();
  let made: Animation[] = [];
  let next = 0;
  let timer = 0;
  function make() {
    for (; next < moves.length && moves[next].start < now() - began + AHEAD; next++) {
      const animation = moves[next].play();
      animation.startTime = began;
      made.push(animation);
    }
  }
  function begin() {
    clock.startTime = began;
    // Over those of the loop before, which the browser then lets go.
    made = firsts.map((hold) => hold());
    next = 0;
    make();
  }
  clock.onfinish = () => {
    began += Math.floor((now() - began) / length) * length;
    begin();
  };
  const watch = () => {
    timer = window.setInterval(make, AHEAD / 2);
  };
  for (const animation of running) animation.startTime = began;
  begin();
  watch();

  let held = 0;
  const unfinished = () => [clock, ...running, ...made.filter(({ playState }) => playState !== 'finished')];
  return {
    pause() {
      clearInterval(timer);
      held = now() - began;
      for (const animation of unfinished()) animation.pause();
    },
    resume() {
      began = now() - held;
      for (const animation of unfinished()) animation.startTime = began;
      watch();
    },
    stop() {
      clearInterval(timer);
      for (const animation of drawing.getAnimations({ subtree: true })) animation.cancel();
      for (const animation of made) animation.cancel();
    },
  };
}

/** Comes in from `translate` and settles. */
export const arrive = (at: number, translate: string, time = 550, easing = SETTLE): Frames => [
  [at, { opacity: 0, translate, easing }],
  [at + time * 0.35, { opacity: 1 }],
  [at + time, { translate: '0 0' }],
];

/** Pops up from `scale` with a small overshoot. */
export const pop = (at: number, scale = '.4', time = 420): Frames => [
  [at, { opacity: 0, scale, easing: SPRING }],
  [at + time * 0.3, { opacity: 1 }],
  [at + time, { scale: '1' }],
];
