// What the examples' scenes are played with.
import { type Add, FLIGHT } from '../../examples-player';

/** Dots that come up one after the other for as long as something is awaited. */
export function dots(add: Add, element: HTMLElement, from: number, to: number) {
  add(element, [
    [from, { opacity: 0 }],
    [from + 150, { opacity: 1 }],
    [to - 120, { opacity: 1 }],
    [to, { opacity: 0 }],
  ]);
  [...element.children].forEach((dot, i) => {
    const steps: Parameters<Add>[1] = [];
    for (let at = from + i * 130; at < to; at += 700)
      steps.push([at, { translate: '0 0' }], [at + 170, { translate: '0 -45%' }], [at + 340, { translate: '0 0' }]);
    add(dot, steps);
  });
}

/** A sheet is only as tall as its first lines until what it waits for comes. */
export function grow(add: Add, sheet: HTMLElement, from: string, at: number) {
  add(sheet, [
    [at, { height: from, easing: FLIGHT }],
    [at + 650, { height: '100%' }],
  ]);
}

/** A person's pointer comes and presses a button that is only there until then. */
export function press(add: Add, button: HTMLElement, pointer: HTMLElement, from: number, click: number) {
  add(button, [
    [from, { opacity: 0, scale: 1 }],
    [from + 250, { opacity: 1, scale: 1 }],
    [click - 120, { opacity: 1, scale: 1 }],
    [click, { opacity: 1, scale: 0.97 }],
    [click + 140, { opacity: 1, scale: 1 }],
    [click + 350, { opacity: 0, scale: 1 }],
  ]);
  add(pointer, [
    [from + 200, { opacity: 0, translate: '90px 46px' }],
    [from + 400, { opacity: 1, translate: '90px 46px', easing: FLIGHT }],
    [click - 120, { opacity: 1, translate: '0 0', scale: 1 }],
    [click, { opacity: 1, translate: '0 0', scale: 0.88 }],
    [click + 140, { opacity: 1, translate: '0 0', scale: 1 }],
    [click + 500, { opacity: 0, translate: '14px 10px' }],
  ]);
}

export const RISE = 'cubic-bezier(.16,1,.3,1)';

export const POP = 'cubic-bezier(.2,1.25,.4,1)';

const TRAVEL = 520;

export const PRESS = 140;

/** A finger, or a pointer by its tip, goes to each target and presses it at its time. */
export function point(add: Add, hand: HTMLElement, stops: [target: HTMLElement, at: number][], tip = false) {
  const home = hand.getBoundingClientRect();
  const spots = stops.map(([target, at]) => {
    const box = target.getBoundingClientRect();
    const x = box.left + box.width / 2 - home.left - (tip ? 0 : home.width / 2);
    const y = box.top + box.height / 2 - home.top - (tip ? 0 : home.height / 2);
    return { at, translate: `${x}px ${y}px`, near: `${x + 40}px ${y + 60}px` };
  });
  const [{ at: first, near }] = spots;
  const steps: Parameters<Add>[1] = [
    [first - PRESS - TRAVEL, { opacity: 0, translate: near, scale: 1, easing: FLIGHT }],
  ];
  spots.forEach(({ at, translate }, i) => {
    const next = spots[i + 1];
    steps.push(
      [at - PRESS, { opacity: 1, translate, scale: 1 }],
      [at, { opacity: 1, translate, scale: 0.8 }],
      [at + PRESS, { opacity: 1, translate, scale: 1 }],
      next
        ? [next.at - PRESS - TRAVEL, { opacity: 1, translate, scale: 1, easing: FLIGHT }]
        : [at + 500, { opacity: 0, translate, scale: 1 }],
    );
  });
  add(hand, steps);
}

/** Something that looks like another until `at`, and like itself from then on. */
export function become(add: Add, element: HTMLElement, like: HTMLElement, at: number) {
  const look = (of: HTMLElement) => {
    const { backgroundColor, color } = getComputedStyle(of);
    return { backgroundColor, color };
  };
  add(element, [
    [at, look(like)],
    [at + 200, look(element)],
  ]);
}

/** An empty box lifts off `source`, at its size, and grows into its own place. */
export function land(add: Add, box: HTMLElement, source: DOMRect, at: number, took: number) {
  const to = box.getBoundingClientRect();
  const { borderRadius } = getComputedStyle(box);
  const there = { translate: `${source.left - to.left}px ${source.top - to.top}px` };
  const size = ({ width, height }: DOMRect) => ({ width: `${width}px`, height: `${height}px` });
  add(box, [
    [at, { opacity: 0, ...there, ...size(source), borderRadius }],
    [at + 120, { opacity: 1, ...there, ...size(source), borderRadius, easing: FLIGHT }],
    [at + took, { opacity: 1, translate: '0px 0px', ...size(to), borderRadius }],
  ]);
}

/** What was sent from one screen comes up on another. It never flies there: what is on a screen stays on it. */
export function arrive(add: Add, element: HTMLElement, at: number) {
  add(element, [
    [at, { opacity: 0, translate: '0 1.2em', scale: 0.96, easing: RISE }],
    [at + 700, { opacity: 1, translate: '0 0', scale: 1 }],
  ]);
}

/** A phone shakes for a moment. */
export function buzz(add: Add, phone: HTMLElement, at: number) {
  const shakes = [3, -3, 3, -3, 2, -2].map((x, i): [number, Keyframe] => [at + i * 55, { translate: `${x}px 0` }]);
  add(phone, [[at - 1, { translate: '0 0' }], ...shakes, [at + 330, { translate: '0 0' }]]);
}

/** A button that is there from `from` until it is pressed. */
export function button(add: Add, element: HTMLElement, from: number, press: number) {
  add(element, [
    [from, { opacity: 0, scale: 1 }],
    [from + 350, { opacity: 1, scale: 1 }],
    [press - PRESS, { opacity: 1, scale: 1 }],
    [press, { opacity: 1, scale: 0.97 }],
    [press + PRESS, { opacity: 1, scale: 1 }],
    [press + 400, { opacity: 0, scale: 1 }],
  ]);
}

export const every = (find: (selector: string) => HTMLElement, selector: string) => [
  ...find('.ex, .ai-scene').querySelectorAll<HTMLElement>(selector),
];

/** Fades something in, or out, at a time. */
export function show(add: Add, element: Element, at: number, took = 250) {
  add(element, [
    [at, { opacity: 0 }],
    [at + took, { opacity: 1 }],
  ]);
}

/** One of several texts in the same place: there from `from` until `to`. */
export function during(add: Add, element: Element, from: number, to?: number) {
  const steps: Parameters<Add>[1] = [
    [from, { opacity: 0, translate: '0 35%', easing: RISE }],
    [from + 260, { opacity: 1, translate: '0 0' }],
  ];
  if (to) steps.push([to - 1, { opacity: 1, translate: '0 0' }], [to, { opacity: 0, translate: '0 0' }]);
  add(element, steps);
}

export const THRICE = 3;

/** A line of text is typed, letter by letter. */
export function type(add: Add, text: HTMLElement, from: number, took: number) {
  add(text, [
    [from, { clipPath: 'inset(-10% 100% -10% 0)', easing: `steps(${text.textContent!.length})` }],
    [from + took, { clipPath: 'inset(-10% 0% -10% 0)' }],
  ]);
}

/** Something that was there gives way to what it became. */
export function swap(add: Add, old: Element, fresh: Element, at: number, since = 700) {
  add(old, [
    [since, { opacity: 0 }],
    [since + 350, { opacity: 1 }],
    [at, { opacity: 1 }],
    [at + 200, { opacity: 0 }],
  ]);
  show(add, fresh, at);
}

/** Words lift off from `source` and land in their own place, as they will look there. */
export function carry(add: Add, words: HTMLElement, source: HTMLElement, at: number, took = 900) {
  const from = source.getBoundingClientRect();
  const to = words.getBoundingClientRect();
  const size = (element: HTMLElement) => Number.parseFloat(getComputedStyle(element).fontSize);
  const translate = `${from.left - to.left}px ${from.top - to.top}px`;
  const scale = size(source) / size(words);
  const { color } = getComputedStyle(words);
  const start = getComputedStyle(source).color;
  add(words, [
    [at, { opacity: 0, translate, scale, color: start }],
    [at + 150, { opacity: 1, translate, scale, color: start, easing: FLIGHT }],
    [at + took, { opacity: 1, translate: '0 0', scale: 1, color }],
  ]);
}
