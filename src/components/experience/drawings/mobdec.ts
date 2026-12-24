import type { Frames } from '../../../examples-player';
import { pieces, spot } from './model';
import { FALL, GLIDE, SETTLE, SPRING, type Telling } from './stage';

/** From one place in the queue to the next, and how much smaller models are there, as in mobdec.astro. */
const STEP = 92;
const SMALL = 0.52;
/** The belt over the ground. */
const BELT_HEIGHT = 56;
/** The size of the two squares that places are measured with. */
const MEASURE = 100;

// When each piece starts for the converter, is scanned there and flies to the room. The first one takes its time.
const [FIRST, FIRST_MOVING, FIRST_SCANNING] = [100, 650, 750];
const [MOVING, SCANNING] = [420, 420];
const FLYING = 650;
const RHYTHM = 960;
const paced = (move: number) => ({ move, scan: move + MOVING + 30, fly: move + MOVING + SCANNING + 80 });
const FIRST_FLY = FIRST + FIRST_MOVING + FIRST_SCANNING + 80;
const FIRST_LANDS = FIRST_FLY + FLYING;

// The sofa took the corner, so a finger moves it over and the lamp gets the place.
const TOUCH = FIRST_LANDS + 620;
const DRAG = TOUCH + 260;
const DRAGGING = 850;
const DROP = DRAG + DRAGGING;
const LAMP_FLY = DROP - 60;
const LIT = LAMP_FLY + FLYING + 260;
const THIRD = LAMP_FLY + 330;
const stops = [
  { move: FIRST, scan: FIRST + FIRST_MOVING + 30, fly: FIRST_FLY },
  { move: FIRST_LANDS - 100, scan: FIRST_LANDS + 380, fly: LAMP_FLY },
  ...Array.from({ length: pieces.length - 2 }, (_, i) => paced(THIRD + i * RHYTHM)),
];
const FURNISHED = stops[stops.length - 1].fly + FLYING;

// A finger draws a light over the room: behind it everything is a wireframe again, and goes back to the queue.
const SWEEP = FURNISHED + 2950;
const SWEEPING = 1200;
const LEAVE = SWEEP + SWEEPING - 150;
const LEAVING = 760;
const EVERY = 220;
const ROLLING = 560;
const LANDED = 230;
const LAST = pieces.length - 1;
const LENGTH = LEAVE + LAST * EVERY + LEAVING + LANDED;
const named = (model: string) => pieces.findIndex((piece) => piece.model === model);
const [SOFA, LAMP, ROLL, PICTURE] = ['sofa', 'lamp', 'roll', 'picture'].map(named);

/** From the corner to where the sofa ends, along the wall. */
const SLIDE = spot([62, 0, 0]);
const UNROLLED = spot([128, 0, 0]);
/** How high things fly home: their tops stay under this, and they are this much smaller by then. */
const CEILING = -142;
const FAR = 0.84;
const HIGHEST = -96;
const moved = ({ x, y }: { x: number; y: number }) => `${x}px ${y}px`;

/**
 * Seven pieces go from the queue through the converter into the corner of a room. The sofa is moved over for the lamp.
 * Then they turn back into wireframes and hop back to the queue, which is where the loop began.
 */
export const mobdec: Telling = {
  length: LENGTH,
  tell({ all, one, add }) {
    // The converter's floor and the phone's screen, measured from the corner of the room and in its units.
    const [room, out, view] = ['[data-in]', '[data-out]', '[data-screen]'].map((name) =>
      one(name).getBoundingClientRect(),
    );
    const zoom = room.width / MEASURE;
    const middle = ({ left, top, width, height }: DOMRect) => ({ x: left + width / 2, y: top + height / 2 });
    const corner = middle(room);
    const converter = middle(out);
    const source = { x: (converter.x - corner.x) / zoom, y: (converter.y - corner.y) / zoom };
    const step = (STEP * out.width) / room.width;
    const small = (SMALL * out.width) / room.width;
    const width = view.width / zoom;
    const right = (view.right - corner.x) / zoom;
    const swept = (x: number) => SWEEP + (SWEEPING * (right - x)) / width;
    const wiped = (part: Element, x: number): Frames => {
      const box = (part as SVGGraphicsElement).getBBox();
      return [
        [swept(x + box.x + box.width), { clipPath: 'inset(-1px 0% -1px -1px)' }],
        [swept(x + box.x), { clipPath: 'inset(-1px 100% -1px -1px)' }],
      ];
    };

    const [queue, inside] = ['queue', 'inside'].map((name) => all(`[data-${name}]`));
    const belt: Frames = [];
    const scan: Frames = [];
    const progress: Frames = [];
    const lid: Frames = [];
    const bar = (rest: number) => `inset(0 ${rest}% 0 0 round 4px)`;
    stops.forEach(({ move, scan: from, fly }, i) => {
      const entered = i ? move + MOVING : FIRST + FIRST_MOVING;
      const scanned = i ? from + SCANNING : from + FIRST_SCANNING;
      belt.push(
        [move, { strokeDashoffset: `${-STEP * i}`, easing: GLIDE }],
        [entered, { strokeDashoffset: `${-STEP * (i + 1)}` }],
      );
      scan.push(
        [from - 40, { translate: '-47px', easing: 'ease-in-out' }],
        [scanned + 20, { translate: '47px', easing: 'step-end' }],
      );
      progress.push(
        [from, { clipPath: bar(100), easing: 'ease-in-out' }],
        [scanned, { clipPath: bar(0) }],
        [fly, { clipPath: bar(0), easing: SETTLE }],
        [fly + 200, { clipPath: bar(100) }],
      );
      lid.push(
        [fly - 90, { translate: '0 0', easing: 'ease-out' }],
        [fly, { translate: '0 4px', easing: SPRING }],
        [fly + 300, { translate: '0 0' }],
      );

      add(inside[i], [
        [move, { opacity: 0, translate: `${-STEP}px` }],
        [move + 1, { opacity: 1, translate: `${-STEP}px`, easing: GLIDE }],
        [entered, { opacity: 1, translate: '0px' }],
        [fly, { opacity: 1, translate: '0px', easing: 'step-end' }],
        [fly + 1, { opacity: 0, translate: '0px' }],
      ]);
      add(one('[data-converted]', inside[i]), [
        [from, { clipPath: 'inset(-2px 100% -2px -2px)', easing: 'ease-in-out' }],
        [scanned, { clipPath: 'inset(-2px 0% -2px -2px)' }],
      ]);

      // In the queue it moves up with every piece before it. It is back there once it has flown home.
      const home = LEAVE + (LAST - i) * EVERY + LEAVING;
      const steps: Frames = stops.slice(0, i + 1).flatMap(
        ({ move: at }, place): Frames => [
          [at, { opacity: 1, translate: `${STEP * place}px`, easing: GLIDE }],
          [at + (place ? MOVING : FIRST_MOVING), { opacity: 1, translate: `${STEP * (place + 1)}px` }],
        ],
      );
      add(queue[i], [
        ...steps,
        [fly, { opacity: 0, translate: `${STEP * (i + 1)}px`, easing: 'step-end' }],
        [home + LANDED - 2, { opacity: 0, translate: '0px', easing: 'step-end' }],
        [home + LANDED - 1, { opacity: 1, translate: '0px' }],
      ]);

      // From the converter to the room in an arc, and back over it.
      const place = spot(pieces[i].at);
      const slide = i === SOFA ? SLIDE : { x: 0, y: 0 };
      const start = { x: source.x - place.x - slide.x, y: source.y - place.y - slide.y };
      const end = { x: source.x - place.x - step * (i + 1), y: source.y - place.y };
      const lands = fly + FLYING;
      const leaves = home - LEAVING;
      const { height } = (one(`[data-wire="${i}"]`) as SVGGraphicsElement).getBBox();
      const over = Math.max(HIGHEST, CEILING + height * FAR) - place.y;
      add(one(`[data-across="${i}"]`), [
        [fly, { translate: `${start.x}px`, easing: 'cubic-bezier(.4,0,.5,1)' }],
        [lands, { translate: '0px' }],
        [leaves, { translate: '0px', easing: 'cubic-bezier(.45,0,.55,1)' }],
        [home, { translate: `${end.x}px` }],
      ]);
      const hung = i === PICTURE;
      const squashed = hung ? '1 1' : '1.06 .9';
      const [full, less] = ['1 1', `${small} ${small}`];
      const down = moved({ x: 0, y: 0 });
      add(one(`[data-piece="${i}"]`), [
        [fly - 1, { opacity: 0, translate: `0px ${start.y}px`, scale: less }],
        [fly, { opacity: 1, translate: `0px ${start.y}px`, scale: less, easing: 'cubic-bezier(.2,.6,.4,1)' }],
        [
          fly + FLYING * 0.52,
          { opacity: 1, translate: '0px -46px', scale: '.92 .96', easing: 'cubic-bezier(.6,0,.9,.6)' },
        ],
        [lands, { opacity: 1, translate: down, scale: full, easing: 'ease-out' }],
        [lands + 80, { opacity: 1, translate: down, scale: squashed, easing: SPRING }],
        [lands + 420, { opacity: 1, translate: down, scale: full }],
        [leaves - 110, { opacity: 1, translate: down, scale: full, easing: 'ease-out' }],
        [leaves, { opacity: 1, translate: down, scale: squashed, easing: 'cubic-bezier(.2,.6,.4,1)' }],
        [
          leaves + LEAVING * 0.45,
          { opacity: 1, translate: `0px ${over}px`, scale: `.8 ${FAR}`, easing: 'cubic-bezier(.6,0,.85,.7)' },
        ],
        [home, { opacity: 1, translate: `0px ${end.y}px`, scale: less, easing: 'ease-out' }],
        [
          home + 60,
          { opacity: 1, translate: `0px ${end.y}px`, scale: `${small * 1.08} ${small * 0.88}`, easing: SPRING },
        ],
        [home + LANDED - 2, { opacity: 1, translate: `0px ${end.y}px`, scale: less, easing: 'step-end' }],
        [home + LANDED - 1, { opacity: 0, translate: `0px ${end.y}px`, scale: less }],
      ]);
      add(one(`[data-wire="${i}"]`), [
        [SWEEP - 1, { opacity: 0 }],
        [SWEEP, { opacity: 1 }],
      ]);
      const solid = one(`[data-solid="${i}"]`);
      add(solid, wiped(solid, place.x));
      const shadow = all(`[data-shadow="${i}"]`)[0];
      if (shadow)
        add(shadow, [
          [lands - 220, { opacity: 0, scale: '.5', easing: FALL }],
          [lands, { opacity: 0.45, scale: '1' }],
          [swept(place.x) - 100, { opacity: 0.45, scale: '1', easing: 'ease-out' }],
          [swept(place.x) + 200, { opacity: 0, scale: '1' }],
        ]);
    });
    add(one('[data-belt]'), belt);
    add(one('[data-scan]'), scan);
    add(one('[data-progress]'), progress);
    add(one('[data-lid]'), lid);

    // Picked up, moved along the wall and put down.
    add(one('[data-stand=sofa]'), [
      [TOUCH + 40, { translate: moved(SLIDE), easing: SETTLE }],
      [TOUCH + 240, { translate: moved({ x: SLIDE.x, y: SLIDE.y - 5 }) }],
      [DRAG, { translate: moved({ x: SLIDE.x, y: SLIDE.y - 5 }), easing: GLIDE }],
      [DROP, { translate: '0px -5px', easing: FALL }],
      [DROP + 120, { translate: '0px 0px' }],
    ]);
    for (const picked of all('[data-picked]'))
      add(picked, [
        [TOUCH, { opacity: 0, scale: '1.14', easing: SPRING }],
        [TOUCH + 240, { opacity: 1, scale: '1' }],
        [DROP + 120, { opacity: 1, scale: '1', easing: 'ease-out' }],
        [DROP + 380, { opacity: 0, scale: '1.05' }],
      ]);
    // The finger: on the sofa, then along with the light.
    const sofa = spot([pieces[SOFA].at[0], 64, 30]);
    const held = { x: sofa.x + SLIDE.x, y: sofa.y + SLIDE.y };
    const under = source.y + (BELT_HEIGHT * out.width) / room.width + 12;
    const away = (x: number) => `${x}px ${under}px`;
    const LINE = 46;
    const left = right - width;
    add(one('[data-reach]'), [
      [TOUCH - 520, { opacity: 1, translate: away(held.x + 50), easing: SETTLE }],
      [TOUCH, { translate: moved(held) }],
      [DRAG, { translate: moved(held), easing: GLIDE }],
      [DROP, { translate: moved(sofa) }],
      [DROP + 160, { translate: moved(sofa), easing: 'cubic-bezier(.6,0,.8,.5)' }],
      [DROP + 620, { translate: away(sofa.x - 20), easing: 'step-end' }],
      [SWEEP - 700, { translate: away(right - 30), easing: SETTLE }],
      [SWEEP - 100, { translate: `${right - 4}px ${LINE}px` }],
      [SWEEP, { translate: `${right}px ${LINE}px` }],
      [SWEEP + SWEEPING, { translate: `${left}px ${LINE}px`, easing: 'cubic-bezier(.3,.3,.8,.6)' }],
      [SWEEP + SWEEPING + 420, { opacity: 1, translate: away(left - 40) }],
    ]);
    const press = (from: number, to: number): Frames => [
      [from - 100, { scale: '1', easing: 'ease-out' }],
      [from + 40, { scale: '.93' }],
      [to, { scale: '.93', easing: 'ease-out' }],
      [to + 160, { scale: '1' }],
    ];
    add(one('[data-touch]'), [...press(TOUCH, DROP), ...press(SWEEP, SWEEP + SWEEPING)]);
    add(one('[data-sweep]'), [
      [SWEEP - 160, { opacity: 0, translate: `${width / 2}px` }],
      [SWEEP, { opacity: 1, translate: `${width / 2}px` }],
      [SWEEP + SWEEPING, { opacity: 1, translate: `${-width / 2}px` }],
      [SWEEP + SWEEPING + 160, { opacity: 0, translate: `${-width / 2}px` }],
    ]);

    const off = swept(spot(pieces[LAMP].at).x);
    const lit: Frames = [
      [LIT, { opacity: 0, easing: 'step-end' }],
      [LIT + 70, { opacity: 0.7, easing: 'step-end' }],
      [LIT + 150, { opacity: 0.15, easing: SETTLE }],
      [LIT + 650, { opacity: 1 }],
      [off - 40, { opacity: 1, easing: 'ease-out' }],
      [off + 160, { opacity: 0 }],
    ];
    for (const light of all('[data-glow],[data-lit]')) add(light, lit);

    // The rug comes rolled up. The roll runs along its edge, thinner as it goes.
    const lands = stops[ROLL].fly + FLYING + 140;
    const back = LEAVE + (LAST - ROLL) * EVERY - 110;
    const [rolled, spread] = ['inset(-1px 100% -1px 0)', 'inset(-1px 0% -1px 0)'];
    for (const rug of all('[data-rug]'))
      add(rug, [
        [lands, { clipPath: rolled, easing: GLIDE }],
        [lands + ROLLING, { clipPath: spread }],
        [back - ROLLING, { clipPath: spread, easing: GLIDE }],
        [back, { clipPath: rolled }],
      ]);
    add(one('[data-rug-wire]'), [
      [SWEEP - 1, { opacity: 0 }],
      [SWEEP, { opacity: 1 }],
    ]);
    const woven = one('[data-rug-solid]');
    add(woven, wiped(woven, 0));
    add(one('[data-stand=roll]'), [
      [lands, { translate: '0px 0px', scale: '1', opacity: 1, easing: GLIDE }],
      [lands + ROLLING, { translate: moved(UNROLLED), scale: '1 .3', opacity: 1, easing: 'step-end' }],
      [lands + ROLLING + 1, { translate: moved(UNROLLED), scale: '1 .3', opacity: 0, easing: 'step-end' }],
      [back - ROLLING, { translate: moved(UNROLLED), scale: '1 .3', opacity: 1, easing: GLIDE }],
      [back, { translate: '0px 0px', scale: '1', opacity: 1 }],
    ]);

    // The picture swings on its nail until it hangs straight.
    const hung = stops[PICTURE].fly + FLYING;
    add(one('[data-stand=picture]'), [
      [hung - 200, { rotate: '-9deg' }],
      [hung, { rotate: '-9deg', easing: 'ease-in-out' }],
      [hung + 260, { rotate: '6deg', easing: 'ease-in-out' }],
      [hung + 500, { rotate: '-3.5deg', easing: 'ease-in-out' }],
      [hung + 730, { rotate: '1.5deg', easing: 'ease-in-out' }],
      [hung + 940, { rotate: '0deg' }],
    ]);
  },
};
