// Runs the three offers as one show: on wide screens the open offer plays its examples and hands over to the next;
// stacked on phones, each plays its own while it is on screen.
import { SWEEP, type Turn, examplesPlayer, keyframes, sweep } from '../../examples-player';
import './scenes-f';

const VISIBLE = 0.3;
const NEAR = '600px';
const HOVER_MS = 130;
// A crossing interrupted by another choice finishes this much faster.
const HURRY = 5;

/** The whole picture a scene is in; scenes in the same one turn into each other instead of crossing. */
const pictureOf = (scene: HTMLElement) => scene.closest<HTMLElement>('[data-sweep]');

const show = document.querySelector<HTMLElement>('[data-show]')!;
const offers = [...show.querySelectorAll<HTMLElement>('[data-offer]')];
const sets = offers.map((offer) => offer.querySelector<HTMLElement>('[data-set]')!);
const choices = offers.map((offer) => offer.querySelector<HTMLInputElement>('[name=offer]')!);
const examples = offers.map((offer) => [...offer.querySelectorAll<HTMLInputElement>('.picker input')]);
const buttons = [...show.querySelectorAll<HTMLButtonElement>('button')];
const wide = matchMedia('(min-width: 1120px)');
const panels = show.dataset.look === 'e';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let held = calm;
let open = choices.findIndex((choice) => choice.checked);
let waiting = false;
const seen = new Set<number>();

/** One frame that pictures cross in: a light passes over it and leaves the new picture behind it. */
function frame() {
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
    if (!picture || !before || picture === before || (calm && held)) return;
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

// The stage is one frame for every offer; a panel, or an offer stacked on a phone, is its own.
const stage = frame();
const frames = offers.map(frame);

const players = offers.map((offer, i) =>
  examplesPlayer(
    offer,
    () => {
      // Stacked, or while the pointer rests on an open panel, an offer starts over instead of leaving.
      if (!wide.matches || (panels && offer.matches(':hover'))) return restart(i);
      // A keyboard user keeps what they chose until they leave.
      waiting = !!show.querySelector('input:focus-visible');
      if (!waiting) go((i + 1) % offers.length);
    },
    (...change) => (panels || !wide.matches ? frames[i] : stage)(...change),
  ),
);

function update() {
  players.forEach((player, i) => {
    if (!held && seen.has(i) && (!wide.matches || i === open)) player.play();
    else player.pause();
  });
}

/** Stacked, an offer's last example crosses back to its first. */
function restart(i: number) {
  examples[i][0].checked = true;
  frames[i](players[i].scene(), players[i].scene(0), () => players[i].start(0));
}

function go(next: number, example = 0) {
  if (next === open || !wide.matches) return;
  const from = open;
  open = next;
  waiting = false;
  choices[next].checked = true;
  examples[next][example].checked = true;
  const begin = () => {
    players[from].pause();
    players[next].start(example);
    update();
  };
  const turn = panels ? frames[next] : stage;
  turn(players[panels ? next : from].scene(), players[next].scene(example), begin);
}

offers.forEach((offer, i) => {
  choices[i].addEventListener('change', () => {
    // The browser has already moved the choice; `open` still holds the one before.
    go(i);
  });
  // An example of an offer that isn't open opens it, picked by mouse, touch or keyboard.
  const reach = ({ target }: Event) => {
    const example = examples[i].indexOf(target as HTMLInputElement);
    if (example >= 0) go(i, example);
  };
  offer.addEventListener('click', reach);
  offer.addEventListener('focusin', reach);

  if (panels && matchMedia('(hover: hover)').matches) {
    let timer = 0;
    // Real movement only: a panel sliding under a resting pointer must not open.
    offer.addEventListener('pointermove', ({ movementX, movementY }) => {
      if (i === open || timer || !(movementX || movementY)) return;
      timer = window.setTimeout(() => {
        timer = 0;
        go(i);
      }, HOVER_MS);
    });
    offer.addEventListener('pointerleave', () => {
      clearTimeout(timer);
      timer = 0;
    });
  }
});

show.addEventListener('focusout', ({ relatedTarget }) => {
  if (!waiting || show.contains(relatedTarget as Node | null)) return;
  go((open + 1) % offers.length);
});

const label = () => {
  show.toggleAttribute('data-held', held);
  for (const button of buttons) button.setAttribute('aria-label', (held ? button.dataset.play : button.dataset.pause)!);
};
for (const button of buttons) {
  button.hidden = false;
  button.onclick = () => {
    held = !held;
    label();
    update();
  };
}
label();
wide.addEventListener('change', update);

new IntersectionObserver(
  ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!held) players[open].load();
  },
  { rootMargin: NEAR },
).observe(show);
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const i = sets.indexOf(target as HTMLElement);
      if (isIntersecting) seen.add(i);
      else seen.delete(i);
    }
    update();
  },
  { threshold: VISIBLE },
);
for (const set of sets) observer.observe(set);
