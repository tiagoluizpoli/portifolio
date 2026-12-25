// PROTOTYPE: plays a scene that can draw itself at any second. The markup is the finished state, so without
// JavaScript, or with reduced motion, nothing here runs.
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
export const out = (x: number) => 1 - (1 - x) ** 4;
/** How far `t` is from `a` to `b`, eased. */
export const part = (t: number, a: number, b: number, ease = inOut) => ease(clamp((t - a) / (b - a)));

const written = new WeakMap<Element, Map<string, string>>();
/** True the first time, and whenever `value` differs from the last one given for this element and `name`. */
function changed(element: Element, name: string, value: string) {
  const values = written.get(element) ?? new Map<string, string>();
  if (values.get(name) === value) return false;
  written.set(element, values.set(name, value));
  return true;
}
/** Sets a style only when it changes: most parts stand still at any moment, and rewriting them costs a repaint. */
export function style(element: HTMLElement | SVGElement, name: string, value: string) {
  if (changed(element, name, value)) element.style.setProperty(name, value);
}
/** The same for an attribute. */
export function attribute(element: Element, name: string, value: string) {
  if (changed(element, `@${name}`, value)) element.setAttribute(name, value);
}

const VISIBLE = 0.35;
/** The longest step between two frames, so a slow frame never skips part of the story. */
const MAX_STEP = 0.05;

/** `starts` are the seconds at which each stage begins; `rest` is how long the finished picture stays. */
export function playStages(
  root: HTMLElement,
  starts: number[],
  length: number,
  rest: number,
  draw: (t: number) => void,
) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = root.querySelector<HTMLButtonElement>('button[data-play]')!;
  const stages = [...root.querySelectorAll<HTMLElement>('[data-stage-text]')];
  let time = 0;
  let last = 0;
  let frame = 0;
  let held = false;
  let seen = false;
  let drawn = -1;
  const show = () => {
    // Nothing changes while the finished picture rests.
    const at = Math.min(time, length);
    if (at === drawn) return;
    drawn = at;
    const now = starts.filter((start) => time >= start).length - 1;
    stages.forEach((stage, i) => {
      const state = time >= length ? 'done' : i === now ? 'now' : i < now ? 'done' : 'next';
      if (stage.dataset.state !== state) stage.dataset.state = state;
    });
    draw(at);
  };
  const tick = (stamp: number) => {
    time += last ? Math.min(MAX_STEP, (stamp - last) / 1000) : 0;
    last = stamp;
    if (time > length + rest) time = 0;
    show();
    frame = requestAnimationFrame(tick);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (seen && !held) frame = requestAnimationFrame(tick);
  };
  button.hidden = false;
  button.onclick = () => {
    held = !held;
    root.toggleAttribute('data-held', held);
    button.setAttribute('aria-label', (held ? button.dataset.play : button.dataset.pause)!);
    update();
  };
  show();
  // Lets a check, or a curious visitor, jump to any second.
  root.addEventListener('seek', (event) => {
    time = (event as CustomEvent<number>).detail;
    held = true;
    update();
    show();
  });
  new IntersectionObserver(
    ([entry]) => {
      seen = entry.isIntersecting;
      update();
    },
    { threshold: VISIBLE },
  ).observe(root.querySelector('[data-scene-box]')!);
}
