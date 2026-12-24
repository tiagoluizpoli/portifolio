// How layout F's own AI scenes play; the player looks them up by `data-play`.
import { type Add, FLIGHT, SCENES, beam, fly, mark, receive } from '../../examples-player';

/** Dots that come up one after the other for as long as something is awaited. */
export function dots(add: Add, element: HTMLElement, from: number, to: number) {
  add(element, [
    [from, { opacity: 0 }],
    [from + 150, { opacity: 1 }],
    [to - 120, { opacity: 1 }],
    [to, { opacity: 0 }],
  ]);
  [...element.children].forEach((dot, i) => {
    const steps: Parameters<Add>[1] = [];
    for (let at = from + i * 130; at < to; at += 700)
      steps.push([at, { translate: '0 0' }], [at + 170, { translate: '0 -45%' }], [at + 340, { translate: '0 0' }]);
    add(dot, steps);
  });
}

/** A sheet is only as tall as its first lines until what it waits for comes. */
export function grow(add: Add, sheet: HTMLElement, from: string, at: number) {
  add(sheet, [
    [at, { height: from, easing: FLIGHT }],
    [at + 650, { height: '100%' }],
  ]);
}

/** A person's pointer comes and presses a button that is only there until then. */
export function press(add: Add, button: HTMLElement, pointer: HTMLElement, from: number, click: number) {
  add(button, [
    [from, { opacity: 0, scale: 1 }],
    [from + 250, { opacity: 1, scale: 1 }],
    [click - 120, { opacity: 1, scale: 1 }],
    [click, { opacity: 1, scale: 0.97 }],
    [click + 140, { opacity: 1, scale: 1 }],
    [click + 350, { opacity: 0, scale: 1 }],
  ]);
  add(pointer, [
    [from + 200, { opacity: 0, translate: '90px 46px' }],
    [from + 400, { opacity: 1, translate: '90px 46px', easing: FLIGHT }],
    [click - 120, { opacity: 1, translate: '0 0', scale: 1 }],
    [click, { opacity: 1, translate: '0 0', scale: 0.88 }],
    [click + 140, { opacity: 1, translate: '0 0', scale: 1 }],
    [click + 500, { opacity: 0, translate: '14px 10px' }],
  ]);
}

export const POP = 'cubic-bezier(.2,1.25,.4,1)';
const TRAVEL = 520;
export const PRESS = 140;

/** A finger, or a pointer by its tip, goes to each target and presses it at its time. */
export function point(add: Add, hand: HTMLElement, stops: [target: HTMLElement, at: number][], tip = false) {
  const home = hand.getBoundingClientRect();
  const spots = stops.map(([target, at]) => {
    const box = target.getBoundingClientRect();
    const x = box.left + box.width / 2 - home.left - (tip ? 0 : home.width / 2);
    const y = box.top + box.height / 2 - home.top - (tip ? 0 : home.height / 2);
    return { at, translate: `${x}px ${y}px`, near: `${x + 40}px ${y + 60}px` };
  });
  const [{ at: first, near }] = spots;
  const steps: Parameters<Add>[1] = [
    [first - PRESS - TRAVEL, { opacity: 0, translate: near, scale: 1, easing: FLIGHT }],
  ];
  spots.forEach(({ at, translate }, i) => {
    const next = spots[i + 1];
    steps.push(
      [at - PRESS, { opacity: 1, translate, scale: 1 }],
      [at, { opacity: 1, translate, scale: 0.8 }],
      [at + PRESS, { opacity: 1, translate, scale: 1 }],
      next
        ? [next.at - PRESS - TRAVEL, { opacity: 1, translate, scale: 1, easing: FLIGHT }]
        : [at + 500, { opacity: 0, translate, scale: 1 }],
    );
  });
  add(hand, steps);
}

/** Something that looks like another until `at`, and like itself from then on. */
export function become(add: Add, element: HTMLElement, like: HTMLElement, at: number) {
  const look = (of: HTMLElement) => {
    const { backgroundColor, color } = getComputedStyle(of);
    return { backgroundColor, color };
  };
  add(element, [
    [at, look(like)],
    [at + 200, look(element)],
  ]);
}

/** An empty box lifts off `source`, at its size, and grows into its own place. */
export function land(add: Add, box: HTMLElement, source: DOMRect, at: number, took: number) {
  const to = box.getBoundingClientRect();
  const { borderRadius } = getComputedStyle(box);
  const there = { translate: `${source.left - to.left}px ${source.top - to.top}px` };
  const size = ({ width, height }: DOMRect) => ({ width: `${width}px`, height: `${height}px` });
  add(box, [
    [at, { opacity: 0, ...there, ...size(source), borderRadius }],
    [at + 120, { opacity: 1, ...there, ...size(source), borderRadius, easing: FLIGHT }],
    [at + took, { opacity: 1, translate: '0px 0px', ...size(to), borderRadius }],
  ]);
}

/** A phone shakes for a moment. */
export function buzz(add: Add, phone: HTMLElement, at: number) {
  const shakes = [3, -3, 3, -3, 2, -2].map((x, i): [number, Keyframe] => [at + i * 55, { translate: `${x}px 0` }]);
  add(phone, [[at - 1, { translate: '0 0' }], ...shakes, [at + 330, { translate: '0 0' }]]);
}

/** A button that is there from `from` until it is pressed. */
export function button(add: Add, element: HTMLElement, from: number, press: number) {
  add(element, [
    [from, { opacity: 0, scale: 1 }],
    [from + 350, { opacity: 1, scale: 1 }],
    [press - PRESS, { opacity: 1, scale: 1 }],
    [press, { opacity: 1, scale: 0.97 }],
    [press + PRESS, { opacity: 1, scale: 1 }],
    [press + 400, { opacity: 0, scale: 1 }],
  ]);
}

// A customer picks what, when and at what time; the visit lands in the week and its hour is struck off.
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
    land(add, find('[data-land]'), time.getBoundingClientRect(), BOOK + 250, 1150);
    add(find('[data-carried]'), [
      [BOOK + 250, { opacity: 1 }],
      [BOOK + 1150, { opacity: 1 }],
      [BOOK + 1400, { opacity: 0 }],
    ]);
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
    const from = find('[data-part="c1"]').getBoundingClientRect();
    const own = find('[data-part="c2"]').getBoundingClientRect();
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

export const RISE = 'cubic-bezier(.16,1,.3,1)';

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
    land(add, find('[data-land]'), find('[data-message]').getBoundingClientRect(), SEND + 200, 1100);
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

// The customer writes, the policy is searched, a person approves the draft, and it lands in the chat.
SCENES['reply-f'] = {
  length: 11_500,
  frames(find, add) {
    const ASKED = 1500;
    const CLICK = 6900;
    const ana = find('[data-ana]');
    const sent = find('[data-sent]');
    const draft = find('[data-draft]').getBoundingClientRect();
    const to = sent.getBoundingClientRect();
    // Until the reply comes, the question is the last message, right above the input.
    const lower = `0 ${to.bottom - ana.getBoundingClientRect().bottom}px`;
    dots(add, find('[data-ana] [data-dots]'), 750, ASKED);
    add(find('[data-message]'), [
      [ASKED - 60, { opacity: 0, translate: '0 10px', scale: 0.96, easing: 'cubic-bezier(.16,1,.3,1)' }],
      [ASKED + 300, { opacity: 1, translate: '0 0', scale: 1 }],
    ]);
    beam(add, find('[data-beam]'), 2300, 3400);
    mark(add, find('[data-found]'), 2900);
    dots(add, find('[data-draft] + [data-dots]'), 2300, 3450);
    grow(add, find('[data-grow]'), '5.6em', 3250);
    fly(add, find('[data-source]'), find('[data-document]'), 3400);
    press(add, find('[data-approve]'), find('[data-pointer]'), 5450, CLICK);
    add(ana, [
      [CLICK + 250, { translate: lower, easing: FLIGHT }],
      [CLICK + 950, { translate: '0 0' }],
    ]);
    const there = `${draft.left - to.left}px ${draft.top - to.top}px`;
    add(sent, [
      [CLICK + 120, { opacity: 0, translate: there, scale: 1.04 }],
      [CLICK + 280, { opacity: 1, translate: there, scale: 1.04, easing: FLIGHT }],
      [CLICK + 1150, { opacity: 1, translate: '0 0', scale: 1 }],
    ]);
  },
};

// Each person speaks; the task and the day in what they say go to the list, and then to the week.
SCENES['tasks-f'] = {
  length: 10_500,
  frames(find, add) {
    for (const i of [0, 1, 2]) {
      const said = 900 + i * 1700;
      const at = said + 850;
      add(find(`[data-speaking="${i}"]`), [
        [said - 200, { opacity: 0 }],
        [said, { opacity: 1 }],
        [said + 1300, { opacity: 1 }],
        [said + 1500, { opacity: 0 }],
      ]);
      mark(add, find(`[data-from="${i}"]`), at - 250);
      mark(add, find(`[data-when="${i}"]`), at - 100);
      fly(add, find(`[data-to="${i}"]`), find(`[data-from="${i}"]`), at);
      fly(add, find(`[data-day="${i}"]`), find(`[data-when="${i}"]`), at + 150);
      receive(add, find(`[data-slot="${i}"]`), at + 950);
      add(find(`[data-due="${i}"]`), [
        [at + 1200, { scale: 0, easing: POP }],
        [at + 1600, { scale: 1 }],
      ]);
    }
  },
};

// The question is typed and sent, the sales are read, and the answer comes back as a sheet that opens on its chart.
SCENES['chart-f'] = {
  length: 11_000,
  frames(find, add) {
    const HINT = 550;
    const TYPED = 1150;
    const LETTER = 26;
    const SENT = 3050;
    const caret = find('[data-caret]');
    const home = caret.getBoundingClientRect();
    const steps: Parameters<Add>[1] = [];
    let at = TYPED;
    for (const word of find('[data-question]').querySelectorAll<HTMLElement>('[data-word]')) {
      const letters = word.textContent!.length;
      const box = word.getBoundingClientRect();
      const y = box.top - home.top + (box.height - home.height) / 2;
      const easing = `steps(${letters})`;
      const end = at + letters * LETTER;
      add(word, [
        [at, { clipPath: 'inset(-10% 100% -10% 0)', easing }],
        [end, { clipPath: 'inset(-10% 0% -10% 0)' }],
      ]);
      steps.push([at, { opacity: 1, translate: `${box.left - home.left}px ${y}px`, easing }]);
      steps.push([end, { opacity: 1, translate: `${box.right - home.left}px ${y}px`, easing: 'step-end' }]);
      at = end + LETTER;
    }
    const last = steps[steps.length - 1][1];
    add(caret, [
      [HINT - 1, { ...steps[0][1], opacity: 0 }],
      [HINT, steps[0][1]],
      ...steps,
      [SENT - 1, last],
      [SENT, { ...last, opacity: 0 }],
    ]);
    add(find('[data-hint]'), [
      [HINT, { opacity: 0 }],
      [HINT + 200, { opacity: 1 }],
      [TYPED - 1, { opacity: 1 }],
      [TYPED, { opacity: 0 }],
    ]);
    add(find('[data-send]'), [
      [SENT - 250, { scale: 1 }],
      [SENT - 100, { scale: 0.84, easing: POP }],
      [SENT + 200, { scale: 1 }],
    ]);
    beam(add, find('[data-beam]'), SENT + 200, SENT + 1200);
    mark(add, find('[data-row="0"]'), SENT + 900);
    dots(add, find('[data-dots]'), SENT + 100, 4250);
    grow(add, find('[data-grow]'), '3.6em', 4100);
    for (const i of [0, 1, 2, 3]) {
      const bar = find(`[data-bar="${i}"]`);
      const from = 4900 + i * 110;
      add(bar, [
        [from, { transform: 'translateX(-101%)', easing: 'cubic-bezier(.16,1,.3,1)' }],
        [from + 1100, { transform: getComputedStyle(bar).transform }],
      ]);
    }
    add(find('[data-lit]'), [
      [6300, { opacity: 0 }],
      [6650, { opacity: 1 }],
    ]);
  },
};

// The page's own scene; only the lines under the form's fields wait for their sheet.
SCENES['document-f'] = {
  ...SCENES.document,
  frames(find, add) {
    SCENES.document.frames(find, add);
    for (const i of [0, 1, 2, 3]) {
      const slot = find(`[data-slot="${i}"]`);
      add(slot, [
        [550, { borderBottomColor: 'transparent' }],
        [850, { borderBottomColor: getComputedStyle(slot).borderBottomColor }],
      ]);
    }
  },
};
