// Movements the endless loops share.
import type { Frames } from '../../../examples-player';
import type { Stage } from './stage';

/** Back to the first style at once. For parts that something else has hidden by `at`. */
export function again(steps: Frames, at: number): Frames {
  const last: Keyframe = Object.assign({}, ...steps.map(([, style]) => style));
  return [...steps, [at, last], [at + 1, steps[0][1]]];
}

interface Trip {
  at: number;
  time: number;
  to: string;
  /** 1 walks the way the person was drawn, -1 the other way. */
  face: 1 | -1;
}

const STRIDE = 230;
const LEG = 21;
const SWING = 24;
const TURN = 150;

/** Walks somebody from place to place. Each trip begins where the one before it ended, turning round if it has to. */
export function walk({ all, one, add }: Stage, person: Element, start: string, trips: Trip[]) {
  const path: Frames = [];
  const legs: Frames[] = [[], []];
  const swing: Frames = [];
  const bob: Frames = [];
  let from = start;
  let { face } = trips[0];
  for (const { at, time, to, face: next } of trips) {
    path.push(
      [at - TURN, { translate: from, scale: `${face} 1`, easing: 'ease-in-out' }],
      [at, { translate: from, scale: `${next} 1`, easing: 'cubic-bezier(.35,.15,.6,.95)' }],
      [at + time, { translate: to, scale: `${next} 1` }],
    );
    const strides = Math.round(time / STRIDE);
    const stride = time / strides;
    const still = { rotate: '0deg', easing: 'ease-in-out' };
    for (const part of [...legs, swing]) part.push([at, still]);
    bob.push([at, { translate: '0 0', easing: 'ease-in-out' }]);
    for (let i = 0; i < strides; i++) {
      const middle = at + (i + 0.5) * stride;
      const side = i % 2 ? -1 : 1;
      legs.forEach((leg, n) =>
        leg.push([middle, { rotate: `${(n ? -1 : 1) * side * LEG}deg`, easing: 'ease-in-out' }]),
      );
      swing.push([middle, { rotate: `${side * SWING}deg`, easing: 'ease-in-out' }]);
      bob.push(
        [middle, { translate: '0 1px', easing: 'ease-in-out' }],
        [at + (i + 1) * stride, { translate: '0 0', easing: 'ease-in-out' }],
      );
    }
    for (const part of [...legs, swing]) part.push([at + time, still]);
    from = to;
    face = next;
  }
  add(person, path);
  all('[data-leg]', person).forEach((leg, i) => add(leg, legs[i]));
  add(one('[data-swing]', person), swing);
  add(one('[data-body]', person), bob);
}
