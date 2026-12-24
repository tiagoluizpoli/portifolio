// What moves on each project's two screens. The examples player looks these up by the desk's `data-scene`.
import { type Add, SCENES, SMOOTH, fillBoard } from '../../examples-player';

/** Moves something to `there` and back again. */
function visit(add: Add, element: Element, there: Keyframe, [out, arrive, leave, back]: number[]) {
  const here = Object.fromEntries(Object.keys(there).map((key) => [key, '0']));
  add(element, [
    [out, { ...here, easing: SMOOTH }],
    [arrive, there],
    [leave, { ...there, easing: SMOOTH }],
    [back, here],
  ]);
}

// The schedule is cleared and filled again, then the volunteer opens it on the phone.
SCENES.church = {
  length: 10_000,
  frames(find, add) {
    const FILL = 1700;
    const FILLED = 4300;
    for (const [element, steps] of fillBoard(find('[data-board]'), FILL, FILLED)) add(element, steps);
    add(find('[data-empty] img'), [
      [0, { opacity: 0 }],
      [700, { opacity: 1 }],
    ]);
    const taps = [5200, 5750, 8400, 8950];
    visit(add, find('[data-first]'), { translate: '-28%' }, taps);
    add(find('[data-second]'), [
      [taps[0], { translate: '100%', easing: SMOOTH }],
      [taps[1], { translate: '0' }],
      [taps[2], { translate: '0', easing: SMOOTH }],
      [taps[3], { translate: '100%' }],
    ]);
  },
};

// The recording sets the length; the phone is scrolled while it plays.
SCENES.csti = {
  length: 12_000,
  frames(find, add) {
    visit(add, find('[data-scroll]'), { translate: '0 -41%' }, [3500, 5600, 8200, 10_300]);
  },
};

// The page is scrolled down to the price list and back.
SCENES.graziago = {
  length: 9500,
  frames(find, add) {
    visit(add, find('[data-scroll]'), { translate: '0 -40%' }, [2000, 4400, 6400, 8600]);
  },
};
