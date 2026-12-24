// Plays the drawings of drawing.astro as endless loops. Their markup is the finished frame, shown when still.
import { coforge } from './coforge';
import { desktop } from './desktop';
import { kronus } from './kronus';
import { mobdec } from './mobdec';
import { type Playing, type Telling, stage } from './stage';
import { tivit } from './tivit';

export interface Scene {
  /** How long one loop takes, in ms. It repeats without a seam until `pause` or `rest`. */
  length: number;
  /** Plays it from its beginning, which is an empty scene. */
  start(): void;
  pause(): void;
  resume(): void;
  /** Shows the finished frame, still. */
  rest(): void;
}

const tellings: Telling[] = [coforge, tivit, kronus, mobdec, desktop];

export function scene(drawing: HTMLElement): Scene {
  const telling = tellings[Number(drawing.dataset.drawing)];
  let playing: Playing | undefined;
  const rest = () => {
    playing?.stop();
    playing = undefined;
  };
  return {
    length: telling.length,
    start() {
      // The distances are read off the resting frame, so it has to be back first.
      rest();
      playing = stage(drawing, telling);
    },
    pause: () => playing?.pause(),
    resume: () => playing?.resume(),
    rest,
  };
}
