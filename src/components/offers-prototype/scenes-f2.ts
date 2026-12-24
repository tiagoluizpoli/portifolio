// How layout F's second round of examples plays; the helpers are in scenes-f.ts.
import { type Add, FLIGHT, SCENES, beam } from '../../examples-player';
import { POP, PRESS, RISE, button, buzz, dots, grow, land, point, press } from './scenes-f';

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

/** A line of text is typed, letter by letter. */
function type(add: Add, text: HTMLElement, from: number, took: number) {
  add(text, [
    [from, { clipPath: 'inset(-10% 100% -10% 0)', easing: `steps(${text.textContent!.length})` }],
    [from + took, { clipPath: 'inset(-10% 0% -10% 0)' }],
  ]);
}

/** Something that was there gives way to what it became. */
function swap(add: Add, old: Element, fresh: Element, at: number, since = 700) {
  add(old, [
    [since, { opacity: 0 }],
    [since + 350, { opacity: 1 }],
    [at, { opacity: 1 }],
    [at + 200, { opacity: 0 }],
  ]);
  show(add, fresh, at);
}

// A new price is typed and a pizza is switched off; each reaches the customer's menu a moment later.
SCENES.menu = {
  length: 10_500,
  frames(find, add) {
    const FIELD = 1900;
    const SWITCH = 5300;
    const LAG = 550;
    const saved = FIELD + 1500;
    point(
      add,
      find('[data-pointer]'),
      [
        [find('[data-field]'), FIELD],
        [find('[data-switch]'), SWITCH],
      ],
      true,
    );
    add(find('[data-ring]'), [
      [FIELD, { opacity: 0 }],
      [FIELD + 100, { opacity: 1 }],
      [saved, { opacity: 1 }],
      [saved + 200, { opacity: 0 }],
    ]);
    add(find('[data-old]'), [
      [600, { opacity: 0 }],
      [950, { opacity: 1 }],
      [FIELD + 499, { opacity: 1 }],
      [FIELD + 500, { opacity: 0 }],
    ]);
    type(add, find('[data-new]'), FIELD + 650, 500);
    swap(add, find('[data-before="1"]'), find('[data-after="1"]'), saved + LAG);
    add(find('[data-lit]'), [
      [saved + LAG - 100, { opacity: 0 }],
      [saved + LAG + 150, { opacity: 1 }],
      [saved + LAG + 900, { opacity: 1 }],
      [saved + LAG + 1500, { opacity: 0 }],
    ]);
    const track = find('[data-switch]');
    add(track, [
      [SWITCH, { backgroundColor: '#2c7a4b' }],
      [SWITCH + 250, { backgroundColor: getComputedStyle(track).backgroundColor }],
    ]);
    add(find('[data-knob]'), [
      [SWITCH, { translate: '1.1em 0', easing: RISE }],
      [SWITCH + 350, { translate: '0 0' }],
    ]);
    swap(add, find('[data-on]'), find('[data-off]'), SWITCH + 50);
    swap(add, find('[data-before="3"]'), find('[data-after="3"]'), SWITCH + LAG);
    add(find('[data-dim]'), [
      [SWITCH + LAG, { opacity: 1, filter: 'grayscale(0)' }],
      [SWITCH + LAG + 500, { opacity: 0.35, filter: 'grayscale(1)' }],
    ]);
    const name = find('[data-name]');
    add(name, [
      [SWITCH + LAG, { color: '#f8f3ef' }],
      [SWITCH + LAG + 500, { color: getComputedStyle(name).color }],
    ]);
  },
};

// A name goes in, the place is saved, and the ticket slides onto the phone.
SCENES.event = {
  length: 10_500,
  frames(find, add) {
    const FIELD = 2000;
    const JOIN = 4500;
    const ARRIVES = 5500;
    const press = find('[data-press]');
    point(
      add,
      find('[data-pointer]'),
      [
        [find('[data-field]'), FIELD],
        [press, JOIN],
      ],
      true,
    );
    add(find('[data-ring]'), [
      [FIELD, { opacity: 0 }],
      [FIELD + 100, { opacity: 1 }],
      [JOIN - 500, { opacity: 1 }],
      [JOIN - 300, { opacity: 0 }],
    ]);
    type(add, find('[data-typed]'), FIELD + 400, 900);
    button(add, press, 900, JOIN);
    buzz(add, find('.handset'), ARRIVES);
    add(find('[data-ticket]'), [
      [ARRIVES + 100, { translate: '0 115%', easing: RISE }],
      [ARRIVES + 1200, { translate: '0 0' }],
    ]);
  },
};

// Filter by filter the homes that don't fit go and the others grow into the room they leave, on both screens, until the
// last one opens.
SCENES.homes = {
  length: 11_500,
  frames(find, add) {
    const CLICKS = [1900, 3300, 4700];
    const OPEN = 5700;
    const MOVE = 700;
    // Which homes are left after each filter, placed so that none crosses another on its way.
    const left = [[0, 1, 2, 3, 4, 5], [0, 3, 2], [0, 3], [3]];
    const screens = [
      { screen: '.window', across: [3, 3, 2, 1] },
      { screen: '.handset', across: [2, 1, 1, 1] },
    ].filter(({ screen }) => find(screen).offsetWidth);
    const [{ screen: used }] = screens;
    const alone = screens.length === 1;
    point(
      add,
      find(alone ? '[data-finger]' : '[data-pointer]'),
      CLICKS.map((at, i): [HTMLElement, number] => [find(`${used} [data-filter="${i}"]`), at]),
      !alone,
    );
    screens.forEach(({ screen, across }, s) => {
      const lag = s * 150;
      const homes = every(find, `${screen} [data-home]`);
      const cells = homes.map((home) => home.getBoundingClientRect());
      const gap = cells[1].left - cells[0].right;
      const [{ left: x, top: y }, { right, bottom }] = [cells[0], cells[cells.length - 1]];
      /** Where a home is among those left, which always fill the page. */
      const at = (home: number, step: number) => {
        const cell = left[step].indexOf(home);
        const columns = across[step];
        const rows = Math.ceil(left[step].length / columns);
        const width = (right - x - gap * (columns - 1)) / columns;
        const height = (bottom - y - gap * (rows - 1)) / rows;
        const toX = x + (cell % columns) * (width + gap) - cells[home].left;
        const toY = y + Math.floor(cell / columns) * (height + gap) - cells[home].top;
        return { translate: `${toX}px ${toY}px`, width: `${width}px`, height: `${height}px` };
      };
      homes.forEach((home, i) => {
        const from = 550 + i * 60 + lag;
        const place = at(i, 0);
        const steps: Parameters<Add>[1] = [
          [from, { ...place, opacity: 0, scale: 1 }],
          [from + 350, { ...place, opacity: 1, scale: 1 }],
        ];
        const gone = left.findIndex((homesLeft) => !homesLeft.includes(i));
        CLICKS.forEach((click, step) => {
          const start = click + 100 + lag;
          if (gone > 0 && gone <= step) return;
          const before = { ...at(i, step), scale: 1 };
          if (gone === step + 1)
            steps.push(
              [start, { ...before, opacity: 1, easing: 'ease-out' }],
              [start + 200, { ...before, opacity: 0, scale: 0.94 }],
            );
          else
            steps.push(
              [start, { ...before, opacity: 1, easing: FLIGHT }],
              [start + MOVE, { ...at(i, step + 1), opacity: 1, scale: 1 }],
            );
        });
        if (gone < 0) {
          const last = { ...at(i, CLICKS.length), scale: 1 };
          steps.push([OPEN + lag + 120, { ...last, opacity: 1 }], [OPEN + lag + 320, { ...last, opacity: 0 }]);
        }
        add(home, steps);
      });
      CLICKS.forEach((click, i) => {
        const filter = find(`${screen} [data-filter="${i}"]`);
        const { backgroundColor, color } = getComputedStyle(filter);
        add(filter, [
          [click + lag, { backgroundColor: '#ffffff', color: '#1a2732' }],
          [click + lag + 200, { backgroundColor, color }],
        ]);
      });
      const times = [700, ...CLICKS.map((click) => click + 150 + lag)];
      times.forEach((time, i) => during(add, find(`${screen} [data-count="${i}"]`), time, times[i + 1]));
      // The photo of the last home, by now as wide as the page, makes room for what there is to know about it.
      const words = homes[0].querySelector('p')!.offsetHeight;
      land(add, find(`${screen} [data-land]`), new DOMRect(x, y, right - x, bottom - y - words), OPEN + lag, 900);
      add(find(`${screen} [data-details]`), [
        [OPEN + 600 + lag, { opacity: 0, translate: '0 1em', easing: RISE }],
        [OPEN + 1250 + lag, { opacity: 1, translate: '0 0' }],
      ]);
    });
  },
};

/** Words lift off from `source` and land in their own place, as they will look there. */
function carry(add: Add, words: HTMLElement, source: HTMLElement, at: number, took = 900) {
  const from = source.getBoundingClientRect();
  const to = words.getBoundingClientRect();
  const size = (element: HTMLElement) => Number.parseFloat(getComputedStyle(element).fontSize);
  const translate = `${from.left - to.left}px ${from.top - to.top}px`;
  const scale = size(source) / size(words);
  const { color } = getComputedStyle(words);
  const start = getComputedStyle(source).color;
  add(words, [
    [at, { opacity: 0, translate, scale, color: start }],
    [at + 150, { opacity: 1, translate, scale, color: start, easing: FLIGHT }],
    [at + took, { opacity: 1, translate: '0 0', scale: 1, color }],
  ]);
}

// The messages are read from the top; each goes to its subject, and the one that can't wait goes last, on its own.
SCENES.inbox = {
  length: 10_500,
  frames(find, add) {
    const READ = 1700;
    const EACH = 420;
    const URGENT = 4900;
    const HOT = 2;
    for (const words of every(find, '[data-to]')) {
      const i = Number(words.dataset.to);
      const at = READ + i * EACH;
      const seen = find(`[data-seen="${i}"]`);
      add(seen, [
        [at - 100, { opacity: 0 }],
        [at + 100, { opacity: 1 }],
        [at + 700, { opacity: 1 }],
        [at + 1000, { opacity: 0 }],
      ]);
      carry(add, words, find(`[data-from="${i}"]`), i === HOT ? URGENT : at + 150, i === HOT ? 1100 : 900);
      if (i !== HOT) show(add, find(`[data-whose="${i}"]`), at + 950);
    }
    show(add, find('[data-hot]'), READ + HOT * EACH + 100);
    const card = find('[data-card]');
    add(card, [
      [URGENT + 500, { backgroundColor: '#e2dbd6', easing: RISE }],
      [URGENT + 1200, { backgroundColor: getComputedStyle(card).backgroundColor }],
    ]);
    for (const late of every(find, '[data-late]')) show(add, late, URGENT + 1000, 400);
  },
};

// The photo is looked over, what is seen on it is named, the product is written, and a person approves it.
SCENES.product = {
  length: 11_500,
  frames(find, add) {
    const LOOK = 1200;
    const TOOK = 1900;
    beam(add, find('[data-beam]'), LOOK, LOOK + TOOK);
    [0.35, 0.68, 0.86].forEach((depth, i) => {
      const at = LOOK + TOOK * depth;
      add(find(`[data-seen="${i}"]`), [
        [at, { scale: 0, easing: POP }],
        [at + 380, { scale: 1 }],
      ]);
    });
    dots(add, find('[data-dots]'), LOOK, 3250);
    grow(add, find('[data-grow]'), '7em', 3050);
    during(add, find('[data-name]'), 3250);
    press(add, find('[data-approve]'), find('[data-pointer]'), 6300, 7700);
  },
};
