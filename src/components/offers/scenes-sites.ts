// What moves in the examples of a website. The examples player looks them up by `data-scene`.
import { type Add, FLIGHT, SCENES } from '../../examples-player';
import { POP, PRESS, RISE, arrive, button, buzz, during, every, land, point, swap, type } from './moves';

// An outline is drawn and turns into the finished site on both screens; then a visitor writes, and the owner gets it.
SCENES.site = {
  length: 13_000,
  frames(find, add) {
    const DRAWN = 450;
    const SEND = 7900;
    const all = (selector: string) => [...find('.ex').querySelectorAll<HTMLElement>(selector)];
    const later = (element: Element) => (element.closest('.handset') ? 220 : 0);
    // Lines of the outline are drawn one by one, and each goes as its part of the page comes.
    const drawn = { '.window': 0, '.handset': 0 };
    for (const wire of all('[data-wire]')) {
      const screen = wire.closest('.handset') ? '.handset' : '.window';
      const at = DRAWN + drawn[screen]++ * 80;
      const gone = Number(wire.dataset.wire) + later(wire);
      add(wire, [
        [at, { opacity: 0, clipPath: 'inset(0 100% 0 0)', easing: RISE }],
        [at + 500, { opacity: 1, clipPath: 'inset(0 0% 0 0)' }],
        [gone, { opacity: 1, clipPath: 'inset(0 0% 0 0)' }],
        [gone + 260, { opacity: 0, clipPath: 'inset(0 0% 0 0)' }],
      ]);
    }
    for (const sheet of all('[data-sheet]')) {
      const { backgroundColor } = getComputedStyle(sheet);
      add(sheet, [
        // The browser's page is over a white window, and must not hide what it is turning from.
        [
          2500 + later(sheet),
          { backgroundColor: sheet.matches('.handset') ? '#ffffff' : '#ffffff00', easing: 'ease-in-out' },
        ],
        [3500 + later(sheet), { backgroundColor }],
      ]);
    }
    all('[data-rise]').forEach((word, i) => {
      const at = 1900 + later(word) + i * 55;
      add(word, [
        [at, { clipPath: 'inset(0 0 100% 0)', translate: '0 60%', easing: RISE }],
        [at + 800, { clipPath: 'inset(-10% -10% -20% -10%)', translate: '0 0' }],
      ]);
    });
    // The photo rises inside its frame, and the frame opens to the edges.
    for (const photo of all('[data-open]')) {
      const at = 2500 + later(photo);
      add(photo, [
        [at, { clipPath: 'inset(94% 6% 6% 6% round 10px)', easing: FLIGHT }],
        [at + 750, { clipPath: 'inset(6% 6% 6% 6% round 10px)', easing: FLIGHT }],
        [at + 1450, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }],
      ]);
      add(photo.firstElementChild!, [
        [at, { scale: 1.18, easing: RISE }],
        [at + 2200, { scale: 1 }],
      ]);
    }
    const press = find('[data-press]');
    point(add, find('[data-finger]'), [
      [find('[data-message]'), 5300],
      [press, SEND],
    ]);
    button(add, press, 3700, SEND);
    arrive(add, find('[data-new]'), SEND + 500);
  },
};

// A lamp goes from the shelf to the cart and is paid for, and the shop's phone gets the order.
SCENES.shop = {
  length: 11_500,
  frames(find, add) {
    const ADD = 2000;
    const PAY = 5300;
    const ORDER = 6300;
    const plus = find('[data-add]');
    const press = find('[data-press]');
    point(
      add,
      find('[data-pointer]'),
      [
        [plus, ADD],
        [press, PAY],
      ],
      true,
    );
    add(plus, [
      [ADD - PRESS, { scale: 1 }],
      [ADD, { scale: 0.86, easing: POP }],
      [ADD + 260, { scale: 1 }],
    ]);
    add(find('[data-drawer]'), [
      [ADD + 100, { translate: '104% 0', easing: RISE }],
      [ADD + 900, { translate: '0 0' }],
    ]);
    land(add, find('[data-land]'), find('[data-chosen]').getBoundingClientRect(), ADD + 60, 1050);
    add(find('[data-badge]'), [
      [ADD + 900, { scale: 0, easing: POP }],
      [ADD + 1250, { scale: 1 }],
    ]);
    button(add, press, 3500, PAY);
    add(find('[data-method]'), [
      [3300, { opacity: 0 }],
      [3650, { opacity: 1 }],
      [PAY + 300, { opacity: 1 }],
      [PAY + 600, { opacity: Number(getComputedStyle(find('[data-method]')).opacity) }],
    ]);
    // The number goes once it is paid, as it couldn't be read on the faded card. Pix has none.
    const digits = find('[data-digits]') as HTMLElement | null;
    if (digits)
      add(digits, [
        [PAY + 300, { opacity: 1 }],
        [PAY + 600, { opacity: 0 }],
      ]);
    add(find('[data-paid]'), [
      [PAY + 380, { scale: 0, easing: POP }],
      [PAY + 780, { scale: 1 }],
    ]);
    // The new order drops in at the top of the list and the older ones make room.
    const fresh = find('[data-fresh]');
    const older = find('[data-older]');
    const up = fresh.getBoundingClientRect().top - older.getBoundingClientRect().top;
    buzz(add, find('.handset'), ORDER);
    add(older, [
      [ORDER, { translate: `0 ${up}px`, easing: FLIGHT }],
      [ORDER + 650, { translate: '0 0' }],
    ]);
    add(fresh, [
      [ORDER + 380, { opacity: 0, translate: '0 -40%', scale: 0.94, easing: RISE }],
      [ORDER + 1300, { opacity: 1, translate: '0 0', scale: 1 }],
    ]);
  },
};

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
    type(add, find('[data-filled-name]'), FIELD + 400, 900);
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
