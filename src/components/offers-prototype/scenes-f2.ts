// How layout F's second round of examples plays; the helpers are in scenes-f.ts.
import { type Add, SCENES } from '../../examples-player';
import { PRESS, RISE, button, buzz, point } from './scenes-f';

const every = (find: (selector: string) => HTMLElement, selector: string) => [
  ...find('.ex, .ai-scene').querySelectorAll<HTMLElement>(selector),
];

/** Fades something in, or out, at a time. */
function show(add: Add, element: Element, at: number, took = 250) {
  add(element, [
    [at, { opacity: 0 }],
    [at + took, { opacity: 1 }],
  ]);
}

/** One of several texts in the same place: there from `from` until `to`. */
function during(add: Add, element: Element, from: number, to?: number) {
  const steps: Parameters<Add>[1] = [
    [from, { opacity: 0, translate: '0 35%', easing: RISE }],
    [from + 260, { opacity: 1, translate: '0 0' }],
  ];
  if (to) steps.push([to - 1, { opacity: 1, translate: '0 0' }], [to, { opacity: 0, translate: '0 0' }]);
  add(element, steps);
}

// Three rooms are picked on the plan and painted on both screens; the total follows, and the approval reaches the office.
SCENES.quote = {
  length: 11_000,
  frames(find, add) {
    const APPROVE = 5500;
    const NEWS = 6100;
    const picks: [string, number][] = [
      ['living', 1700],
      ['bedroom', 2800],
      ['kitchen', 3900],
    ];
    const press = find('[data-press]');
    point(add, find('[data-finger]'), [
      ...picks.map(([room, at]): [HTMLElement, number] => [find(`[data-paint="${room}"]`), at]),
      [press, APPROVE],
    ]);
    for (const [room, at] of picks) {
      for (const wall of every(find, `[data-paint="${room}"]`))
        add(wall, [
          [at, { clipPath: 'inset(0 100% 0 0)', easing: RISE }],
          [at + 700, { clipPath: 'inset(0 0% 0 0)' }],
        ]);
      for (const line of every(find, `[data-line="${room}"]`))
        add(line, [
          [at + 120, { opacity: 0, translate: '0 8px', easing: RISE }],
          [at + 600, { opacity: 1, translate: '0 0' }],
        ]);
    }
    const times = [450, ...picks.map(([, at]) => at + 150)];
    for (const total of every(find, '[data-total]')) {
      const step = Number(total.dataset.total);
      during(add, total, times[step], times[step + 1]);
    }
    button(add, press, 4300, APPROVE);
    show(add, find('[data-after]'), NEWS);
    add(find('[data-waitbox]'), [
      [NEWS, { opacity: 1, translate: '0 0', easing: RISE }],
      [NEWS + 600, { opacity: 1, translate: '101% 0' }],
    ]);
    add(find('[data-waiting]'), [
      [600, { opacity: 0 }],
      [900, { opacity: 1 }],
      [NEWS, { opacity: 1 }],
      [NEWS + 150, { opacity: 0 }],
    ]);
    show(add, find('[data-done]'), NEWS + 200, 400);
  },
};

const THRICE = 3;

// Hydrangeas sell until they are below the minimum; the phone has the order ready, and what is coming shows once sent.
SCENES.stock = {
  length: 10_500,
  frames(find, add) {
    const SALES = [1700, 2700];
    const ALERT = 3300;
    const CONFIRM = 6000;
    const press = find('[data-press]');
    const start = [82, 26, 62, 72, 52];
    const clip = (level: number) => ({ clipPath: `inset(${100 - level}% 0 0 0)` });
    // They all fill up to what there is; then the low one goes down, sale by sale.
    start.forEach((level, i) => {
      const steps: Parameters<Add>[1] = [
        [500 + i * 60, { ...clip(0), easing: RISE }],
        [1500, clip(level)],
      ];
      if (i === 1)
        steps.push(
          [SALES[0], { ...clip(level), easing: RISE }],
          [SALES[0] + 600, clip(21)],
          [SALES[1], { ...clip(21), easing: RISE }],
          [SALES[1] + 600, clip(13)],
        );
      add(find(`[data-level="${i}"]`), steps);
    });
    const times = [450, ...SALES];
    for (let i = 0; i < THRICE; i++) during(add, find(`[data-count="${i}"]`), times[i], times[i + 1]);
    buzz(add, find('.handset'), ALERT);
    add(find('[data-alert]'), [
      [ALERT + 100, { opacity: 0, translate: '0 1.5em', easing: RISE }],
      [ALERT + 800, { opacity: 1, translate: '0 0' }],
    ]);
    button(add, press, 4100, CONFIRM);
    point(add, find('[data-finger]'), [[press, CONFIRM]]);
    add(find('[data-coming]'), [
      [CONFIRM + 600, { ...clip(13), easing: RISE }],
      [CONFIRM + 1700, clip(78)],
    ]);
    add(find('[data-minimum]'), [
      [SALES[1] + 200, { opacity: 0 }],
      [SALES[1] + 500, { opacity: 1 }],
      [CONFIRM + 500, { opacity: 1 }],
      [CONFIRM + 700, { opacity: 0 }],
    ]);
    show(add, find('[data-arrives]'), CONFIRM + 1100, 400);
  },
};

// The visit is marked as done; the map and the office's list say so while the van drives to the next corner.
SCENES.visit = {
  length: 11_000,
  frames(find, add) {
    const DONE = 3200;
    const NEWS = 3700;
    const DRIVE = 4600;
    const TURN = 6900;
    const press = find('[data-press]');
    point(add, find('[data-finger]'), [[press, DONE]]);
    add(press, [
      [DONE - PRESS, { scale: 1 }],
      [DONE, { scale: 0.96 }],
      [DONE + PRESS, { scale: 1 }],
    ]);
    add(find('[data-card="1"]'), [
      [600, { opacity: 0, translate: '0 0', visibility: 'inherit' }],
      [950, { opacity: 1, translate: '0 0' }],
      [DONE + 350, { opacity: 1, translate: '0 0', easing: RISE }],
      [DONE + 1100, { opacity: 1, translate: '-101% 0' }],
      [DONE + 1101, { opacity: 0, translate: '-101% 0' }],
    ]);
    add(find('[data-card="2"]'), [
      [DONE + 350, { translate: '101% 0', easing: RISE }],
      [DONE + 1100, { translate: '0 0' }],
    ]);
    for (const news of every(find, '[data-after="1"], [data-after="2"], [data-part="c2"]')) show(add, news, NEWS);
    for (const old of every(find, '[data-before], [data-was]'))
      add(old, [
        [600, { opacity: 0 }],
        [950, { opacity: 1 }],
        [NEWS, { opacity: 1 }],
        [NEWS + 200, { opacity: 0 }],
      ]);
    const way = (part: number) => ({ strokeDashoffset: `${1 - part}` });
    // The way is 370 units long: 180 to the visit it starts at, and the van stops 22 before the next one.
    add(find('[data-way]'), [
      [DRIVE, { ...way(0.486), easing: 'ease-in' }],
      [TURN, { ...way(0.75), easing: 'ease-out' }],
    ]);
    add(find('[data-drive]'), [
      [600, { opacity: 0, translate: '0px 0px' }],
      [950, { opacity: 1, translate: '0px 0px' }],
      [DRIVE, { opacity: 1, translate: '0px 0px', easing: 'ease-in-out' }],
      [TURN, { opacity: 1, translate: '98px 0px' }],
    ]);
  },
};
