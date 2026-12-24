// Runs the three offers as one show: on wide screens the open offer plays its examples and hands over to the next;
// stacked on phones, each plays its own while it is on screen.
import { SWEEP, examplesPlayer, keyframes, sweep } from '../../examples-player';

const VISIBLE = 0.3;
const NEAR = '600px';
const HOVER_MS = 130;

const show = document.querySelector<HTMLElement>('[data-show]')!;
const offers = [...show.querySelectorAll<HTMLElement>('[data-offer]')];
const sets = offers.map((offer) => offer.querySelector<HTMLElement>('[data-set]')!);
const choices = offers.map((offer) => offer.querySelector<HTMLInputElement>('[name=offer]')!);
const examples = offers.map((offer) => [...offer.querySelectorAll<HTMLInputElement>('.picker input')]);
const buttons = [...show.querySelectorAll<HTMLButtonElement>('button')];
const wide = matchMedia('(min-width: 1120px)');
const panels = show.dataset.look === 'e';

let held = matchMedia('(prefers-reduced-motion: reduce)').matches;
let open = choices.findIndex((choice) => choice.checked);
let waiting = false;
let crossing: Animation[] = [];
const seen = new Set<number>();

const players = offers.map((offer, i) =>
  examplesPlayer(offer, () => {
    // Stacked, or while the pointer rests on an open panel, an offer starts over instead of leaving.
    if (!wide.matches || (panels && offer.matches(':hover'))) return players[i].start(0);
    // A keyboard user keeps what they chose until they leave.
    waiting = !!show.querySelector('input:focus-visible');
    if (!waiting) go((i + 1) % offers.length);
  }),
);

function update() {
  players.forEach((player, i) => {
    if (!held && seen.has(i) && (!wide.matches || i === open)) player.play();
    else player.pause();
  });
}

/** The stage's light crosses from one offer's picture to the next one's. */
function cross(from: HTMLElement, to: HTMLElement) {
  const arriving = [...to.querySelectorAll('[data-sweep]')].find(
    (el) => getComputedStyle(el).visibility === 'visible',
  )!;
  for (const animation of crossing) animation.cancel();
  crossing = [
    from.animate({ visibility: ['visible', 'visible'] }, SWEEP),
    to.animate({ zIndex: [1, 1] }, SWEEP),
    ...sweep(arriving).map(([element, steps]) => element.animate(keyframes(steps, SWEEP), SWEEP)),
  ];
}

function go(next: number, example = 0) {
  if (next === open || !wide.matches) return;
  const from = open;
  open = next;
  waiting = false;
  choices[next].checked = true;
  players[from].pause();
  // The panel is still in view as it opens, so its picture turns; the stage changes whole.
  players[next].start(example, panels);
  if (!panels && !held) cross(sets[from], sets[next]);
  update();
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
