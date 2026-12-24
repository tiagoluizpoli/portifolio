// Where a phone shows an example's two screens in one place: when the second one rises over the first, and goes again.
import { RISE_OVER, RISING, turns } from '../../examples-morph';
import { type Frames, SCENES } from '../../examples-player';
import './scenes-ai';
import './scenes-sites';
import './scenes-system';

const WENT = 420;
const SINK = 'cubic-bezier(.6,0,.9,.6)';

// It rises at the first time, goes at the next, and so on.
const TURNS: Record<string, number[]> = {
  book: [5250],
  orders: [3950],
  quote: [5700],
  stock: [2950, 6200],
  visit: [3900],
  site: [4350, 8050],
  shop: [6000],
  menu: [3450, 4650, 5450],
  event: [5050],
  reply: [1900, 7100],
  chart: [3950],
  product: [2950],
};

for (const [name, times] of Object.entries(TURNS)) {
  const scene = SCENES[name];
  SCENES[name] = {
    ...scene,
    frames(find, add) {
      scene.frames(find, add);
      if (!turns.matches) return;
      const sheet: Frames = [];
      const below: Frames = [];
      const over = find('.over');
      const under = over.parentElement!.querySelector(':scope > :not(.over)')!;
      const [away, there] = RISE_OVER;
      const { easing } = away;
      const front = { transform: 'scale(1)', filter: 'brightness(1)', clipPath: 'inset(-3rem)', easing };
      const back = { ...front, transform: 'scale(.94)', filter: 'brightness(.85)' };
      times.forEach((at, i) => {
        const goes = i % 2 === 1;
        sheet.push([at, goes ? { ...there, easing: SINK } : away], [at + (goes ? WENT : RISING), goes ? away : there]);
        below.push([at, goes ? back : front], [at + RISING, goes ? front : back]);
      });
      add(over, sheet);
      add(under, below);
    },
  };
}
