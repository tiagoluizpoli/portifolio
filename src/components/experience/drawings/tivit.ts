import type { Frames } from '../../../examples-player';
import { FALL, GLIDE, SETTLE, type Telling } from './stage';

const FIRST_PIECE = 200;
const EVERY_PIECE = 600;
/** Each comes down on its cables, hangs just over its place, and is set down. */
const LOWERING = 560;
const LANDING = LOWERING + 140;
const FIRST_CLIENT = 4950;
const LAST_CLIENT = 1150;
const EVERY_RECORD = 70;
// Everything stands from about 8000 to here. Then each client's data leaves with it, and the pieces go from the top.
const LEAVE = 10500;
const LIFTS = LEAVE + 1050;
const EVERY_LIFT = 165;
const LIFTING = 750;
const ABOVE = '0 -100cqh';

/** A platform is built from the ground up; clients connect, and each one's data drops into its own space. */
export const tivit: Telling = {
  length: 14000,
  tell({ all, one, add, gap }) {
    const landings: { at: number; weight: number }[] = [];
    const hoist = (part: Element, at: number, lift: number, weight: number) => {
      landings.push({ at: at + LANDING, weight });
      add(part, [
        [at, { translate: ABOVE, rotate: '-1.4deg', easing: 'cubic-bezier(.12,.7,.3,1)' }],
        [at + LOWERING * 0.62, { rotate: '.5deg', easing: 'ease-in-out' }],
        [at + LOWERING, { translate: '0 -1em', rotate: '0deg', easing: 'cubic-bezier(.6,0,1,.6)' }],
        [at + LANDING, { translate: '0 0' }],
        // The cables pull tight before it leaves the ground.
        [lift, { translate: '0 0', rotate: '0deg', easing: 'cubic-bezier(.6,0,.85,.6)' }],
        [lift + LIFTING, { translate: ABOVE, rotate: '-1.4deg' }],
      ]);
      for (const cable of all('[data-cable]', part))
        add(cable, [
          [at + LANDING + 60, { opacity: 1, translate: '0 0', easing: 'cubic-bezier(.6,0,.9,.6)' }],
          [at + LANDING + 420, { opacity: 1, translate: ABOVE }],
          [lift - 480, { opacity: 1, translate: ABOVE, easing: SETTLE }],
          [lift - 80, { opacity: 1, translate: '0 0' }],
        ]);
    };

    const pieces = all('[data-piece]');
    pieces.forEach((piece, i) => {
      const lift = LIFTS + (pieces.length - 1 - i) * EVERY_LIFT;
      // The base and Node.js are the heavy ones.
      hoist(piece, FIRST_PIECE + i * EVERY_PIECE, lift, i === 0 || i === 4 ? 1.6 : 1);
    });

    const clients = all('[data-client]').filter((client) => (client as HTMLElement).offsetWidth);
    clients.forEach((client, i) => {
      const at = FIRST_CLIENT + (i * LAST_CLIENT) / (clients.length - 1);
      const leave = LEAVE + i * 90;
      const lift = leave + 620;
      add(one('[data-space]', client), [
        [at, { opacity: 0, clipPath: 'inset(100% 0 0 0)', easing: SETTLE }],
        [at + 40, { opacity: 1 }],
        [at + 550, { clipPath: 'inset(0% 0 0 0)' }],
        [lift - 100, { opacity: 1, clipPath: 'inset(0% 0 0 0)', easing: 'cubic-bezier(.6,0,.8,.4)' }],
        [lift + 240, { opacity: 1 }],
        [lift + 280, { opacity: 0, clipPath: 'inset(100% 0 0 0)' }],
      ]);
      hoist(one('[data-company]', client), at + 60, lift, 0.5);
      const landed = at + 60 + LANDING;
      const pipe = one('[data-pipe]', client);
      add(pipe, [
        [landed + 20, { scale: '1 0', easing: SETTLE }],
        [landed + 320, { scale: '1 1' }],
        [lift - 180, { scale: '1 1', easing: GLIDE }],
        [lift, { scale: '1 0' }],
      ]);
      // The lower row fills first. A piece of data goes down the pipe, then to its place, and leaves the way it came.
      const records = all('[data-record]', client);
      const half = records.length / 2;
      [...records.slice(half), ...records.slice(0, half)].forEach((record, n) => {
        const { x, y } = gap(pipe, record);
        const reach = (pipe as HTMLElement).offsetHeight / 2;
        const top = `${x}px ${y - reach}px`;
        const bottom = `${x}px ${y + reach}px`;
        const from = landed + 260 + n * EVERY_RECORD;
        const back = leave + (records.length - 1 - n) * 28;
        const steps: Frames = [
          [from, { opacity: 0, translate: top, easing: FALL }],
          [from + 70, { opacity: 1 }],
          [from + 230, { translate: bottom, easing: SETTLE }],
          [from + 750, { translate: '0px 0px' }],
          [back, { opacity: 1, translate: '0px 0px', easing: GLIDE }],
          [back + 230, { translate: bottom, easing: 'ease-in' }],
          [back + 310, { opacity: 1 }],
          [back + 370, { opacity: 0, translate: top }],
        ];
        add(record, steps);
      });
    });

    // The whole building feels each piece land.
    const jolts: Frames = [];
    for (const { at, weight } of landings.sort((a, b) => a.at - b.at))
      jolts.push(
        [at, { scale: '1 1', easing: 'ease-out' }],
        [at + 45, { scale: `1 ${1 - 0.011 * weight}`, easing: 'cubic-bezier(.3,1.8,.5,1)' }],
        [at + 260, { scale: '1 1' }],
      );
    add(one('[data-building]'), jolts);
  },
};
