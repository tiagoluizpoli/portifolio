// Plays the projects one after the other for as long as they are on screen.
import { examplesPlayer } from '../../examples-player';
import { crossingFrame } from './crossing';
import './scenes';

const VISIBLE = 0.3;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const root of document.querySelectorAll<HTMLElement>('[data-projects]')) {
  const button = root.querySelector('button')!;
  let held = calm;
  let visible = false;
  const turn = crossingFrame(() => calm && held);
  const player = examplesPlayer(root, undefined, turn);

  const update = () => (visible && !held ? player.play() : player.pause());
  const label = () => {
    root.toggleAttribute('data-held', held);
    button.setAttribute('aria-label', (held ? button.dataset.play : button.dataset.pause)!);
  };
  button.hidden = false;
  button.onclick = () => {
    held = !held;
    label();
    update();
  };
  label();

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      update();
    },
    { threshold: VISIBLE },
  ).observe(root);
}
