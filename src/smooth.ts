// The whole page scrolls smoothly under a mouse wheel, and a section can follow that scroll exactly. Touch,
// keyboard, scrollbar and links keep the browser's own scrolling. Nothing is ever moved that the visitor didn't scroll.

/** Where a section may hold the page still and turn its scroll into another movement; elsewhere it scrolls natively. */
// Narrow windows wrap the texts into more lines, so they need more height.
export const PINS = matchMedia(
  '(width >= 821px) and ((height >= 760px) or ((width >= 1200px) and (height >= 560px))) and (prefers-reduced-motion: no-preference)',
);

// Softer is slower: a wheel's push has played out after about 5 / PULL seconds.
const PULL = 10;
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const followers = new Set<(y: number) => void>();
let y = scrollY;
let target = y;
let speed = 0;
let last = 0;
let running = false;

const tell = () => {
  for (const follow of followers) follow(y);
};

function frame(time: number) {
  if (!running) return;
  // A spring that never overshoots, stepped by the time that really passed.
  // A busy browser can date the first frame before the wheel that asked for it, which would push the page back.
  const seconds = Math.min(Math.max(0, time - last) / 1000, 0.05);
  last = time;
  const gap = y - target;
  const push = (speed + PULL * gap) * seconds;
  const decay = Math.exp(-PULL * seconds);
  y = target + (gap + push) * decay;
  speed = (speed - PULL * push) * decay;
  if (Math.abs(target - y) < 0.3 && Math.abs(speed) < 8) {
    y = target;
    running = false;
  }
  scrollTo({ top: y, behavior: 'instant' });
  tell();
  if (running) requestAnimationFrame(frame);
}

/** Whether something under the pointer, such as a long list, takes this scroll itself. */
function inner(event: WheelEvent) {
  for (const element of event.composedPath()) {
    if (!(element instanceof HTMLElement) || element === document.body || element === root) continue;
    if (element.scrollHeight <= element.clientHeight + 1) continue;
    if (!/auto|scroll/.test(getComputedStyle(element).overflowY)) continue;
    const end = element.scrollHeight - element.clientHeight - 1;
    if (event.deltaY > 0 ? element.scrollTop < end : element.scrollTop > 0) return true;
  }
  return false;
}

addEventListener(
  'wheel',
  (event) => {
    // Zooming, sideways scrolling, a page that is locked and lists of their own are left alone.
    if (calm.matches || event.defaultPrevented || event.ctrlKey || event.shiftKey) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || inner(event)) return;
    if (/hidden|clip/.test(getComputedStyle(root).overflowY + getComputedStyle(document.body).overflowY)) return;
    event.preventDefault();
    if (!running) {
      y = target = scrollY;
      speed = 0;
    }
    const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight : 1;
    target = Math.min(root.scrollHeight - innerHeight, Math.max(0, target + event.deltaY * unit));
    if (running || target === y) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  },
  { passive: false },
);

/** Hands the page back to the browser. */
export const release = () => {
  running = false;
};
addEventListener('keydown', release);
addEventListener('touchstart', release, { passive: true });
addEventListener('pointerdown', ({ clientX }) => clientX >= root.clientWidth && release());
addEventListener('click', ({ target: hit }) => (hit as Element).closest?.('a, button') && release(), true);
addEventListener(
  'scroll',
  () => {
    if (running) return;
    y = scrollY;
    tell();
  },
  { passive: true },
);

/**
 * Turns the scroll through `track` into a place from 0 (the first project) to `count - 1`, in step with the page.
 * `track` holds a window-high sticky child, and is as much taller than the window as the way through is long.
 */
export function pin(track: HTMLElement, count: number, draw: (at: number) => void) {
  let top = 0;
  let length = 1;
  let drawn = -1;
  const follow = (now: number) => {
    if (!PINS.matches) return;
    const at = Math.min(1, Math.max(0, (now - top) / length)) * (count - 1);
    if (at === drawn) return;
    drawn = at;
    draw(at);
  };
  const measure = () => {
    const box = track.getBoundingClientRect();
    const was = { top, length };
    top = box.top + scrollY;
    length = Math.max(1, box.height - innerHeight);
    // A window that changes size keeps the visitor at the same project.
    const through = (scrollY - was.top) / was.length;
    if (PINS.matches && drawn >= 0 && was.length !== length && through > 0 && through < 1) {
      release();
      scrollTo({ top: top + through * length, behavior: 'instant' });
    }
    drawn = -1;
    follow(scrollY);
  };
  followers.add(follow);
  // Also when something above changes height.
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  PINS.addEventListener('change', measure);
  measure();
  const go = (index: number) => {
    release();
    scrollTo({ top: Math.ceil(top) + (index / (count - 1)) * length, behavior: 'smooth' });
  };
  return {
    go,
    /** Tabbing to something in a project that is out of sight brings that project in. */
    reveal(projects: HTMLElement[]) {
      projects.forEach((project, index) =>
        project.addEventListener('focusin', ({ target: focused }) => {
          if (PINS.matches && (focused as Element).matches(':focus-visible') && Math.round(drawn) !== index) go(index);
        }),
      );
    },
  };
}
