// Plays examples in one place, one after the other. Each scene's markup is its finished state; its frames only say how
// it gets there. Between two scenes the boxes marked `data-part` turn into each other, in examples-morph.ts.
import { boxMorph } from './examples-morph';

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

interface Scene {
  length: number;
  frames(find: (selector: string) => HTMLElement, add: Add): void;
}

const FADE_IN = 350;
// What is still fading out when another scene is chosen goes this much faster.
const HURRY = 3;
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

/** How each scene plays, by its `data-scene`; whoever uses the player adds its own. */
export const SCENES: Record<string, Scene> = {};

export interface ExamplesPlayer extends Player {
  /** Goes to a scene from its start. */
  start(scene: number): void;
  /** The scene it is at, or the one at `index`. */
  scene(index?: number): HTMLElement;
  index(): number;
  /** Off screen: lets go of the paused animations, since each holds a layer that slows the whole page's drawing. */
  rest(): void;
  /** Puts them back exactly where they were. */
  wake(): void;
}

/** Carries the visitor from one whole picture (`data-sweep`) to another; `begin` starts the new one. */
export type Turn = (leaving: HTMLElement, arriving: HTMLElement, begin: () => void) => void;

/** `onEnd` takes over after the last scene, instead of the first one following it. */
export function examplesPlayer(root: HTMLElement, onEnd?: () => void, turn?: Turn): ExamplesPlayer {
  const stage = root.querySelector<HTMLElement>('[data-stage]')!;
  const scenes = [...stage.querySelectorAll<HTMLElement>('[data-scene]')];
  const morphing = boxMorph(stage);
  const picker = root.querySelector<HTMLElement>('[role=radiogroup]')!;
  const radios = [...picker.querySelectorAll('input')];
  let current = radios.findIndex((radio) => radio.checked);
  let running = false;
  // The first one fills the scene's bar in the picker, and its end brings the next scene.
  let animations: Animation[] = [];
  // Scenes on their way out: what holds each as it was, and what takes it away.
  let exits: { scene: HTMLElement; held: Animation[]; fading: Animation[] }[] = [];
  const moving = () => [...animations, ...exits.flatMap(({ fading }) => fading)];
  const resting = new Map<Animation, CSSNumberish | null>();

  /** Shows a scene: finished and still, or playing from its start, with the boxes coming from the one before. */
  const show = (next: number, playing: boolean) => {
    const leaving = scenes[current];
    const arriving = scenes[next];
    const whole = arriving.matches('[data-sweep]');
    const morph = leaving !== arriving && (playing || whole);
    const turnInto = morph && !whole ? morphing(leaving, arriving) : undefined;
    // The old scene stays as it was while it leaves.
    const kept = morph ? animations.filter(({ effect }) => leaving.contains((effect as KeyframeEffect).target)) : [];
    for (const animation of kept) animation.pause();
    for (const animation of animations) if (!kept.includes(animation)) animation.cancel();
    // One still fading out goes on doing so, unless it is the one coming back.
    exits = exits.filter(({ scene, held, fading }) => {
      const going = playing && scene !== arriving && fading.some(({ playState }) => playState === 'running');
      if (going) for (const animation of fading) animation.updatePlaybackRate(HURRY);
      else for (const animation of [...held, ...fading]) animation.cancel();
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

    const { length, frames } = SCENES[arriving.dataset.scene!];
    // Everything is read off the finished scene before the first animation changes it.
    const queue: [Element, Frames][] = [];
    const add: Add = (element, steps) => queue.push([element, steps]);
    const clock = radios[next].parentElement!.querySelector('[data-clock]')!;
    add(clock, [
      [0, { transform: 'scaleX(0)' }],
      [length, { transform: 'scaleX(1)' }],
    ]);
    for (const element of arriving.querySelectorAll<HTMLElement>('[data-in]')) {
      const at = Number(element.dataset.in);
      add(element, [
        [at, { opacity: 0, translate: '0 5px', easing: 'cubic-bezier(.16,1,.3,1)' }],
        [at + FADE_IN, { opacity: 1, translate: '0 0' }],
      ]);
    }
    frames((selector) => arriving.querySelector<HTMLElement>(selector)!, add);

    animations = queue.map(([element, steps]) => {
      // Only for as long as it moves: one that runs through the whole scene is worked out again in every frame.
      const [from, to] = [steps[0][0], steps[steps.length - 1][0]];
      const own = steps.map(
        ([at, style]): Keyframe => ({ ...style, offset: to > from ? (at - from) / (to - from) : 1 }),
      );
      return element.animate(own, { delay: from, duration: to - from, fill: 'both' });
    });
    animations[0].onfinish = () => {
      // A keyboard user choosing a scene keeps it until they leave the picker.
      if (!picker.querySelector(':focus-visible')) advance();
    };
    turnInto?.(
      (...[element, ...rest]) => animations.push(element.animate(...rest)),
      (...[element, ...rest]) => fading.push(element.animate(...rest)),
    );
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
    index: () => current,
    rest() {
      for (const animation of moving()) {
        if (animation.playState !== 'paused') continue;
        resting.set(animation, animation.currentTime);
        animation.cancel();
      }
    },
    wake() {
      // Only those still in use: another scene may have started meanwhile.
      for (const animation of moving()) if (resting.has(animation)) animation.currentTime = resting.get(animation)!;
      resting.clear();
    },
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
