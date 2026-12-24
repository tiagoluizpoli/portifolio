// The left-to-right crossing between whole pictures (`data-sweep`), for the examples player's `turn`.
import { SWEEP, type Turn, keyframes, sweep } from '../../examples-player';

// A crossing interrupted by another choice finishes this much faster.
const HURRY = 5;

/** The whole picture a scene is in; scenes in the same one turn into each other instead of crossing. */
const pictureOf = (scene: HTMLElement) => scene.closest<HTMLElement>('[data-sweep]');

/** One frame that pictures cross in: a light passes over it and leaves the new picture behind it.
    When `still` says so, as under reduced motion, it changes at once. */
export function crossingFrame(still: () => boolean): Turn {
  let crossing: Animation[] = [];
  let from: HTMLElement;
  let shown: HTMLElement;
  let next: { arriving: HTMLElement; begin: () => void } | undefined;
  let veil: Animation | undefined;

  const turn: Turn = (leaving, arriving, begin) => {
    if (crossing.length) {
      // Chosen in the middle of a crossing: that one hurries to its end, then the new one crosses like any other.
      // One click can ask twice, as an offer and as an example: the first also starts the offer.
      if (next?.arriving === arriving) return;
      veil?.cancel();
      veil = undefined;
      next = arriving === shown ? undefined : { arriving, begin };
      if (!next) return;
      const waiting = pictureOf(arriving)!;
      if (waiting !== pictureOf(from) && waiting !== pictureOf(shown))
        veil = waiting.animate({ visibility: ['hidden', 'hidden'] }, { duration: 1, fill: 'both' });
      for (const animation of crossing) animation.updatePlaybackRate(HURRY);
      return;
    }
    begin();
    const before = pictureOf(leaving);
    const picture = pictureOf(arriving);
    if (!picture || !before || picture === before || still()) return;
    from = leaving;
    shown = arriving;
    const hold = { duration: SWEEP, fill: 'both' } as const;
    const visible = { visibility: ['visible', 'visible'] };
    // The other scenes of either picture stay out, whatever is chosen meanwhile.
    const others = [before, picture].flatMap((whole) => [...whole.querySelectorAll<HTMLElement>('[data-scene]')]);
    crossing = [
      ...[before, leaving, picture, arriving].map((element) => element.animate(visible, hold)),
      ...others
        .filter((scene) => scene !== leaving && scene !== arriving)
        .map((scene) => scene.animate({ visibility: ['hidden', 'hidden'] }, hold)),
      arriving.closest('[data-set]')!.animate({ zIndex: [1, 1] }, hold),
      ...sweep(picture).map(([element, steps]) => element.animate(keyframes(steps, SWEEP), hold)),
    ];
    const last = crossing[crossing.length - 1];
    last.onfinish = () => {
      const after = next;
      for (const animation of crossing) animation.cancel();
      veil?.cancel();
      crossing = [];
      next = undefined;
      veil = undefined;
      if (after) turn(shown, after.arriving, after.begin);
    };
  };
  return turn;
}
