import type { Frames } from '../../../examples-player';
import { again, walk } from './moves';
import { GLIDE, SETTLE, SPRING, type Telling, arrive, pop } from './stage';

const LENGTH = 15600;
/** The computer is turned on, and off, by hand. */
const ON = 1700;
const OPENS = { clock: 3050, chart: 4150, table: 5250, karaoke: 6350 };
const OPENING = 380;
/** How long each program works in the middle of the screen before it makes room for the next one. */
const SHOWN = 980;
/** Where a program is while it works, in units from its own place, and how much larger. */
const FRONT = { clock: '87.5px 40px', chart: '0px 40px', table: '-87.5px 40px' };
const FRONT_SCALE = '1.95';
const SINGS = OPENS.karaoke + 700;
const WORD = 420;
// The song is over by 9000. From here the programs close, last one first.
const CLOSES = 11500;
const EVERY_CLOSE = 170;
const OFF = 13450;
/** The screen is dark by now, and what was on it goes back unseen. */
const DARK = OFF + 700;
// Where the button is, from where they sing. Both ends depend on the width of the box.
const BUTTON = 'calc(var(--monitor) + 166px - var(--singer)) 0';
const OUTSIDE = 'calc(var(--half) * 1px - var(--singer) + 50px) 0';

/** Somebody turns the computer on, four programs open one after another, the last one a karaoke, and it is turned off. */
export const desktop: Telling = {
  length: LENGTH,
  tell(stage) {
    const { all, one, add, gap } = stage;
    // The tube lights up as a line that opens, and closes back into one.
    for (const led of all('[data-led]'))
      add(led, [
        [ON, { opacity: 0 }],
        [ON + 60, { opacity: 1 }],
        [OFF, { opacity: 1 }],
        [OFF + 60, { opacity: 0 }],
      ]);
    add(one('[data-beam]'), [
      [ON + 60, { opacity: 0, scale: '0 1', easing: SETTLE }],
      [ON + 90, { opacity: 1 }],
      [ON + 260, { opacity: 1, scale: '1 1', easing: 'ease-out' }],
      [ON + 420, { opacity: 0, scale: '1 1' }],
      [OFF + 130, { opacity: 0, scale: '1 1' }],
      [OFF + 170, { opacity: 1, scale: '1 1', easing: GLIDE }],
      [OFF + 400, { opacity: 1, scale: '.02 1', easing: 'ease-in' }],
      [OFF + 620, { opacity: 0, scale: '0 1' }],
    ]);
    add(one('[data-boot]'), [
      [ON + 330, { opacity: 0 }],
      [ON + 430, { opacity: 1 }],
      [ON + 1000, { opacity: 1 }],
      [ON + 1060, { opacity: 0 }],
    ]);
    all('[data-block]').forEach((block, i) =>
      add(
        block,
        again(
          [
            [ON + 460 + i * 80, { opacity: 0 }],
            [ON + 470 + i * 80, { opacity: 1 }],
          ],
          DARK,
        ),
      ),
    );
    add(
      one('[data-screen]'),
      again(
        [
          [ON + 1040, { opacity: 0, easing: 'ease-out' }],
          [ON + 1220, { opacity: 1 }],
        ],
        DARK,
      ),
    );
    add(
      one('[data-tube]'),
      again(
        [
          [OFF, { scale: '1 1', opacity: 1, easing: 'cubic-bezier(.7,0,.8,.5)' }],
          [OFF + 160, { scale: '1 .012', opacity: 1 }],
          [OFF + 180, { scale: '1 .012', opacity: 0 }],
        ],
        DARK,
      ),
    );

    // Each program closes down into its own place on the bar.
    const names = ['clock', 'chart', 'table', 'karaoke'] as const;
    const tasks = all('[data-task]');
    const closing = (name: (typeof names)[number], centre: { x: number; y: number }): Frames => {
      const i = names.indexOf(name);
      const at = CLOSES + (names.length - 1 - i) * EVERY_CLOSE;
      const task = tasks[i] as SVGRectElement;
      const { x, width } = task.getBBox();
      const down = `${x + width / 2 - centre.x}px ${166 - centre.y}px`;
      return [
        [at, { opacity: 1, translate: '0px 0px', scale: '1', easing: 'cubic-bezier(.5,0,.8,.4)' }],
        [at + 260, { opacity: 1 }],
        [at + 340, { opacity: 0, translate: down, scale: '.12' }],
      ];
    };
    tasks.forEach((task, i) => {
      const at = CLOSES + (names.length - 1 - i) * EVERY_CLOSE + 330;
      add(task, [
        ...pop(OPENS[names[i]], '0 1', 300),
        [at, { opacity: 1, scale: '1 1', easing: GLIDE }],
        [at + 200, { opacity: 0, scale: '0 1' }],
      ]);
    });
    (['clock', 'chart', 'table'] as const).forEach((name, i) => {
      const at = OPENS[name];
      add(
        one(`[data-program=${name}]`),
        again(
          [
            [at, { opacity: 0, translate: FRONT[name], scale: '1.5', easing: SPRING }],
            [at + 120, { opacity: 1 }],
            [at + OPENING, { translate: FRONT[name], scale: FRONT_SCALE }],
            [at + SHOWN, { translate: FRONT[name], scale: FRONT_SCALE, easing: GLIDE }],
            [at + SHOWN + 460, { translate: '0px 0px', scale: '1' }],
            ...closing(name, { x: 47.5 + i * 87.5, y: 41 }),
          ],
          DARK,
        ),
      );
    });
    const { clock, chart, table, karaoke } = OPENS;
    const opening = arrive(karaoke, '0px 40px', 600);
    opening[0][1].scale = '1';
    add(one('[data-program=karaoke]'), again([...opening, ...closing('karaoke', { x: 135, y: 118 })], DARK));

    for (const [hand, angle] of [
      ['minute', -360],
      ['hour', -30],
    ] as const)
      add(
        one(`[data-hand=${hand}]`),
        again(
          [
            [clock + 180, { rotate: `${angle}deg`, easing: GLIDE }],
            [clock + 780, { rotate: '0deg' }],
          ],
          DARK,
        ),
      );
    add(
      one('[data-card]'),
      again(
        [
          [clock + 300, { translate: '0 -5px', easing: GLIDE }],
          [clock + 520, { translate: '0 9px', easing: SPRING }],
          [clock + 780, { translate: '0 0' }],
        ],
        DARK,
      ),
    );
    add(one('[data-stamp]'), again(pop(clock + 590, '1.8', 280), DARK));
    all('[data-bar]').forEach((bar, i) =>
      add(
        bar,
        again(
          [
            [chart + 180 + i * 85, { scale: '1 0', easing: SPRING }],
            [chart + 580 + i * 85, { scale: '1 1' }],
          ],
          DARK,
        ),
      ),
    );
    all('[data-cell]').forEach((cell, i) =>
      add(
        cell,
        again(
          [
            [table + 200 + i * 52, { scale: '0 1', easing: 'steps(5)' }],
            [table + 320 + i * 52, { scale: '1 1' }],
          ],
          DARK,
        ),
      ),
    );

    // The ball hops from word to word, and each word lights up under it.
    const words = all('[data-word]');
    const ball = one('[data-ball]');
    const zoom = (ball as SVGGraphicsElement).getScreenCTM()!.a;
    const across: Frames = [];
    const hops: Frames = [];
    words.forEach((word, i) => {
      const at = SINGS + i * WORD;
      const x = `${gap(word, ball).x / zoom}px`;
      across.push([at, { translate: x }], [at + WORD * 0.25, { translate: x, easing: 'ease-in-out' }]);
      hops.push(
        [at, { translate: '0 5px', easing: 'cubic-bezier(.2,.6,.4,1)' }],
        [at + WORD / 2, { translate: '0 -6px', easing: 'cubic-bezier(.6,0,.8,.4)' }],
      );
      add(
        word,
        again(
          [
            [at - 20, { fill: '#6b665f' }],
            [at + 110, { fill: '#ece9e4' }],
          ],
          DARK,
        ),
      );
    });
    const sung = SINGS + words.length * WORD;
    // It ends in the middle, over the whole line.
    across.push([sung, { translate: '0px' }]);
    hops.push([sung, { translate: '0 0' }]);
    add(one('[data-ball-across]'), again(across, DARK));
    add(ball, again([[karaoke, { opacity: 0, translate: '0 5px' }], [SINGS - 100, { opacity: 1 }], ...hops], DARK));

    // In from the right, on with the computer, and back to where there is room to sing. Later the same way out.
    const singer = one('[data-person=singer]');
    const LEAVES = OFF + 450;
    walk(stage, singer, OUTSIDE, [
      { at: 250, time: 1150, to: BUTTON, face: 1 },
      { at: ON + 350, time: 800, to: '0px 0', face: -1 },
      // Only turns to face the screen again.
      { at: ON + 1450, time: 1, to: '0px 0', face: 1 },
      { at: OFF - 1150, time: 800, to: BUTTON, face: 1 },
      { at: LEAVES, time: 1250, to: OUTSIDE, face: -1 },
    ]);
    const press = (at: number): Frames => [
      [at - 300, { rotate: '0deg', easing: GLIDE }],
      [at, { rotate: '-118deg', easing: 'ease-out' }],
      [at + 90, { rotate: '-112deg', easing: GLIDE }],
      [at + 340, { rotate: '0deg' }],
    ];
    const raise = karaoke + 100;
    const lower = CLOSES + 50;
    add(one('[data-arm]', singer), [
      ...press(ON),
      [raise, { rotate: '0deg', easing: GLIDE }],
      [raise + 500, { rotate: '-38deg' }],
      [lower, { rotate: '-38deg', easing: GLIDE }],
      [lower + 420, { rotate: '0deg' }],
      ...press(OFF),
    ]);
    add(one('[data-fore]', singer), [
      [raise, { rotate: '-8deg', easing: GLIDE }],
      [raise + 550, { rotate: '-122deg' }],
      [lower, { rotate: '-122deg', easing: GLIDE }],
      [lower + 420, { rotate: '-8deg' }],
    ]);
    add(one('[data-mic]', singer), [
      ...pop(raise - 50, '0', 300),
      [lower + 260, { opacity: 1, scale: '1', easing: 'ease-in' }],
      [lower + 420, { opacity: 0, scale: '0' }],
    ]);
    const sway: Frames = [[SINGS - 100, { rotate: '0deg', easing: 'ease-in-out' }]];
    const beat: Frames = [];
    const nod: Frames = [[SINGS - 100, { rotate: '0deg', easing: 'ease-in-out' }]];
    // The tune goes on for a while after the words.
    for (let at = SINGS, side = 1; at < CLOSES - WORD; at += WORD, side = -side) {
      sway.push([at + WORD / 2, { rotate: `${side * 4}deg`, easing: 'ease-in-out' }]);
      nod.push([at + WORD / 2, { rotate: `${side * -8 - 6}deg`, easing: 'ease-in-out' }]);
      beat.push([at, { scale: '1', easing: SETTLE }], [at + 70, { scale: '1.05', easing: 'ease-out' }]);
    }
    sway.push([CLOSES, { rotate: '0deg' }]);
    nod.push([CLOSES, { rotate: '0deg' }]);
    beat.push([CLOSES, { scale: '1' }]);
    add(one('[data-body]', singer), sway);
    add(one('[data-head]', singer), nod);
    add(one('[data-speaker]'), beat);
    all('[data-note]').forEach((note, i) => {
      const at = SINGS + 120 + i * 480;
      const away = CLOSES - 100 + i * 90;
      add(note, [
        [at, { opacity: 0, translate: '0px 46px', rotate: '-24deg', scale: '.4', easing: SETTLE }],
        [at + 160, { opacity: 1 }],
        [at + 620, { translate: '0px 6px', rotate: '10deg', scale: '1', easing: 'ease-in-out' }],
        [at + 1100, { translate: '0px 0px', rotate: '0deg', easing: 'ease-in-out' }],
        [at + 1900, { translate: '0px 5px', rotate: '-7deg', easing: 'ease-in-out' }],
        [at + 2700, { translate: '0px -2px', rotate: '5deg', easing: 'ease-in-out' }],
        // The last of them float off.
        [away, { opacity: 1, translate: '0px 0px', rotate: '0deg', scale: '1', easing: 'ease-in' }],
        [away + 500, { opacity: 0, translate: '6px -40px', rotate: '14deg', scale: '.7' }],
      ]);
    });
  },
};
