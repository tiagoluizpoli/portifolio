// Runs the AI offer's four examples in one place. Each scene's markup is its finished state; the frames here only say
// how it gets there. Between two scenes the boxes marked `data-part` turn into each other: plain boxes (`data-ghost`)
// take their look, move to the next scene's and hand over to it.

export interface Player {
  /** Gets it ready to start, once the visitor is near. */
  load(): void;
  play(): Promise<void> | void;
  pause(): void;
}

export type Frames = [time: number, style: Keyframe][];

/** Keyframes from [time in ms, style] steps; the first and last hold to the ends. */
export function keyframes(steps: Frames, length: number): Keyframe[] {
  const all: Frames = [[0, steps[0][1]], ...steps, [length, steps[steps.length - 1][1]]];
  return all.map(([at, style]) => ({ ...style, offset: at / length }));
}

export type Add = (element: Element, steps: Frames) => void;

/** The empty Church schedule slides off the full one, behind a light. */
export function fillBoard(root: Element, from: number, to: number): [Element, Frames][] {
  const $ = (selector: string) => root.querySelector(selector)!;
  const easing = 'cubic-bezier(.65,0,.35,1)';
  return [
    [
      $('[data-empty]'),
      [
        [from, { translate: '0', easing }],
        [to, { translate: '100%' }],
      ],
    ],
    [
      $('[data-counter]'),
      [
        [from, { translate: '0', easing }],
        [to, { translate: '-100%' }],
      ],
    ],
    [
      $('[data-light]'),
      [
        [from, { opacity: 0 }],
        [from + 400, { opacity: 1 }],
        [to, { opacity: 1 }],
      ],
    ],
  ];
}

export const SWEEP = 1300;

/** A light crosses the picture and leaves this one (`data-sweep`) behind it. Only transforms, so nothing is laid out. */
export function sweep(picture: Element): [Element, Frames][] {
  const easing = 'cubic-bezier(.7,0,.25,1)';
  return [
    [
      picture,
      [
        [0, { translate: '-100%', zIndex: 1, easing }],
        [SWEEP, { translate: '0', zIndex: 1 }],
      ],
    ],
    [
      picture.querySelector('[data-wipe]')!,
      [
        [0, { translate: '100%', easing }],
        [SWEEP, { translate: '0' }],
      ],
    ],
    [
      picture.querySelector('[data-seam]')!,
      [
        [0, { opacity: 1 }],
        [SWEEP * 0.75, { opacity: 1 }],
        [SWEEP, { opacity: 0 }],
      ],
    ],
  ];
}

/** Moves something to `there` and back again. */
function visit(add: Add, element: Element, there: Keyframe, [out, arrive, leave, back]: number[]) {
  const here = Object.fromEntries(Object.keys(there).map((key) => [key, '0']));
  add(element, [
    [out, { ...here, easing: SMOOTH }],
    [arrive, there],
    [leave, { ...there, easing: SMOOTH }],
    [back, here],
  ]);
}

interface Scene {
  length: number;
  frames(find: (selector: string) => HTMLElement, add: Add): void;
}

// The boxes have settled by MORPH; the old scene's text is gone by LEAVE.
const MORPH = 950;
const LEAVE = 320;
const MORPH_STEP = 40;
const MORPH_EASE = 'cubic-bezier(.6,0,.12,1)';
const FADE_IN = 350;
export const SMOOTH = 'cubic-bezier(.45,.05,.55,.95)';
export const FLIGHT = 'cubic-bezier(.5,0,.15,1)';
const BLUE = '#2a5d82';
const INK = '#1a1917';

/** A light passes down over the element's parent. */
export function beam(add: Add, element: Element, from: number, to: number) {
  add(element, [
    [from - 1, { translate: '0 -100%', opacity: 0 }],
    [from, { translate: '0 -100%', opacity: 1, easing: SMOOTH }],
    [to, { translate: '0 300%', opacity: 1 }],
    [to + 1, { translate: '0 300%', opacity: 0 }],
  ]);
}

/** `element` lifts off from where the same words stand at `source` and lands in its own place 950 ms later. */
export function fly(add: Add, element: Element, source: Element, at: number) {
  const [from] = source.getClientRects();
  const zoom = element.currentCSSZoom ?? 1;
  const to = element.getBoundingClientRect();
  const size = (el: Element) => Number.parseFloat(getComputedStyle(el).fontSize);
  const ratio = size(source) / size(element);
  const lift = (up: number, scale: number) =>
    `translate(${(from.left - to.left) / zoom}px,${(from.top - to.top) / zoom - up}px) scale(${ratio * scale})`;
  add(element, [
    [at + 80, { transform: lift(0, 1), opacity: 0, color: BLUE }],
    [at + 230, { transform: lift(7, 1.06), opacity: 1, color: BLUE, easing: FLIGHT }],
    [at + 950, { transform: 'none', opacity: 1, color: BLUE }],
    [at + 1150, { transform: 'none', opacity: 1, color: INK }],
  ]);
}

/** Marks words with the colour they keep. */
export function mark(add: Add, element: Element, at: number) {
  add(element, [
    [at, { backgroundColor: 'transparent' }],
    [at + 250, { backgroundColor: getComputedStyle(element).backgroundColor }],
  ]);
}

/** A slot lights up as something lands in it. */
export function receive(add: Add, slot: Element, land: number) {
  const { backgroundColor } = getComputedStyle(slot);
  add(slot, [
    [land - 150, { backgroundColor }],
    [land + 50, { backgroundColor: '#bfdcec' }],
    [land + 600, { backgroundColor }],
  ]);
}

export const SCENES: Record<string, Scene> = {
  // The schedule is cleared and filled again, then the volunteer opens it on the phone.
  church: {
    length: 10_000,
    frames(find, add) {
      const FILL = 1700;
      const FILLED = 4300;
      for (const [element, steps] of fillBoard(find('[data-board]'), FILL, FILLED)) add(element, steps);
      add(find('[data-empty] img'), [
        [0, { opacity: 0 }],
        [700, { opacity: 1 }],
      ]);
      const taps = [5200, 5750, 8400, 8950];
      visit(add, find('[data-first]'), { translate: '-28%' }, taps);
      add(find('[data-second]'), [
        [taps[0], { translate: '100%', easing: SMOOTH }],
        [taps[1], { translate: '0' }],
        [taps[2], { translate: '0', easing: SMOOTH }],
        [taps[3], { translate: '100%' }],
      ]);
    },
  },
  // The recording sets the length; the phone is scrolled while it plays.
  csti: {
    length: 12_000,
    frames(find, add) {
      visit(add, find('[data-scroll]'), { translate: '0 -41%' }, [3500, 5600, 8200, 10_300]);
    },
  },
  // The page is scrolled down to the price list and back.
  graziago: {
    length: 9500,
    frames(find, add) {
      visit(add, find('[data-scroll]'), { translate: '0 -40%' }, [2000, 4400, 6400, 8600]);
    },
  },
  // The policy is searched, its name flies into the draft as the source, and a person's pointer approves it.
  reply: {
    length: 9000,
    frames(find, add) {
      const CLICK = 6200;
      beam(add, find('[data-beam]'), 1500, 2600);
      mark(add, find('[data-found]'), 2100);
      fly(add, find('[data-source]'), find('[data-document]'), 2500);
      add(find('[data-approve]'), [
        [4900, { opacity: 0, scale: 1 }],
        [5200, { opacity: 1, scale: 1 }],
        [CLICK - 120, { opacity: 1, scale: 1 }],
        [CLICK, { opacity: 1, scale: 0.97 }],
        [CLICK + 140, { opacity: 1, scale: 1 }],
        [CLICK + 400, { opacity: 0, scale: 1 }],
      ]);
      add(find('[data-pointer]'), [
        [5100, { opacity: 0, translate: '90px 46px' }],
        [5300, { opacity: 1, translate: '90px 46px', easing: FLIGHT }],
        [CLICK - 120, { opacity: 1, translate: '0 0', scale: 1 }],
        [CLICK, { opacity: 1, translate: '0 0', scale: 0.88 }],
        [CLICK + 140, { opacity: 1, translate: '0 0', scale: 1 }],
        [CLICK + 500, { opacity: 0, translate: '14px 10px' }],
      ]);
    },
  },
  // Each line is said, its task and day are marked, and the task flies to the list.
  tasks: {
    length: 8800,
    frames(find, add) {
      for (const i of [0, 1, 2]) {
        const at = 1900 + i * 1050;
        mark(add, find(`[data-from="${i}"]`), at - 250);
        mark(add, find(`[data-when="${i}"]`), at - 100);
        fly(add, find(`[data-to="${i}"]`), find(`[data-from="${i}"]`), at);
        receive(add, find(`[data-slot="${i}"]`), at + 950);
      }
    },
  },
  // Once the question is asked the bars run out, then the one that answers it turns blue.
  chart: {
    length: 7600,
    frames(find, add) {
      for (const i of [0, 1, 2, 3]) {
        const bar = find(`[data-bar="${i}"]`);
        const at = 2100 + i * 110;
        add(bar, [
          [at, { transform: 'translateX(-101%)', easing: 'cubic-bezier(.16,1,.3,1)' }],
          [at + 1100, { transform: getComputedStyle(bar).transform }],
        ]);
      }
      add(find('[data-lit]'), [
        [3500, { opacity: 0 }],
        [3850, { opacity: 1 }],
      ]);
    },
  },
  // The light passes over the card; each field is read as it gets there, and its value flies to the form.
  document: {
    length: 7800,
    frames(find, add) {
      const START = 1200;
      const SWEEP = 1900;
      const box = find('[data-card]').getBoundingClientRect();
      beam(add, find('[data-beam]'), START, START + SWEEP);
      for (const i of [0, 1, 2, 3]) {
        const source = find(`[data-from="${i}"]`);
        const from = source.getBoundingClientRect();
        const depth = (from.top + from.height / 2 - box.top) / box.height;
        const at = START + SWEEP * (0.1 + depth * 0.62) + (i === 3 ? 120 : 0);
        const off = { background: '#2f8fc400', boxShadow: '0 0 0 1.5px #2f669000' };
        const on = { background: '#2f8fc452', boxShadow: '0 0 0 1.5px #2f6690' };
        add(find(`[data-read="${i}"]`), [
          [at, off],
          [at + 200, on],
          [at + 800, on],
          [at + 1200, off],
        ]);
        fly(add, find(`[data-to="${i}"]`), source, at);
        receive(add, find(`[data-slot="${i}"]`), at + 950);
      }
      add(find('[data-filled]'), [
        [3900, { opacity: 0 }],
        [4150, { opacity: 1 }],
      ]);
      add(find('[data-tick]'), [
        [4000, { strokeDashoffset: 1 }],
        [4400, { strokeDashoffset: 0 }],
      ]);
    },
  },
};

export interface ExamplesPlayer extends Player {
  /** Goes to a scene from its start. */
  start(scene: number): void;
  /** The scene it is at, or the one at `index`. */
  scene(index?: number): HTMLElement;
}

/** Carries the visitor from one whole picture (`data-sweep`) to another; `begin` starts the new one. */
export type Turn = (leaving: HTMLElement, arriving: HTMLElement, begin: () => void) => void;

/** `onEnd` takes over after the last scene, instead of the first one following it. */
export function examplesPlayer(root: HTMLElement, onEnd?: () => void, turn?: Turn): ExamplesPlayer {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const scenes = [...stage.querySelectorAll<HTMLElement>('[data-scene]')];
  const ghosts = [...stage.querySelectorAll<HTMLElement>('[data-ghost]')];
  const picker = root.querySelector<HTMLElement>('[role=radiogroup]')!;
  const radios = [...picker.querySelectorAll('input')];
  let current = radios.findIndex((radio) => radio.checked);
  let running = false;
  // The first one fills the scene's bar in the picker, and its end brings the next scene.
  let animations: Animation[] = [];
  // Scenes on their way out: what holds each as it was, and what takes it away.
  let exits: { scene: HTMLElement; held: Animation[]; fading: Animation[] }[] = [];
  const moving = () => [...animations, ...exits.flatMap(({ fading }) => fading)];

  const look = (element: Element): Keyframe => {
    const { left, top } = stage.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    // Boxes are measured on the screen but sized inside the stage, which a layout may zoom.
    const zoom = stage.currentCSSZoom ?? 1;
    const { backgroundColor, borderRadius, boxShadow } = getComputedStyle(element);
    return {
      transform: `translate(${(box.left - left) / zoom}px,${(box.top - top) / zoom}px)`,
      // Real sizes, as scaling would squash the corners; these boxes are empty and out of the page's flow.
      width: `${box.width / zoom}px`,
      height: `${box.height / zoom}px`,
      backgroundColor,
      borderRadius,
      boxShadow,
    };
  };

  /** The scene's box that a ghost stands for. Without one it splits from, or joins, its `data-or` box, under that one's
      shadow; the task list has three rows, so its last stands for two. */
  const part = (scene: Element, { dataset: { ghost, or = '2' } }: HTMLElement): Keyframe => {
    const own = scene.querySelector(`[data-part="${ghost}"]`);
    return own ? look(own) : { ...look(scene.querySelector(`[data-part="${or}"]`)!), boxShadow: 'none' };
  };

  /** Shows a scene: finished and still, or playing from its start, with the boxes coming from the one before. */
  const show = (next: number, playing: boolean) => {
    const leaving = scenes[current];
    const arriving = scenes[next];
    const whole = arriving.matches('[data-sweep]');
    const morph = leaving !== arriving && (playing || whole);
    // A visitor can jump while the boxes are still on their way: they go on from where they are.
    const starts = morph
      ? ghosts.map((ghost) => (getComputedStyle(ghost).opacity === '1' ? look(ghost) : part(leaving, ghost)))
      : [];
    // The old scene stays as it was while it leaves.
    const kept = morph ? animations.filter(({ effect }) => leaving.contains((effect as KeyframeEffect).target)) : [];
    for (const animation of kept) animation.pause();
    for (const animation of animations) if (!kept.includes(animation)) animation.cancel();
    // One still fading out goes on doing so, unless it is the one coming back.
    exits = exits.filter(({ scene, held, fading }) => {
      const going = playing && scene !== arriving && fading.some(({ playState }) => playState === 'running');
      if (!going) for (const animation of [...held, ...fading]) animation.cancel();
      return going;
    });
    const fading: Animation[] = [];
    if (morph) exits.push({ scene: leaving, held: kept, fading });
    animations = [];
    current = next;
    radios[next].checked = true;
    leaving.querySelector('video')?.pause();
    if (!playing) return;
    const video = arriving.querySelector('video');
    if (video) {
      video.src ||= video.dataset.src!;
      video.currentTime = 0;
      if (running) film();
    }

    const { length, frames } = SCENES[(arriving.dataset.play ?? arriving.dataset.scene)!];
    const animate = (element: Element, steps: Frames, duration: number) => {
      animations.push(element.animate(keyframes(steps, duration), duration));
    };
    const add: Add = (element, steps) => animate(element, steps, length);
    add(radios[next].parentElement!.querySelector('[data-clock]')!, [
      [0, { transform: 'scaleX(0)' }],
      [length, { transform: 'scaleX(1)' }],
    ]);
    animations[0].onfinish = () => {
      // A keyboard user choosing a scene keeps it until they leave the picker.
      if (!picker.querySelector(':focus-visible')) advance();
    };
    for (const element of arriving.querySelectorAll<HTMLElement>('[data-in]')) {
      const at = Number(element.dataset.in);
      add(element, [
        [at, { opacity: 0, translate: '0 5px', easing: 'cubic-bezier(.16,1,.3,1)' }],
        [at + FADE_IN, { opacity: 1, translate: '0 0' }],
      ]);
    }
    frames((selector) => arriving.querySelector<HTMLElement>(selector)!, add);

    if (morph && !whole) {
      const bare: Frames = [[0, { backgroundColor: 'transparent', boxShadow: 'none' }]];
      ghosts.forEach((ghost, i) => {
        animate(
          ghost,
          [
            [i * MORPH_STEP, { ...starts[i], opacity: 1, easing: MORPH_EASE }],
            [MORPH - (ghosts.length - 1 - i) * MORPH_STEP, { ...part(arriving, ghost), opacity: 1 }],
          ],
          MORPH,
        );
      });
      for (const box of arriving.querySelectorAll('[data-part]')) animate(box, bare, MORPH);
      // Inherited, so it doesn't stay behind if the whole picture is left meanwhile.
      const gone: Frames = [
        [0, { opacity: 1, visibility: 'inherit' }],
        [LEAVE, { opacity: 0, visibility: 'inherit' }],
      ];
      fading.push(leaving.animate(keyframes(gone, LEAVE), LEAVE));
      for (const box of leaving.querySelectorAll('[data-part]'))
        fading.push(box.animate(keyframes(bare, LEAVE), LEAVE));
    }
    if (!running) for (const animation of moving()) animation.pause();
  };

  /** Goes to a scene as a visitor sees it. */
  const go = (next: number) => {
    radios[next].checked = true;
    if (turn) turn(scenes[current], scenes[next], () => show(next, running));
    else show(next, running);
  };

  /** The still under a video shows for as long as the browser refuses to play it. */
  const film = () =>
    scenes[current]
      .querySelector('video')
      ?.play()
      .catch(() => {});
  const advance = () => (onEnd && current === scenes.length - 1 ? onEnd() : go((current + 1) % scenes.length));
  const ended = () => animations[0]?.playState === 'finished';

  picker.addEventListener('change', (event) => go(radios.indexOf(event.target as HTMLInputElement)));
  picker.addEventListener('focusout', (event) => {
    if (running && ended() && !picker.contains(event.relatedTarget as Node | null)) advance();
  });

  return {
    load: () => show(current, true),
    start: (scene) => show(scene, running),
    scene: (index = current) => scenes[index],
    play() {
      running = true;
      film();
      if (!animations.length) show(current, true);
      else if (ended()) advance();
      else for (const animation of moving()) if (animation.playState === 'paused') animation.play();
    },
    pause() {
      running = false;
      scenes[current].querySelector('video')?.pause();
      for (const animation of moving()) if (animation.playState === 'running') animation.pause();
    },
  };
}
