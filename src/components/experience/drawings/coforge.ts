import { GLIDE, SPRING, type Telling } from './stage';

const LENGTH = 12600;
const FIRST_SWAP = 500;
const LAST_SWAP = 7500;
const PAN = 1500;
/** How long a request takes to where the next pair was, 15em on. It fits the loop a whole number of times. */
const REPEAT = 2100;

/** Requests run through the application without a pause while its pieces are swapped one at a time. */
export const coforge: Telling = {
  length: LENGTH,
  tell({ all, one, add, loop }) {
    // In a small box only some of them are there, and those share the same time.
    const swaps = all('[data-piece]')
      .filter((piece) => (piece as HTMLElement).offsetWidth)
      .sort((a, b) => Number(a.getAttribute('data-piece')) - Number(b.getAttribute('data-piece')));
    swaps.forEach((piece, i) => {
      const at = FIRST_SWAP + (i * (LAST_SWAP - FIRST_SWAP)) / (swaps.length - 1);
      add(one('[data-knob]', piece), [
        [at, { translate: '0 0', scale: '1', easing: GLIDE }],
        [at + 140, { translate: '0 0', scale: '.84', easing: SPRING }],
        [at + 480, { translate: '100% 0', scale: '1' }],
      ]);
      add(one('[data-lit]', piece), [
        [at + 180, { opacity: 0 }],
        [at + 320, { opacity: 1 }],
      ]);
      for (const old of all('[data-old]', piece))
        add(old, [
          [at + 300, { clipPath: 'inset(0 0 0 0%)', easing: GLIDE }],
          [at + 1000, { clipPath: 'inset(0 0 0 100%)' }],
        ]);
      for (const modern of all('[data-new]', piece))
        add(modern, [
          [at + 300, { clipPath: 'inset(0 100% 0 0)', easing: GLIDE }],
          [at + 1000, { clipPath: 'inset(0 0% 0 0)' }],
        ]);
      add(piece, [
        [at + 300, { scale: '1', easing: 'ease-in-out' }],
        [at + 620, { scale: '.965', easing: SPRING }],
        [at + 1100, { scale: '1' }],
      ]);
    });
    // The view moves on to the next part of the application, which looks as this one did at the start.
    const pan = one('[data-pan]');
    const [, next] = pan.children;
    add(pan, [
      [LENGTH - PAN, { translate: '0 0', easing: GLIDE }],
      [LENGTH, { translate: `${-(next as HTMLElement).offsetLeft}px 0` }],
    ]);
    for (const belt of all('[data-belt]')) loop(belt, [{ translate: '0' }, { translate: '15em' }], REPEAT);
  },
};
