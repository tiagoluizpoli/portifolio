// The warped year axis. Every length on it is a spring, so opening another job midway carries on from
// where everything is. Blocks are laid out once at their open size; while they move only transforms, clips and opacity change.
import type { Scene } from './drawings/play';
import { lights } from './skills';

const NARROW = matchMedia('(max-width: 999px)');
const STILL = matchMedia('(prefers-reduced-motion: reduce)');
const MONTHS = 12;

// Between two blocks on a track, and between the tracks.
const GAP = 4;
const RADIUS = 16;
const PAD = { x: 14, y: 10, openX: 20, openY: 16 };
const NAME = { closed: 17, line: 32 };
// On the narrowest phones two closed blocks side by side need smaller names.
const SMALL = matchMedia('(max-width: 379px)');
const SMALL_NAME = 15;
const DATES_LINE = 18;
const DATES_ROOM = 10;
// A closed block across the track: a name and its dates, with their padding.
const SLIM = 62;
const SLIM_NARROW = 48;
// The room for the axis: above the tracks, or left of them on narrow windows.
const AXIS = 26;
const AXIS_NARROW = 36;
// How far a closed block opens to the pointer. No more than an open one's padding, so nothing in it is cut.
const LEAN = 14;
// What is left of a job on the line after the one beside it ended, while that one is open.
const TAIL = 40;
// Up to this much time in common is a handover, in years.
const SHARED = 0.2;
// How quickly the springs settle, per second.
const SPEED = 9;
const REST = { distance: 0.05, speed: 0.5 };
const LONGEST_FRAME = 0.05;
const SWEEP = 1100;
const STRETCH_AT = 0.86;
// How much of a closed block's drawing shows through.
const PEEK = 0.4;
const VISIBLE = 0.45;
// A drawing changes from its finished frame to its loop, or back, this far into opening, where it is out of sight.
const TURN = 0.3;
const TURN_ROOM = 0.06;
const TURNED = 0.65;
const REPLAY = 220;
// The least width the drawings are made for; below it they are scaled.
const DRAWING_WIDTH = 320;
// Which marks need how much room to show: years by fours, by twos and singly, then months.
const STEPS = [48, 24, 12, 6, 3, 1];
const ROOM = [46, 46, 46, 100, 78, 54];
const ROOM_NARROW = [20, 20, 20, 54, 44, 30];
// The least between any two marks, and the width of the last one.
const MARK_ROOM = 36;
const MARK_ROOM_NARROW = 20;
const NOW_WIDTH = 32;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const smooth = (t: number) => t * t * (3 - 2 * t);

export function start(root: HTMLElement) {
  const $ = <E extends HTMLElement>(selector: string, from: HTMLElement = root) => from.querySelector<E>(selector)!;
  const stage = $('[data-stage]');
  // As in the content, newest first.
  const jobs = [...root.querySelectorAll<HTMLElement>('[data-job]')].map((element) => ({
    element,
    from: Number(element.dataset.from),
    to: Number(element.dataset.to),
    beside: element.dataset.beside === 'true',
    lift: $('[data-lift]', element),
    head: $('[data-head]', element),
    name: $('[data-name]', element),
    dates: $('[data-dates]', element),
    body: $('[data-body]', element),
    layout: $('[data-layout]', element),
    words: [...element.querySelectorAll<HTMLElement>('[data-words]')],
    box: $('[data-box]', element),
    button: $<HTMLButtonElement>('button', element),
    headWidth: 0,
    datesWidth: 0,
  }));
  const beside = jobs.findIndex((job) => job.beside);
  // Newer work takes over in the month it shares with the job before it. The one beside others only cuts the job that
  // ended as it began.
  const oldest = [...jobs.keys()].sort((a, b) => jobs[a].from - jobs[b].from);
  const line = oldest.filter((i) => i !== beside);
  for (const i of line)
    for (const { from } of jobs)
      if (from > jobs[i].from && jobs[i].to - from < SHARED) jobs[i].to = Math.min(jobs[i].to, from);
  // The axis in stretches of even scale: one for each job on the line, and any time between two of them.
  const stretches: { job: number; from: number; to: number }[] = [];
  for (const job of line) {
    const { from, to } = jobs[job];
    const end = stretches[stretches.length - 1]?.to ?? from;
    if (from > end) stretches.push({ job: -1, from: end, to: from });
    const cut = jobs[beside].to;
    if (from < cut && cut < to) stretches.push({ job, from, to: cut }, { job, from: cut, to });
    else stretches.push({ job, from, to });
  }
  const [{ from: first }] = stretches;
  const { to: today } = stretches[stretches.length - 1];
  const career = today - first;
  /** Whether a job on the line shared its years with the one beside it. */
  const overlaps = jobs.map(({ from, to }, i) => i !== beside && from < jobs[beside].to && to > jobs[beside].from);

  // The years in which jobs began come first, then the coarser marks.
  const begun = new Set(jobs.map(({ from }) => Math.floor(from + 0.01)));
  const marks = [...root.querySelectorAll<HTMLElement>('[data-axis] [data-mark]')]
    .map((element) => {
      const at = Number(element.dataset.mark);
      const time = first + at / MONTHS;
      const step = STEPS.findIndex((months) => at % months === 0);
      const begins = at % MONTHS === 0 && begun.has(Math.round(time));
      return { element, time, step, begins, reach: STEPS[step] / MONTHS, shown: false, fading: false };
    })
    .sort((a, b) => Number(b.begins) - Number(a.begins) || a.step - b.step);
  // Pointing at a skill marks the jobs it was used in.
  const light = lights(root, (used = []) => {
    jobs.forEach(({ element }, i) => {
      element.toggleAttribute('data-used', used.includes(i));
      element.toggleAttribute('data-unused', used.length > 0 && !used.includes(i));
    });
  });

  let narrow = NARROW.matches;
  // Along the timeline and across it.
  let length = 0;
  let breadth = 0;
  // The stage's own size.
  let full = { width: 0, height: 0 };
  let closed: number[] = [];
  let split = 0;
  let open = 0;
  let leaning = -1;
  // Before the opening movement nothing is stretched.
  let stretched = false;
  let swept = 0;

  // What moves: the length of each job on the line, the line's breadth beside the other track, how open each job is.
  let state: number[] = [];
  let speeds: number[] = [];
  let targets: number[] = [];
  const BREADTH = stretches.length;
  const OPEN = BREADTH + 1;

  const nameSize = () => (SMALL.matches ? SMALL_NAME : NAME.closed);
  const slim = () => (narrow ? SLIM_NARROW : SLIM);

  const besideAt = ({ job, to }: (typeof stretches)[number]) => overlaps[job] && to <= jobs[beside].to;
  /** The stretches that grow when a job opens. */
  const growing = (open: number) =>
    stretches.filter((stretch) => (open === beside ? besideAt(stretch) : stretch.job === open));
  /** How long a stretch is when it doesn't grow. */
  const shut = (open: number, i: number) => (open === beside && overlaps[stretches[i].job] ? TAIL : closed[i]);
  function lengths(open: number) {
    if (open < 0) return stretches.map(({ from, to }) => ((to - from) / career) * length);
    const grown = growing(open);
    const left = length - sum(stretches.map((stretch, i) => (grown.includes(stretch) ? 0 : shut(open, i))));
    const years = sum(grown.map(({ from, to }) => to - from));
    return stretches.map((stretch, i) =>
      grown.includes(stretch) ? ((stretch.to - stretch.from) / years) * left : shut(open, i),
    );
  }

  /** The breadth the line leaves for the track beside it. */
  function lineBreadth(open: number) {
    if (open === beside) return slim();
    return !narrow || overlaps[open] ? breadth - GAP - slim() : split;
  }

  function goal() {
    const job = stretched ? open : -1;
    const along = lengths(job);
    let across = lineBreadth(job);
    if (stretched && leaning >= 0 && leaning !== open) {
      // Jobs that ran together lean across the track, towards each other, the others along it.
      const together = leaning === beside || (open === beside && overlaps[leaning]);
      if (together) across += leaning === beside ? -LEAN : LEAN;
      else {
        const giver = growing(open).pop()!;
        along[stretches.findIndex(({ job }) => job === leaning)] += LEAN;
        along[stretches.indexOf(giver)] -= LEAN;
      }
    }
    return [...along, across, ...jobs.map((_, i) => (i === job ? 1 : 0))];
  }

  /** Where a moment stands on the axis, from its start. */
  function place(time: number, sizes: number[]) {
    let edge = 0;
    for (const [i, size] of sizes.entries()) {
      const { from, to } = stretches[i];
      if (time <= to || i === sizes.length - 1) return edge + ((time - from) / (to - from)) * size;
      edge += size;
    }
    return edge;
  }

  function measure() {
    narrow = NARROW.matches;
    const axis = narrow ? AXIS_NARROW : AXIS;
    for (const job of jobs) {
      const scale = nameSize() / Number.parseFloat(getComputedStyle(job.name).fontSize);
      job.datesWidth = job.dates.offsetWidth;
      job.headWidth = Math.max(job.name.offsetWidth * scale, job.datesWidth);
    }
    closed = stretches.map(({ job, from, to }) => {
      if (job < 0) return 0;
      const whole = narrow ? SLIM : Math.ceil(Math.max(118, jobs[job].headWidth + 2 * PAD.x + GAP));
      return (whole * (to - from)) / (jobs[job].to - jobs[job].from);
    });
    if (narrow) {
      breadth = stage.clientWidth - axis;
      const widest = Math.max(...jobs.filter((_, i) => overlaps[i]).map(({ headWidth }) => headWidth));
      split = (breadth - GAP) * (widest / (widest + jobs[beside].headWidth));
      // As long as the longest open job needs, so the page keeps its height whichever is open.
      const needs = jobs.map((job, i) => {
        const across = i === beside ? breadth - GAP - slim() : overlaps[i] ? lineBreadth(i) : breadth;
        job.body.style.width = `${across}px`;
        job.body.style.height = 'auto';
        const grown = growing(i);
        const share = (job.to - job.from) / sum(grown.map(({ from, to }) => to - from));
        const rest = sum(stretches.map((stretch, at) => (grown.includes(stretch) ? 0 : shut(i, at))));
        return (job.layout.offsetHeight + GAP) / share + rest;
      });
      // At least the screen it is given.
      const room = Number.parseFloat(getComputedStyle(stage).minHeight) || 0;
      length = Math.ceil(Math.max(room, ...needs));
      stage.style.height = `${length}px`;
    } else {
      stage.style.height = '';
      length = stage.clientWidth;
      breadth = stage.clientHeight - axis;
    }
    full = { width: stage.clientWidth, height: stage.clientHeight };
    // Every job's content at the size it has when open.
    jobs.forEach((job, i) => {
      const box = area(i, lengths(i), lineBreadth(i));
      job.body.style.width = `${box.right - box.left}px`;
      job.body.style.height = `${box.bottom - box.top}px`;
      const drawing = job.box.firstElementChild as HTMLElement;
      drawing.style.zoom = String(Math.min(1, job.box.clientWidth / DRAWING_WIDTH));
    });
  }

  /** A job's block, inside the tracks. */
  function area(i: number, sizes: number[], across: number) {
    const job = jobs[i];
    const from = place(job.from, sizes);
    const to = place(job.to, sizes);
    const start = from > 0.5 ? from + GAP / 2 : 0;
    const end = to < length - 0.5 ? to - GAP / 2 : length;
    const whole = !job.beside && !overlaps[i];
    const near = job.beside ? across + GAP : 0;
    const far = job.beside || whole ? breadth : across;
    return narrow
      ? { left: near, right: far, top: length - end, bottom: length - start }
      : { left: start, right: end, top: near, bottom: far };
  }

  function draw() {
    const sizes = state.slice(0, BREADTH);
    const across = state[BREADTH];
    const edge = swept * length;
    const [offsetX, offsetY] = narrow ? [AXIS_NARROW, 0] : [0, AXIS];

    jobs.forEach((job, i) => {
      const { left, right, top, bottom } = area(i, sizes, across);
      const width = right - left;
      const height = bottom - top;
      const opened = clamp(state[OPEN + i]);
      const { style } = job.element;
      style.transform = `translate(${left + offsetX}px, ${top + offsetY}px)`;
      // The opening movement uncovers the blocks from 2015 on.
      const hidden = narrow ? Math.max(0, length - edge - top) : 0;
      const shown = narrow ? width : Math.min(width, edge - left);
      style.visibility = shown > 1 && hidden < height - 1 ? '' : 'hidden';
      style.clipPath = `inset(${hidden}px ${full.width - shown}px ${full.height - height}px 0 round ${RADIUS}px)`;
      job.lift.style.opacity = String(opened);

      // On narrow windows a slim block's words stand upright, turning as it narrows.
      const turnFrom = Math.min(job.headWidth + 2 * PAD.x, narrow ? (job.beside ? breadth - GAP - split : split) : 0);
      const turn = narrow ? smooth(clamp((turnFrom - width) / (turnFrom - SLIM_NARROW))) : 0;
      const tall = narrow ? 0 : clamp((height - SLIM) / SLIM);
      const padX = mix(PAD.x - (narrow ? 4 : 0), narrow ? PAD.x + 2 : PAD.openX, opened);
      const padY = mix(PAD.y + 4 * tall, narrow ? PAD.y + 2 : PAD.openY, opened);
      const size = Number.parseFloat(job.name.dataset.size!);
      const scale = mix(nameSize() / size, 1, opened);
      const nameLine = NAME.line * scale;
      const words = nameLine + DATES_LINE;
      const x = mix(padX, (SLIM_NARROW + words) / 2, turn);
      job.head.style.transform = `translate(${x}px, ${mix(padY, PAD.x, turn)}px) rotate(${turn * 90}deg)`;
      job.name.style.transform = `scale(${scale})`;
      job.dates.style.transform = `translateY(${nameLine + 2 * opened}px)`;
      const room = turn > 0.5 ? height : width;
      job.dates.style.opacity = String(clamp((room - DATES_ROOM - job.datesWidth) / 6));
      const content = clamp((opened - 0.25) / 0.5);
      for (const { style } of job.words) {
        style.opacity = String(content);
        style.visibility = content > 0 ? '' : 'hidden';
      }
      // What a closed block uncovers of its finished drawing is quiet. Opening, it makes way for the loop's empty scene.
      const peek = (narrow ? 0 : PEEK) * clamp(1 - opened / (TURN - TURN_ROOM));
      const told = clamp((opened - TURN - TURN_ROOM) / (TURNED - TURN - TURN_ROOM));
      job.box.style.opacity = String(Math.max(peek, told));
    });

    const rooms = narrow ? ROOM_NARROW : ROOM;
    const span = jobs[open];
    // Those already placed; the last mark, today, is always there.
    const placed = [length - (narrow ? MARK_ROOM_NARROW : NOW_WIDTH)];
    const least = narrow ? MARK_ROOM_NARROW : MARK_ROOM;
    for (const mark of marks) {
      const { element, time, step, begins, reach } = mark;
      const at = place(time, sizes);
      const inside = stretched && time >= span.from - 0.01 && time < span.to;
      // Room to the marks of its own kind, and to those that come first. Months only show in the open job.
      let near = length;
      if (!begins && time - reach >= first) near = at - place(time - reach, sizes);
      if (!begins && time + reach <= today) near = Math.min(near, place(time + reach, sizes) - at);
      const fits = (inside || reach >= 1) && near >= rooms[step];
      const shown = at <= edge && fits && placed.every((other) => Math.abs(at - other) >= least);
      if (shown) placed.push(at);
      if (shown !== mark.shown) element.toggleAttribute('data-shown', shown);
      if (!shown && !mark.shown && !mark.fading) continue;
      // One on its way out still moves with the axis.
      if (shown !== mark.shown) mark.fading = !shown;
      mark.shown = shown;
      element.style.transform = narrow ? `translateY(${length - at - 20}px)` : `translateX(${at}px)`;
      element.toggleAttribute('data-in', inside);
    }
    now.style.opacity = String(clamp((swept - 0.94) / 0.06));
  }
  const now = $('[data-now]');

  // The movement itself.
  let frame = 0;
  let last = 0;
  let sweeping = 0;
  function step(time: number) {
    // A frame's time can be from just before `last`; going back would end the opening movement as it begins.
    const passed = Math.min(LONGEST_FRAME, Math.max(0, time - last) / 1000);
    last = time;
    if (sweeping) {
      sweeping = Math.min(SWEEP, sweeping + passed * 1000);
      swept = smooth(sweeping / SWEEP);
      if (!stretched && sweeping > SWEEP * STRETCH_AT) {
        stretched = true;
        targets = goal();
      }
      if (sweeping === SWEEP) sweeping = 0;
    }
    let moving = sweeping > 0;
    const decay = Math.exp(-SPEED * passed);
    state.forEach((value, i) => {
      // A critically damped spring, exact for any frame length.
      const distance = value - targets[i];
      const pull = (speeds[i] + SPEED * distance) * passed;
      state[i] = targets[i] + (distance + pull) * decay;
      speeds[i] = (speeds[i] - SPEED * pull) * decay;
      // Openness runs from 0 to 1, the rest is in pixels.
      const fine = i < OPEN ? 1 : 0.01;
      const still = Math.abs(state[i] - targets[i]) < REST.distance * fine && Math.abs(speeds[i]) < REST.speed * fine;
      if (!still) moving = true;
    });
    if (!moving) state = [...targets];
    draw();
    tell();
    frame = moving ? requestAnimationFrame(step) : 0;
  }
  function move() {
    targets = goal();
    if (STILL.matches) {
      settle();
      return;
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (sweeping) {
      sweeping = 0;
      swept = 1;
      stretched = true;
    }
    targets = goal();
    state = [...targets];
    speeds = state.map(() => 0);
    draw();
    tell();
  }

  // The open job's drawing.
  const pause = $<HTMLButtonElement>('button[data-pause]');
  let held = false;
  let seen = false;
  const drawings = jobs.map(({ box }) => box.querySelector<HTMLElement>('[data-drawing]')!);
  const stories: Scene[] = [];
  // Comes once the visitor gets near.
  let scene: typeof import('./drawings/play').scene | undefined;
  // Those not on their finished frame, and the one that moves.
  const told = new Set<number>();
  let playing = -1;
  function run() {
    if (STILL.matches || !scene) return;
    const next = seen && !held && stretched && state[OPEN + open] > TURN ? open : -1;
    if (next !== playing) {
      if (told.has(playing)) stories[playing].pause();
      playing = next;
      if (told.has(next)) stories[next].resume();
      else if (next >= 0) {
        stories[next] ??= scene(drawings[next]);
        told.add(next);
        stories[next].start();
      }
    }
    // One that is closing stands still until it is out of sight.
    for (const job of told)
      if (job !== open && state[OPEN + job] <= TURN) {
        stories[job].rest();
        told.delete(job);
      }
  }
  const near = new IntersectionObserver(
    async ([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      near.disconnect();
      ({ scene } = await import('./drawings/play'));
      run();
    },
    { rootMargin: '1200px' },
  );
  near.observe(stage);
  let lit = -1;
  function tell() {
    run();
    if (!stretched || lit === open) return;
    lit = open;
    const box = area(open, lengths(open), lineBreadth(open));
    const { left, top } = stage.getBoundingClientRect();
    const [x, y] = narrow ? [left + AXIS_NARROW, top] : [left, top + AXIS];
    // On narrow windows it comes from the timeline's end, not across the names of the jobs in between.
    light(open, { left: x + box.left, right: x + box.right, bottom: y + (narrow ? length : box.bottom) });
  }
  pause.hidden = STILL.matches;
  pause.addEventListener('click', () => {
    held = !held;
    root.toggleAttribute('data-held', held);
    pause.setAttribute('aria-label', (held ? pause.dataset.play : pause.dataset.pause)!);
    // One opened while paused shows its finished frame, which goes before its loop begins.
    if (held || told.has(open)) run();
    else drawings[open].animate({ opacity: [1, 0] }, REPLAY).onfinish = run;
  });

  function choose(job: number) {
    if (job === open && state.length) return;
    open = job;
    leaning = -1;
    jobs.forEach(({ button }, i) => button.setAttribute('aria-expanded', String(i === job)));
    if (state.length) move();
  }
  jobs.forEach(({ element, button }, i) => {
    // The whole block takes the click, its name's button the keyboard.
    element.addEventListener('click', () => choose(i));
    button.addEventListener('keydown', (event) => {
      const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
      if (!by) return;
      event.preventDefault();
      jobs[oldest[oldest.indexOf(i) + by]]?.button.focus({ preventScroll: true });
    });
    const lean = (on: boolean) => {
      if (on ? i === open : leaning !== i) return;
      leaning = on ? i : -1;
      if (stretched) move();
    };
    element.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && lean(true));
    element.addEventListener('pointerleave', () => lean(false));
    button.addEventListener('focus', () => button.matches(':focus-visible') && lean(true));
    button.addEventListener('blur', () => lean(false));
  });

  function arrange() {
    for (const { name } of jobs) name.dataset.size = getComputedStyle(name).fontSize;
    measure();
    stage.dataset.ready = '';
    // The distances in a drawing come from its size, so it begins again.
    for (const job of told) stories[job].rest();
    told.clear();
    playing = -1;
    settle();
  }
  if (STILL.matches) {
    stretched = true;
    swept = 1;
  }
  choose(0);
  document.fonts.ready.then(() => {
    let size = '';
    new ResizeObserver(() => {
      const next = `${stage.clientWidth} ${narrow ? '' : stage.clientHeight} ${NARROW.matches}`;
      if (next === size) return;
      size = next;
      arrange();
      size = `${stage.clientWidth} ${narrow ? '' : stage.clientHeight} ${narrow}`;
    }).observe(stage);
    new IntersectionObserver(
      ([{ isIntersecting }]) => {
        seen = isIntersecting;
        if (seen && !stretched && !sweeping) {
          sweeping = 1;
          move();
        }
        run();
      },
      { threshold: VISIBLE },
    ).observe(stage);
  });
}
