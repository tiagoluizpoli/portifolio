// The light on the skills. When a job opens, pieces of its block's tone leave it and settle behind the skills it
// used; those of the job before go out first. Skills used in both stay lit.
const STILL = matchMedia('(prefers-reduced-motion: reduce)');
const LEAVE = 180;
const TRAVEL = 620;
// What a light lands on gives way under it.
const LAND = 0.72;
const GIVE = 280;
// The phrase is lit first, then the skills, the nearest first: this much later per pixel of the way.
const FIRST = 60;
const PER_PIXEL = 0.7;
const SPREAD = 240;
// On phones the timeline can be far above: a light comes from no further than this.
const FARTHEST = 280;

export interface Source {
  left: number;
  right: number;
  /** All in window coordinates. */
  bottom: number;
}

/** `point` is told the jobs of the skill pointed at or focused, and nothing once it is left. */
export function lights(root: HTMLElement, point: (used?: number[]) => void) {
  const zone = root.querySelector<HTMLElement>('[data-skills]')!;
  const phrases: string[] = JSON.parse(zone.dataset.phrases!);
  const phrase = zone.querySelector<HTMLElement>('[data-phrase]')!;
  const words = phrase.querySelector<HTMLElement>('[data-words]')!;
  const skills = [...zone.querySelectorAll<HTMLElement>('[data-skill]')].map((element) => ({
    element,
    used: element.dataset.skill!.split(' ').filter(Boolean).map(Number),
  }));
  const lightOf = (element: HTMLElement) => element.querySelector<HTMLElement>('[data-light]')!;

  for (const { element, used } of skills) {
    for (const event of ['pointerenter', 'focus']) element.addEventListener(event, () => point(used));
    for (const event of ['pointerleave', 'blur']) element.addEventListener(event, () => point());
  }

  /** Goes out where it is, even midway. */
  function leave(element: HTMLElement) {
    const light = lightOf(element);
    const { opacity, translate } = getComputedStyle(light);
    for (const animation of light.getAnimations()) animation.cancel();
    light.animate(
      [
        { opacity, translate, visibility: 'visible' },
        { opacity: 0, translate, visibility: 'visible' },
      ],
      LEAVE,
    );
  }

  /** Sends the light on its way and returns when it reaches the words, in ms. */
  function come(element: HTMLElement, { left, right, bottom }: Source, perPixel = PER_PIXEL) {
    const light = lightOf(element);
    for (const animation of light.getAnimations()) animation.cancel();
    const box = element.getBoundingClientRect();
    // Straight down where the block is above it, else from the block's nearest end.
    const x = Math.max(left, Math.min(box.left, right - box.width)) - box.left;
    const y = Math.max(-FARTHEST, bottom - box.bottom);
    const delay = FIRST + Math.min(SPREAD, Math.hypot(x, y) * perPixel);
    light.animate(
      [
        { translate: `${x}px ${y}px`, scale: 0.55, opacity: 0, easing: 'cubic-bezier(.45,0,.15,1)' },
        { opacity: 1, offset: 0.25 },
        { translate: '0 0', scale: 1, opacity: 1 },
      ],
      { duration: TRAVEL, delay, fill: 'backwards' },
    );
    element.animate(
      { translate: ['0 0', '0 3px', '0 0'], easing: ['ease-out', 'cubic-bezier(.3,1.6,.5,1)'] },
      { duration: GIVE, delay: delay + TRAVEL * LAND },
    );
    return delay + TRAVEL * 0.6;
  }

  /** Lights what `job` used, from its block. */
  return (job: number, source: Source) => {
    const { top, bottom } = zone.getBoundingClientRect();
    const moves = !STILL.matches && top < innerHeight && bottom > 0;
    for (const { element, used } of skills) {
      const is = used.includes(job);
      if (element.hasAttribute('data-lit') === is) continue;
      if (moves && !is) leave(element);
      // Before the light is on, so the words wait for it.
      if (is) element.style.setProperty('--reach', moves ? `${come(element, source)}ms` : '0s');
      element.toggleAttribute('data-lit', is);
    }
    words.textContent = phrases[job];
    phrase.dataset.lit = '';
    if (!moves) return;
    const delay = come(phrase, source, 0);
    words.animate({ opacity: [0, 1] }, { duration: LEAVE, delay, fill: 'backwards' });
  };
}
