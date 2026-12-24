// Runs the three offers as one show: on wide screens the open offer plays its examples and hands over to the next;
// stacked on phones, each plays its own while it is on screen.
import { examplesPlayer } from '../../examples-player';
import { crossingFrame } from '../project-showcase/crossing';
import '../project-showcase/scenes';
import './scenes-f';
import './scenes-f2';

const VISIBLE = 0.3;
const NEAR = '600px';
const HOVER_MS = 130;
const SETTLE = 950;

const show = document.querySelector<HTMLElement>('[data-show]')!;
const offers = [...show.querySelectorAll<HTMLElement>('[data-offer]')];
const sets = offers.map((offer) => offer.querySelector<HTMLElement>('[data-set]')!);
const choices = offers.map((offer) => offer.querySelector<HTMLInputElement>('[name=offer]')!);
const examples = offers.map((offer) => [...offer.querySelectorAll<HTMLInputElement>('.picker input')]);
const buttons = [...show.querySelectorAll<HTMLButtonElement>('button')];
const texts = offers.map((offer) => offer.querySelector<HTMLElement>('.text')!);
const sides = texts.map((text) => getComputedStyle(text).translate);
const settling: Animation[] = [];
const wide = matchMedia('(min-width: 1120px)');
const panels = show.dataset.look === 'e';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let held = calm;
let open = choices.findIndex((choice) => choice.checked);
// The offer that is playing: behind `open` while a crossing is still on its way.
let live = open;
let waiting = false;
const seen = new Set<number>();

// The stage is one frame for every offer; a panel, or an offer stacked on a phone, is its own.
const still = () => calm && held;
const stage = crossingFrame(still);
const frames = offers.map(() => crossingFrame(still));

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
    (leaving, arriving, begin) =>
      (panels || !wide.matches ? frames[i] : stage)(leaving, arriving, () => enter(i, begin)),
  ),
);

/** Begins a scene of an offer. The offer may only now be taking over: its own beginning is dropped when another of its
    examples is chosen while it waits to cross. */
function enter(offer: number, begin: () => void) {
  const same = live === offer;
  if (wide.matches && !same) players[live].pause();
  live = offer;
  begin();
  settle(offer, same);
  update();
}

/** Where the window changes sides, the words under it go and come back there: moving along, they would cross the phone. */
function settle(offer: number, seen: boolean) {
  const text = texts[offer];
  // Another choice can come while they are still on their way: they go on from how they look then.
  const { opacity, translate } = getComputedStyle(text);
  const moving = settling[offer]?.playState === 'running';
  settling[offer]?.cancel();
  const to = getComputedStyle(text).translate;
  const [from, shown] = moving ? [translate, opacity] : [sides[offer], 1];
  sides[offer] = to;
  if (!seen || held || (from === to && !moving)) return;
  settling[offer] = text.animate(
    [
      { opacity: shown, translate: from },
      { opacity: 0, translate: from, offset: 0.3, easing: 'step-end' },
      { opacity: 0, translate: to, offset: 0.6 },
      { opacity: 1, translate: to },
    ],
    SETTLE,
  );
}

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
  const turn = panels ? frames[next] : stage;
  turn(players[panels ? next : from].scene(), players[next].scene(example), () =>
    enter(next, () => players[next].start(example)),
  );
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
