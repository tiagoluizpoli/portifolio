// What moves in the examples of a web product. The examples player looks them up by `data-scene`.
import { type Add, FLIGHT, SCENES } from '../../examples-player';
import { PRESS, RISE, THRICE, arrive, become, button, buzz, during, every, point, show } from './moves';

// A customer picks what, when and at what time; the visit shows up in the week and its hour is struck off.
SCENES.book = {
  length: 11_000,
  frames(find, add) {
    const SERVICE = 1600;
    const DAY = 2600;
    const TIME = 3900;
    const BOOK = 5000;
    const service = find('[data-service="1"]');
    const day = find('[data-day="4"]');
    const time = find('[data-time="14:30"]');
    const press = find('[data-press]');
    point(add, find('[data-finger]'), [
      [service, SERVICE],
      [day, DAY],
      [time, TIME],
      [press, BOOK],
    ]);
    become(add, service, find('[data-service="0"]'), SERVICE);
    become(add, day, find('[data-day="3"]'), DAY);
    const { backgroundColor, color } = getComputedStyle(find('[data-time="10:30"]'));
    const free = { backgroundColor, color, textDecorationColor: 'transparent' };
    const plum = getComputedStyle(service);
    const picked = { ...free, backgroundColor: plum.backgroundColor, color: plum.color };
    const struck = getComputedStyle(time);
    add(time, [
      [TIME, free],
      [TIME + 200, picked],
      [BOOK + 250, picked],
      [BOOK + 600, { backgroundColor: struck.backgroundColor, color: struck.color, textDecorationColor: struck.color }],
    ]);
    add(press, [
      [500, { opacity: 0, scale: 1 }],
      [850, { opacity: 0.3, scale: 1 }],
      [TIME, { opacity: 0.3, scale: 1 }],
      [TIME + 250, { opacity: 1, scale: 1 }],
      [BOOK - PRESS, { opacity: 1, scale: 1 }],
      [BOOK, { opacity: 1, scale: 0.97 }],
      [BOOK + PRESS, { opacity: 1, scale: 1 }],
      [BOOK + 450, { opacity: 0, scale: 1 }],
    ]);
    arrive(add, find('[data-new]'), BOOK + 500);
  },
};

// The order is dragged to the last stage, and the customer's phone buzzes with the news.
SCENES.orders = {
  length: 10_000,
  frames(find, add) {
    const GRAB = 2100;
    const DROP = 3700;
    const NEWS = 4300;
    const card = find('[data-moved]');
    const pointer = find('[data-pointer]');
    const to = card.getBoundingClientRect();
    const from = find('[data-column="1"]').getBoundingClientRect();
    const own = find('[data-column="2"]').getBoundingClientRect();
    const x = from.left - own.left;
    const start = `${x}px 0`;
    const half = `${x * 0.45}px -${to.height * 0.09}px`;
    const flat = '0 0 0 0 #0000';
    const lifted = '0 24px 34px -12px #000c';
    add(card, [
      [660, { opacity: 0, translate: start, rotate: '0deg', scale: 1, boxShadow: flat, zIndex: 1 }],
      [1010, { opacity: 1, translate: start, rotate: '0deg', scale: 1, boxShadow: flat, zIndex: 1 }],
      [GRAB, { opacity: 1, translate: start, rotate: '0deg', scale: 1, boxShadow: flat, zIndex: 1 }],
      [
        GRAB + 220,
        { opacity: 1, translate: start, rotate: '-2deg', scale: 1.04, boxShadow: lifted, zIndex: 1, easing: 'ease-in' },
      ],
      [
        2900,
        { opacity: 1, translate: half, rotate: '3deg', scale: 1.04, boxShadow: lifted, zIndex: 1, easing: 'ease-out' },
      ],
      [
        DROP - 120,
        { opacity: 1, translate: '0 0', rotate: '1deg', scale: 1.04, boxShadow: lifted, zIndex: 1, easing: 'ease-out' },
      ],
      [DROP + 160, { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1, boxShadow: flat, zIndex: 1 }],
    ]);
    // The pointer holds the card by its middle all the way.
    const home = pointer.getBoundingClientRect();
    const px = to.left + to.width * 0.6 - home.left;
    const py = to.top + to.height * 0.45 - home.top;
    const at = (dx: number, dy = 0) => `${px + dx}px ${py + dy}px`;
    add(pointer, [
      [GRAB - 750, { opacity: 0, translate: at(x + 60, 90), scale: 1, easing: FLIGHT }],
      [GRAB - 120, { opacity: 1, translate: at(x), scale: 1 }],
      [GRAB, { opacity: 1, translate: at(x), scale: 0.86 }],
      [GRAB + 220, { opacity: 1, translate: at(x), scale: 0.86, easing: 'ease-in' }],
      [2900, { opacity: 1, translate: at(x * 0.45, -to.height * 0.09), scale: 0.86, easing: 'ease-out' }],
      [DROP - 120, { opacity: 1, translate: at(0), scale: 0.86 }],
      [DROP + 60, { opacity: 1, translate: at(0), scale: 1, easing: FLIGHT }],
      [DROP + 700, { opacity: 0, translate: at(30, 50), scale: 1 }],
    ]);
    for (const [i, when] of [
      [1, GRAB + 500],
      [2, DROP],
    ]) {
      add(find(`[data-after="${i}"]`), [
        [when, { opacity: 0 }],
        [when + 200, { opacity: 1 }],
      ]);
      add(find(`[data-before="${i}"]`), [
        [when, { opacity: 1 }],
        [when + 200, { opacity: 0 }],
      ]);
    }

    buzz(add, find('.handset'), NEWS);
    add(find('[data-working]'), [
      [500, { opacity: 0, translate: '0 0' }],
      [850, { opacity: 1, translate: '0 0' }],
      [NEWS + 200, { opacity: 1, translate: '0 0', easing: FLIGHT }],
      [NEWS + 650, { opacity: 0, translate: '0 -100%' }],
    ]);
    add(find('[data-ready]'), [
      [NEWS + 300, { opacity: 0, translate: '0 100%', easing: 'cubic-bezier(.16,1,.3,1)' }],
      [NEWS + 1000, { opacity: 1, translate: '0 0' }],
    ]);
    add(find('[data-line="1"]'), [
      [NEWS + 500, { scale: '1 0', easing: FLIGHT }],
      [NEWS + 1000, { scale: '1 1' }],
    ]);
    const dot = find('[data-dot="2"]');
    add(dot, [
      [NEWS + 950, { backgroundColor: '#cfd4d3', scale: 1 }],
      [NEWS + 1080, { backgroundColor: getComputedStyle(dot).backgroundColor, scale: 1.3 }],
      [NEWS + 1350, { backgroundColor: getComputedStyle(dot).backgroundColor, scale: 1 }],
    ]);
    add(find('[data-done="2"]'), [
      [NEWS + 980, { opacity: 0 }],
      [NEWS + 1100, { opacity: 1 }],
    ]);
    add(find('[data-when="2"]'), [
      [NEWS + 1050, { opacity: 0 }],
      [NEWS + 1350, { opacity: 1 }],
    ]);
  },
};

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
    // Until then the phone shows what is being sold.
    add(find('[data-sales]'), [
      [600, { opacity: 0 }],
      [950, { opacity: 1 }],
      [ALERT - 50, { opacity: 1 }],
      [ALERT + 150, { opacity: 0 }],
    ]);
    SALES.forEach((at, i) => during(add, find(`[data-sale="${i + 2}"]`), at));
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
    for (const news of every(find, '[data-after="1"], [data-after="2"]')) show(add, news, NEWS);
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
