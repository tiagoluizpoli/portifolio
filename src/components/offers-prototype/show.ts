import { turns } from '../../examples-morph';
// Runs the three offers as one show: on wide screens the open offer plays its examples and hands over to the next;
// stacked on phones, each plays its own while it is on screen.
import { examplesPlayer } from '../../examples-player';
import { crossingFrame } from '../project-showcase/crossing';
import '../project-showcase/scenes';
import './scenes-f';
import './scenes-f2';
import './turns';

const VISIBLE = 0.3;
const NEAR = '600px';
const HOVER_MS = 130;
// A change is over by then, and what comes next can be got ready without slowing it down.
const CALM = 1500;
// How long a chosen example may take to get its pictures and fonts, so a click still feels immediate.
const READY = 200;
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
const wide = matchMedia(show.dataset.look === 'f' ? 'all' : '(min-width: 1280px)');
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
      prepare(i, leaving, arriving, () =>
        (panels || !wide.matches ? frames[i] : stage)(leaving, arriving, () => enter(i, begin)),
      ),
  ),
);

// What ends each offer's wait for a chosen example: showing it, or another choice.
const waits: ((() => void) | undefined)[] = [];
/** Keeps the old example up until the chosen one can be drawn whole, or for as long as it may take. */
function prepare(offer: number, leaving: HTMLElement, arriving: HTMLElement, begin: () => void) {
  waits[offer]?.();
  // No longer the checked one, and on a phone it may have been off screen: it is still needed while it leaves.
  leaving.toggleAttribute('data-kept', true);
  // A crossing holds both itself, and uncovers the new one slowly enough.
  if (leaving === arriving || leaving.style.visibility || arriving.style.visibility) return begin();
  leaving.style.setProperty('visibility', 'inherit', 'important');
  arriving.style.setProperty('visibility', 'hidden', 'important');
  const drop = () => {
    waits[offer] = undefined;
    for (const scene of [leaving, arriving]) scene.style.removeProperty('visibility');
  };
  waits[offer] = drop;
  // Laid out by now, so its fonts are on their way. A picture that a layout leaves out never loads.
  const pictures = [...arriving.querySelectorAll('img')].filter((image) => image.getClientRects().length);
  const loaded = Promise.allSettled([document.fonts.ready, ...pictures.map((image) => image.decode())]);
  Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, READY))]).then(() => {
    if (waits[offer] !== drop) return;
    drop();
    begin();
  });
}

/** Begins a scene of an offer. The offer may only now be taking over: its own beginning is dropped when another of its
    examples is chosen while it waits to cross. */
function enter(offer: number, begin: () => void) {
  const same = live === offer;
  if (wide.matches && !same) players[live].pause();
  live = offer;
  begin();
  render(offer);
  settle(offer, same);
  update();
}

let ready = 0;
/** Layout F lays out only the examples marked `data-kept` and the checked ones, so the others load no pictures or fonts.
    The one now playing is kept, and later the next one too; what was on screen goes once the change is over. */
function render(offer: number) {
  players[offer].scene().toggleAttribute('data-kept', true);
  clearTimeout(ready);
  ready = window.setTimeout(() => {
    const playing = offers.flatMap((_, i) => ((wide.matches ? i === open : seen.has(i)) ? [i] : []));
    const kept = new Set(playing.map((i) => players[i].scene()));
    if (!held)
      for (const i of playing) {
        const next = examples[i].findIndex((example) => example.checked) + 1;
        const over = next === examples[i].length;
        kept.add(players[over && wide.matches ? (i + 1) % offers.length : i].scene(over ? 0 : next));
      }
    for (const scene of show.querySelectorAll<HTMLElement>('[data-scene]')) {
      scene.toggleAttribute('data-kept', kept.has(scene));
      if (kept.has(scene)) for (const image of scene.querySelectorAll('img')) image.decode().catch(() => {});
    }
  }, CALM);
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
  waits[i]?.();
  examples[i][0].checked = true;
  frames[i](players[i].scene(), players[i].scene(0), () => players[i].start(0));
}

function go(next: number, example = 0) {
  if (next === open || !wide.matches) return;
  const from = open;
  waits[from]?.();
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
  // Pointing at an example gets it ready for the click.
  offer.addEventListener('pointerover', ({ target }) => {
    const example = (target as Element).closest('label')?.querySelector('input');
    if (example && example !== choices[i])
      players[i].scene(examples[i].indexOf(example)).toggleAttribute('data-kept', true);
  });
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
// Everything is measured where it was: a turned tablet or phone starts the example over.
turns.addEventListener('change', () => players[open].start(players[open].index()));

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
    if (seen.size) render(wide.matches ? open : Math.min(...seen));
  },
  { threshold: VISIBLE },
);
for (const set of sets) observer.observe(set);
