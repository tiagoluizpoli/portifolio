// What moves in the examples of AI. The examples player looks them up by `data-scene`.
import { type Add, FLIGHT, SCENES, beam, fly, mark, receive } from '../../examples-player';
import { POP, RISE, arrive, carry, dots, during, every, grow, press, show } from './moves';

// The customer writes, the policy is searched, a person approves the draft, and it lands in the chat.
SCENES.reply = {
  length: 11_500,
  frames(find, add) {
    const ASKED = 1500;
    const CLICK = 6900;
    const ana = find('[data-ana]');
    const sent = find('[data-sent]');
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
    arrive(add, sent, CLICK + 550);
  },
};

// Each person speaks; the task and the day in what they say go to the list, and then to the week.
SCENES.tasks = {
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
SCENES.chart = {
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

// The light passes over the card; each field is read as it gets there, and its value flies to the form.
SCENES.document = {
  length: 7800,
  frames(find, add) {
    const START = 1200;
    const SWEEP = 1900;
    const box = find('[data-card]').getBoundingClientRect();
    beam(add, find('[data-beam]'), START, START + SWEEP);
    for (const i of [0, 1, 2, 3]) {
      const source = find(`[data-from="${i}"]`);
      const from = source.getBoundingClientRect();
      const depth = (from.top + from.height / 2 - box.top) / box.height;
      const at = START + SWEEP * (0.1 + depth * 0.62) + (i === 3 ? 120 : 0);
      const off = { background: '#2f8fc400', boxShadow: '0 0 0 1.5px #2f669000' };
      const on = { background: '#2f8fc452', boxShadow: '0 0 0 1.5px #2f6690' };
      add(find(`[data-read="${i}"]`), [
        [at, off],
        [at + 200, on],
        [at + 800, on],
        [at + 1200, off],
      ]);
      fly(add, find(`[data-to="${i}"]`), source, at);
      const slot = find(`[data-slot="${i}"]`);
      receive(add, slot, at + 950);
      // The line under the field waits for its sheet.
      add(slot, [
        [550, { borderBottomColor: 'transparent' }],
        [850, { borderBottomColor: getComputedStyle(slot).borderBottomColor }],
      ]);
    }
    add(find('[data-filled]'), [
      [3900, { opacity: 0 }],
      [4150, { opacity: 1 }],
    ]);
    add(find('[data-tick]'), [
      [4000, { strokeDashoffset: 1 }],
      [4400, { strokeDashoffset: 0 }],
    ]);
  },
};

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
