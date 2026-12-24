// How one example's boxes turn into the next one's. Plain boxes (`data-ghost`) take the look of the old scene's
// `data-part` boxes, move to the new scene's and hand over to them.
//
// What a box holds belongs to it. The words and pictures of a box travel with it, and a part inside another one moves
// and resizes only within it, cut to its rounded shape. A part that is inside another box in the next scene dissolves in
// the old one and appears in the new one; it never flies across.

const MORPH = 950;
/** The old scene's words and pictures are gone by then. */
const LEAVE = 420;
// The new boxes' backgrounds and parts come while the old ones go, so no box stands empty.
const COME = 250;
const CAME = 480;
const EASE = 'cubic-bezier(.6,0,.12,1)';
/** On phones an example's screens lie on each other and take turns; the same condition as `turns:` in global.css. */
export const turns = matchMedia(
  '(prefers-reduced-motion: no-preference) and (max-width: 699.98px), (prefers-reduced-motion: no-preference) and (max-width: 1279.98px) and (max-height: 499.98px)',
);
/** How a screen comes up over another: whole, out of the bottom edge of the place they share. */
export const RISING = 700;
export const RISE_OVER: [away: Keyframe, there: Keyframe] = [
  {
    transform: 'translateY(100%)',
    clipPath: 'inset(-3rem -3rem 100% -3rem)',
    easing: 'cubic-bezier(.22,1,.36,1)',
  },
  { transform: 'translateY(0)', clipPath: 'inset(-3rem -3rem -3rem -3rem)' },
];

/** There, the next example rises over the last one, whole, as its second screen will over its first. */
const riseOver =
  (leaving: HTMLElement, arriving: HTMLElement): Begin =>
  (arrive, leave) => {
    leave(leaving, hold({ visibility: 'inherit' }), RISING);
    leave(leaving, [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }], RISING);
    arrive(arriving, hold({ zIndex: 1 }), RISING);
    arrive(arriving, RISE_OVER, RISING);
  };

const BARE = { backgroundColor: 'transparent', boxShadow: 'none' };

interface Place {
  x: number;
  y: number;
  width: number;
  height: number;
  look: { backgroundColor: string; borderRadius: string; boxShadow: string; opacity: string };
}

/** A ghost's way between two scenes. Without `source` and `target` in the same box, its parts dissolve and appear. */
interface Move {
  ghost: HTMLElement;
  /** The scene's own parts for this ghost, if it has them. */
  from?: HTMLElement;
  to?: HTMLElement;
  way?: { source: HTMLElement; target: HTMLElement; holder?: string };
}

/** Starts the change, once the new scene is at its start; `arrive` and `leave` run an animation on either side of it. */
type Begin = (arrive: Run, leave: Run) => void;
type Run = (element: Element, frames: Keyframe[], duration: number) => void;

/** The outermost box that a part is in, or none. */
function holderOf(part: Element): HTMLElement | undefined {
  const up = part.parentElement?.closest<HTMLElement>('[data-part]');
  return up ? (holderOf(up) ?? up) : undefined;
}

/** What a box takes along: itself, or everything around it when it is only the background of its parent. */
const cargo = (box: HTMLElement) => (box.childElementCount ? box : box.parentElement!);

const hold = (style: Keyframe): Keyframe[] => [style, style];

export function boxMorph(stage: HTMLElement): (leaving: HTMLElement, arriving: HTMLElement) => Begin {
  // In the order they lie on each other, the last one on top.
  const ghosts = [...stage.querySelectorAll<HTMLElement>('[data-ghost]')];
  const layer = (ghost: HTMLElement) => ghosts.indexOf(ghost) * 2;

  const place = (element: Element): Place => {
    const { left, top } = stage.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    // Boxes are measured on the screen but sized inside the stage, which a layout may zoom. On whole pixels, where the
    // browser draws the real ones, or a phone's rim would jump as its ghost hands over.
    const zoom = stage.currentCSSZoom ?? 1;
    const whole = (at: number) => Math.round(at * devicePixelRatio) / devicePixelRatio;
    const [x, y, right, bottom] = [box.left, box.top, box.right, box.bottom].map(whole);
    const { backgroundColor, borderRadius, boxShadow, opacity } = getComputedStyle(element);
    return {
      x: (x - left) / zoom,
      y: (y - top) / zoom,
      width: (right - x) / zoom,
      height: (bottom - y) / zoom,
      look: { backgroundColor, borderRadius, boxShadow, opacity },
    };
  };

  const plan = (leaving: Element, arriving: Element): Move[] => {
    const moves = ghosts.map((ghost): Move => {
      // Where a scene lacks this part, it splits from its `data-or` part or joins it; the task list has three rows, so
      // its last stands for two.
      const { ghost: name, or = '2' } = ghost.dataset;
      const find = (scene: Element, part = name) => {
        const found = scene.querySelector<HTMLElement>(`[data-part="${part}"]`);
        // A layout can leave a box out.
        return found?.getClientRects().length ? found : undefined;
      };
      const from = find(leaving);
      const to = find(arriving);
      const source = from ?? find(leaving, or);
      const target = to ?? find(arriving, or);
      if (!(from || to) || !source || !target) return { ghost, from, to };
      const holder = holderOf(source)?.dataset.part;
      if (holder !== holderOf(target)?.dataset.part) return { ghost, from, to };
      return { ghost, from, to, way: { source, target, holder } };
    });
    const boxes = new Set(moves.flatMap(({ ghost, way }) => (way && !way.holder ? [ghost.dataset.ghost] : [])));
    // A box that doesn't travel can't take anything along.
    return moves.map(({ way, ...move }) => (way?.holder && !boxes.has(way.holder) ? move : { ...move, way }));
  };

  /** The largest pieces of a scene around these boxes, and the boxes themselves. */
  const pieces = (at: Element, boxes: Element[]): Element[] =>
    !boxes.includes(at) && boxes.some((box) => at.contains(box))
      ? [...at.children].flatMap((child) => pieces(child, boxes))
      : [at];

  return (leaving, arriving) => {
    if (turns.matches) return riseOver(leaving, arriving);
    const moves = plan(leaving, arriving);
    // Ghosts still on their way when another scene is chosen: they go on from where they are.
    const under = new Map(
      ghosts.filter((ghost) => ghost.getAnimations().length).map((ghost) => [ghost.dataset.ghost, place(ghost)]),
    );
    const starts = new Map(
      moves.flatMap(({ ghost: { dataset }, from, way }) => {
        if (!way) return [];
        const start = place(way.source);
        // It splits from under the shadow of the one it was part of.
        if (!from) start.look.boxShadow = 'none';
        return [[dataset.ghost, under.get(dataset.ghost) ?? start] as const];
      }),
    );
    const boxes = moves.flatMap(({ from, way }) => {
      if (!from || holderOf(from)) return [];
      const held = cargo(from);
      const { m41, m42 } = new DOMMatrix(getComputedStyle(held).transform);
      const { x, y, width, height } = place(held);
      return [{ from, held, way, rest: { x: x - m41, y: y - m42, width, height } }];
    });
    const going = pieces(
      leaving,
      boxes.map(({ held }) => held),
    ).map((piece) => [piece, getComputedStyle(piece).opacity] as const);

    return (arrive, leave) => {
      const ends = new Map(
        moves.flatMap(({ ghost: { dataset }, to, way }) => {
          if (!way) return [];
          const end = place(way.target);
          if (!to) end.look.boxShadow = 'none';
          return [[dataset.ghost, end] as const];
        }),
      );
      const coming = moves.flatMap(({ ghost, to, way }) =>
        to && !holderOf(to) ? [{ ghost, way, held: cargo(to), rest: place(cargo(to)) }] : [],
      );

      /** Moves a ghost inside its box, or in the stage. */
      const travel = (ghost: HTMLElement, start: Place, end: Place, holder?: string) => {
        const style = ({ x, y, width, height, look }: Place, box?: Place) => ({
          ...look,
          transform: `translate(${x - (box?.x ?? 0)}px,${y - (box?.y ?? 0)}px)`,
          // Real sizes, as scaling would squash the corners; these boxes are empty and out of the page's flow.
          width: `${width.toFixed(2)}px`,
          height: `${height.toFixed(2)}px`,
        });
        const first: Record<string, string> = style(start, holder ? starts.get(holder) : undefined);
        const { opacity, ...last }: Record<string, string> = style(end, holder ? ends.get(holder) : undefined);
        const parent = ghosts.find(({ dataset }) => dataset.ghost === holder) ?? stage;
        // The Worker's types give `prepend` another meaning.
        if (ghost.parentElement !== parent) parent.insertBefore(ghost, parent.firstChild);
        Object.assign(ghost.style, last, { overflow: 'hidden', zIndex: `${layer(ghost)}` });
        // Only what changes, so a box that just moves is left to the graphics card.
        const changing = Object.keys(last).filter((key) => first[key] !== last[key]);
        const pick = (all: Record<string, string>) => Object.fromEntries(changing.map((key) => [key, all[key]]));
        arrive(
          ghost,
          [
            { ...pick(first), opacity: first.opacity, easing: EASE },
            { ...pick(last), opacity },
          ],
          MORPH,
        );
      };

      /** Takes what a box holds along with its ghost, and cuts it to the ghost's shape where that is smaller. */
      const carry = (run: Run, held: HTMLElement, rest: Omit<Place, 'look'>, name?: string) => {
        const start = starts.get(name)!;
        const end = ends.get(name)!;
        const all = [start, end];
        const same = all.every(
          ({ width, height }) => Math.abs(width - rest.width) < 1 && Math.abs(height - rest.height) < 1,
        );
        // The box behind the leaning identity card is never seen, so it doesn't cut it either.
        const cut = !same && all.every(({ look }) => look.opacity !== '0');
        const [first, last] = all.map(({ x, y, width, height, look }) => ({
          transform: `translate(${x - rest.x}px,${y - rest.y}px)`,
          ...(cut && {
            clipPath: `inset(0px ${rest.width - width}px ${rest.height - height}px 0px round ${look.borderRadius})`,
          }),
        }));
        run(held, [{ ...first, easing: EASE }, last], MORPH);
      };

      // Each box under what it holds, and both under the boxes that lie on it.
      const lift = (run: Run, held: Element, ghost: HTMLElement) =>
        run(held, hold({ zIndex: layer(ghost) + 1 }), MORPH);

      for (const { ghost, way } of moves) {
        const { ghost: name } = ghost.dataset;
        const start = starts.get(name);
        const end = ends.get(name);
        if (way && start && end) travel(ghost, start, end, way.holder);
        else if (under.has(name)) arrive(ghost, [{ opacity: 1 }, { opacity: 0 }], LEAVE);
      }
      for (const { from, to, way } of moves) {
        if (!way) continue;
        if (from) leave(from, hold(BARE), LEAVE);
        if (to) arrive(to, hold(BARE), MORPH);
      }
      for (const { from, held, way, rest } of boxes) {
        const { ghost } = moves.find((move) => move.from === from)!;
        lift(leave, held, ghost);
        if (way) carry(leave, held, rest, ghost.dataset.ghost);
      }
      for (const { ghost, held, way, rest } of coming) {
        lift(arrive, held, ghost);
        if (way) carry(arrive, held, rest, ghost.dataset.ghost);
        const { opacity } = rest.look;
        arrive(
          held,
          [
            { opacity: 0, offset: 0 },
            { opacity: 0, offset: COME / MORPH },
            { opacity, offset: CAME / MORPH },
            { opacity, offset: 1 },
          ],
          MORPH,
        );
      }
      // Inherited, so it doesn't stay behind if the whole picture is left meanwhile.
      leave(leaving, hold({ visibility: 'inherit' }), LEAVE);
      for (const [piece, opacity] of going) leave(piece, [{ opacity }, { opacity: 0 }], LEAVE);
    };
  };
}
