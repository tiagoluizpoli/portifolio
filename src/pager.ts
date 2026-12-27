// On phones a section is one screen, and what doesn't fit in it is a swipe to the side. Inside a `data-paged` box,
// `data-pager` holds the pages (the `pager` utility), `data-dots` gets a dot for each, and `data-tab` buttons are named ones.
// The box's `data-page` is the page in view; it has none where everything shows at once.
const still = matchMedia('(prefers-reduced-motion: reduce)');

for (const box of document.querySelectorAll<HTMLElement>('[data-paged]')) {
  const pager = box.querySelector<HTMLElement>('[data-pager]')!;
  const dots = box.querySelector<HTMLElement>('[data-dots]');
  const tabs = [...box.querySelectorAll<HTMLElement>('[data-tab]')];
  let buttons = tabs;
  let count = 1;
  let step = 1;

  const mark = () => {
    const page = Math.min(count - 1, Math.round(pager.scrollLeft / step));
    if (count === 1) delete box.dataset.page;
    else box.dataset.page = String(page);
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === page)));
  };
  const go = (page: number) => pager.scrollTo({ left: page * step, behavior: still.matches ? 'instant' : 'smooth' });

  new ResizeObserver(() => {
    const { paddingLeft, columnGap, display } = getComputedStyle(pager);
    const inner = pager.clientWidth - 2 * Number.parseFloat(paddingLeft);
    step = inner + (Number.parseFloat(columnGap) || 0);
    const pages = display === 'flex' && pager.scrollWidth > pager.clientWidth + 1;
    const now = pages ? Math.round((pager.scrollWidth - pager.clientWidth) / step) + 1 : 1;
    if (dots && now !== count) {
      buttons = Array.from({ length: now }, (_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `${i + 1} / ${now}`);
        dot.onclick = () => go(i);
        return dot;
      });
      dots.replaceChildren(...(now > 1 ? buttons : []));
    }
    count = now;
    // The arrow keys turn the pages too.
    if (now > 1) pager.tabIndex = 0;
    else pager.removeAttribute('tabindex');
    mark();
  }).observe(pager);
  tabs.forEach((tab, i) => tab.addEventListener('click', () => go(i)));
  pager.addEventListener('scroll', mark, { passive: true });
}
