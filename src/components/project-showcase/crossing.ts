// The left-to-right crossing between whole pictures (`data-sweep`), for the examples player's `turn`.
import { SWEEP, type Turn, keyframes, sweep } from '../../examples-player';

// A crossing interrupted by another choice finishes this much faster.
const HURRY = 5;

/** The whole picture a scene is in; scenes in the same one turn into each other instead of crossing. */
const pictureOf = (scene: HTMLElement) => scene.closest<HTMLElement>('[data-sweep]');

// Inline and not animated: Chromium can keep an element hidden after an animation of its visibility is cancelled.
const hold = (element: HTMLElement, visibility: 'visible' | 'hidden') =>
  element.style.setProperty('visibility', visibility, 'important');
const release = (element?: HTMLElement) => element?.style.removeProperty('visibility');

/** One frame that pictures cross in: a light passes over it and leaves the new picture behind it.
    When `still` says so, as under reduced motion, it changes at once. */
export function crossingFrame(still: () => boolean): Turn {
  let crossing: Animation[] = [];
  let from: HTMLElement;
  let shown: HTMLElement;
  let next: { arriving: HTMLElement; begin: () => void } | undefined;
  let veiled: HTMLElement | undefined;

  const turn: Turn = (leaving, arriving, begin) => {
    if (crossing.length) {
      // Chosen in the middle of a crossing: that one hurries to its end, then the new one crosses like any other.
      // One click can ask twice, as an offer and as an example: the first also starts the offer.
      if (next?.arriving === arriving) return;
      release(veiled);
      veiled = undefined;
      next = arriving === shown ? undefined : { arriving, begin };
      if (!next) return;
      const waiting = pictureOf(arriving)!;
      if (waiting !== pictureOf(from) && waiting !== pictureOf(shown)) {
        veiled = waiting;
        hold(veiled, 'hidden');
      }
      for (const animation of crossing) animation.updatePlaybackRate(HURRY);
      return;
    }
    begin();
    const before = pictureOf(leaving);
    const picture = pictureOf(arriving);
    if (!picture || !before || picture === before || still()) return;
    from = leaving;
    shown = arriving;
    const timing = { duration: SWEEP, fill: 'both' } as const;
    // The other scenes of either picture stay out, whatever is chosen meanwhile.
    const scenes = [before, picture].flatMap((whole) => [...whole.querySelectorAll<HTMLElement>('[data-scene]')]);
    const seen = [before, leaving, picture, arriving];
    const set = [...scenes, ...seen];
    for (const scene of scenes) hold(scene, 'hidden');
    for (const element of seen) hold(element, 'visible');
    crossing = [
      arriving.closest('[data-set]')!.animate({ zIndex: [1, 1] }, timing),
      ...sweep(picture).map(([element, steps]) => element.animate(keyframes(steps, SWEEP), timing)),
    ];
    const last = crossing[crossing.length - 1];
    last.onfinish = () => {
      const after = next;
      for (const animation of crossing) animation.cancel();
      for (const element of set) release(element);
      release(veiled);
      crossing = [];
      next = undefined;
      veiled = undefined;
      if (after) turn(shown, after.arriving, after.begin);
    };
  };
  return turn;
}
