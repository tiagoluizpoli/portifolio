// How layout F's own AI scenes play; the player looks them up by `data-play`.
import { type Add, FLIGHT, SCENES, beam, fly, mark, receive } from '../../examples-player';

/** Dots that come up one after the other for as long as something is awaited. */
function dots(add: Add, element: HTMLElement, from: number, to: number) {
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
function grow(add: Add, sheet: HTMLElement, from: string, at: number) {
  add(sheet, [
    [at, { height: from, easing: FLIGHT }],
    [at + 650, { height: '100%' }],
  ]);
}

/** A person's pointer comes and presses a button that is only there until then. */
function press(add: Add, button: HTMLElement, pointer: HTMLElement, from: number, click: number) {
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

const POP = 'cubic-bezier(.2,1.25,.4,1)';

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
