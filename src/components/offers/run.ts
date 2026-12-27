// Runs the three offers as one show: the open offer plays its examples and hands over to the next.
import { turns } from '../../examples-morph';
import { examplesPlayer } from '../../examples-player';
import { crossingFrame } from '../project-showcase/crossing';
import './turns';

const VISIBLE = 0.3;
const NEAR = '600px';
// A change is over by then, and what comes next can be got ready without slowing it down.
const CALM = 1500;
// How long a chosen example may take to get its pictures and fonts, so a click still feels immediate.
const READY = 200;
const SETTLE = 950;

const show = document.querySelector<HTMLElement>('[data-show]')!;
const offers = [...show.querySelectorAll<HTMLElement>('.offer')];
const choices = offers.map((offer) => offer.querySelector<HTMLInputElement>('[name=offer]')!);
const examples = offers.map((offer) => [...offer.querySelectorAll<HTMLInputElement>('.picker input')]);
const buttons = [...show.querySelectorAll<HTMLButtonElement>('button')];
const texts = offers.map((offer) => offer.querySelector<HTMLElement>('.text')!);
const sides = texts.map((text) => getComputedStyle(text).translate);
const settling: Animation[] = [];

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let held = calm;
let open = choices.findIndex((choice) => choice.checked);
// The offer that is playing: behind `open` while a crossing is still on its way.
let live = open;
let waiting = false;
let seen = false;
let away = true;

const cross = crossingFrame(() => calm && held);

const players = offers.map((offer, i) =>
  examplesPlayer(
    offer,
    () => {
      // A keyboard user keeps what they chose until they leave.
      waiting = !!show.querySelector('input:focus-visible');
      if (!waiting) go((i + 1) % offers.length);
    },
    (leaving, arriving, begin) => prepare(i, leaving, arriving, () => cross(leaving, arriving, () => enter(i, begin))),
  ),
);

// What ends each offer's wait for a chosen example: showing it, or another choice.
const waits: ((() => void) | undefined)[] = [];
/** Keeps the old example up until the chosen one can be drawn whole, or for as long as it may take. */
function prepare(offer: number, leaving: HTMLElement, arriving: HTMLElement, begin: () => void) {
  waits[offer]?.();
  // No longer the checked one: it is still needed while it leaves.
  leaving.toggleAttribute('data-kept', true);
  // A crossing holds both itself, and uncovers the new one slowly enough.
  if (leaving === arriving || leaving.style.visibility || arriving.style.visibility) return begin();
  leaving.style.setProperty('visibility', 'inherit', 'important');
  arriving.style.setProperty('visibility', 'hidden', 'important');
  // The choice has already moved the words to where the new one has them.
  texts[offer].style.translate = sides[offer];
  const drop = () => {
    waits[offer] = undefined;
    texts[offer].style.translate = '';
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
  if (!same) players[live].pause();
  live = offer;
  begin();
  render(offer);
  settle(offer, same);
  update();
}

/** Where the names are a row to swipe, brings the one that plays to its middle. */
function follow(example: HTMLElement) {
  const name = example.closest('label')!;
  const row = name.closest<HTMLElement>('.picker')!;
  if (row.scrollWidth <= row.clientWidth) return;
  const [chip, all] = [name.getBoundingClientRect(), row.getBoundingClientRect()];
  row.scrollBy({ left: chip.left + chip.width / 2 - all.left - all.width / 2, behavior: calm ? 'instant' : 'smooth' });
}

let ready = 0;
/** Only the examples marked `data-kept` and the checked ones are laid out, so the others load no pictures or fonts.
    The one now playing is kept, and later the next one too; what was on screen goes once the change is over. */
function render(offer: number) {
  players[offer].scene().toggleAttribute('data-kept', true);
  follow(examples[offer][players[offer].index()]);
  clearTimeout(ready);
  ready = window.setTimeout(() => {
    const kept = new Set([players[open].scene()]);
    if (!held) {
      const next = players[open].index() + 1;
      const over = next === examples[open].length;
      kept.add(over ? players[(open + 1) % offers.length].scene(0) : players[open].scene(next));
    }
    for (const scene of show.querySelectorAll<HTMLElement>('[data-scene]')) {
      scene.toggleAttribute('data-kept', kept.has(scene));
      if (kept.has(scene)) for (const image of scene.querySelectorAll('img')) image.decode().catch(() => {});
    }
  }, CALM);
}

/** Where the window changes sides, the words under it go and come back there: moving along, they would cross the phone. */
function settle(offer: number, stays: boolean) {
  const text = texts[offer];
  // Another choice can come while they are still on their way: they go on from how they look then.
  const { opacity, translate } = getComputedStyle(text);
  const moving = settling[offer]?.playState === 'running';
  settling[offer]?.cancel();
  const to = getComputedStyle(text).translate;
  const [from, shown] = moving ? [translate, opacity] : [sides[offer], 1];
  sides[offer] = to;
  if (!stays || held || (from === to && !moving)) return;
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
    if (!held && seen && i === open) player.play();
    else player.pause();
    if (away) player.rest();
  });
}

function go(next: number, example = 0) {
  if (next === open) return;
  const from = open;
  waits[from]?.();
  open = next;
  waiting = false;
  choices[next].checked = true;
  examples[next][example].checked = true;
  cross(players[from].scene(), players[next].scene(example), () => enter(next, () => players[next].start(example)));
}

offers.forEach((offer, i) => {
  // The browser has already moved the choice; `open` still holds the one before.
  choices[i].addEventListener('change', () => go(i));
  // An example of an offer that isn't open opens it, picked by mouse, touch or keyboard.
  const reach = ({ target }: Event) => {
    const example = examples[i].indexOf(target as HTMLInputElement);
    if (example >= 0) go(i, example);
  };
  offer.addEventListener('click', reach);
  offer.addEventListener('focusin', reach);
  // Pointing at an example gets it ready for the click.
  offer.addEventListener('pointerover', ({ target }) => {
    const example = (target as Element).closest('.picker label')?.querySelector('input');
    if (example) players[i].scene(examples[i].indexOf(example)).toggleAttribute('data-kept', true);
  });
});

// A swipe across the display goes to the next example or the one before, on into the offers beside it.
const SWIPE = 40;
let touched: { x: number; y: number } | undefined;
show.addEventListener(
  'touchstart',
  ({ target, touches }) => {
    const [{ clientX: x, clientY: y }] = touches;
    touched = touches.length === 1 && (target as Element).closest('.stack') ? { x, y } : undefined;
  },
  { passive: true },
);
show.addEventListener('touchend', ({ changedTouches }) => {
  if (!touched) return;
  const [{ clientX, clientY }] = changedTouches;
  const across = clientX - touched.x;
  const down = clientY - touched.y;
  touched = undefined;
  if (Math.abs(across) < SWIPE || Math.abs(across) < Math.abs(down) * 1.5) return;
  const step = across < 0 ? 1 : -1;
  const next = examples[open][examples[open].findIndex(({ checked }) => checked) + step];
  if (next) return next.click();
  const beside = (open + step + offers.length) % offers.length;
  go(beside, step > 0 ? 0 : examples[beside].length - 1);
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
// Everything is measured where it was: a turned tablet or phone starts the example over.
turns.addEventListener('change', () => players[open].start(players[open].index()));
// The words' places come from the window's size.
addEventListener('resize', () => {
  for (const [i, text] of texts.entries()) if (!waits[i]) sides[i] = getComputedStyle(text).translate;
});

new IntersectionObserver(
  ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!held) players[open].load();
    update();
  },
  { rootMargin: NEAR },
).observe(show);
// Comes before the next one, so they are awake when it plays them. Behind the page's fixed header is away too.
new IntersectionObserver(
  ([entry]) => {
    away = !entry.isIntersecting;
    if (!away) for (const player of players) player.wake();
    update();
  },
  { rootMargin: '-64px 0px -8px' },
).observe(show);
// The observer tells it a frame late: after a jump, the examples would show finished for that frame.
addEventListener(
  'scroll',
  () => {
    if (!away) return;
    const { top, bottom } = show.getBoundingClientRect();
    if (top < innerHeight && bottom > 0) for (const player of players) player.wake();
  },
  { passive: true },
);
new IntersectionObserver(
  ([entry]) => {
    seen = entry.isIntersecting;
    update();
    if (seen) render(open);
  },
  { threshold: VISIBLE },
).observe(show);
