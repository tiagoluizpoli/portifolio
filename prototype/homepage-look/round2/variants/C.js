import { hero, intro, paras, csLink, clash, reader, career, facts, contact, foot, start } from '../parts.js';
export const html = (t) => {
  const P = [['church', t.church, 'church-board', 'church-phone', t.alt.board, t.alt.phone, `<p class="dim">${t.church.note}</p>`], ['csti', t.csti, 'csti', 'csti-phone', t.alt.csti, t.alt.cstiPhone, csLink(t)], ['graziago', t.graziago, 'graziago', 'graziago-phone', t.alt.gra, '', '']];
  const at = (id) => `<i class="at" id="${id}"></i>`;
  return `<div class="pin first">${hero(t).replace('id="top"', '')}</div>${at('work')}<main>
<section class="raise pin work"><div class="side"><h2>${t.menu[0]}</h2><ol>${P.map(([k, p]) => `<li><button type="button" data-go="${k}">${p.name}</button></li>`).join('')}</ol></div>
 <div class="deck">${P.map(([k, p, n, , a, , x], i) => `<article data-p="${k}" style="--i:${i}"><div class="pic">${t.img(n, a)}</div><div class="in"><div><h3>${p.name}</h3><p class="dim">${p.meta.replaceAll(' · ', '<br>')}</p></div><div class="txt">${paras(p.p)}${x}</div></div></article>`).join('')}</div></section>
<section class="light pin offers"><h2>${t.offersTitle}</h2><div class="rows3">
 <article><h3>${t.offers[0].h}</h3><p>${t.offers[0].p}</p><div class="vis">${t.img('church-board-crop', t.alt.board)}</div></article>
 <article><h3>${t.offers[1].h}</h3><p>${t.offers[1].p}</p><div class="vis pos">${t.img('csti', t.alt.csti)}</div></article>
 <article><h3>${t.offers[2].h}</h3><p>${t.offers[2].p}</p><div>${reader(t)}</div></article></div></section>
<section class="dark pin how"><h2>${t.how[0]}</h2>${clash(t)}<div class="txt three"><p>${t.how[1]}</p><p>${t.how[2]}</p><p>${t.how[3]}</p></div></section>
${at('exp')}<section class="light pin"><div class="ab">${intro(t)}</div><h2>${t.menu[1]}</h2>${career(t)}${facts(t)}</section>
${at('contact')}<section class="tan pin contact">${contact(t)}${foot(t)}</section></main>`;
};
export const init = (t) => {
  start(t);
  // Tall sections pin at their end, so the next one slides over a finished section.
  const pins = [...document.querySelectorAll('.pin')];
  const fit = () => pins.forEach((p) => p.style.setProperty('--top', `${Math.min(0, innerHeight - p.offsetHeight)}px`));
  const ro = new ResizeObserver(fit); pins.forEach((p) => ro.observe(p)); addEventListener('resize', fit); fit();
  const cards = [...document.querySelectorAll('.deck article')], deck = document.querySelector('.deck'), go = [...document.querySelectorAll('[data-go]')];
  const mark = () => { const n = Math.max(0, cards.findLastIndex((c) => c.getBoundingClientRect().top < innerHeight * 0.5)); go.forEach((b, i) => b.toggleAttribute('data-on', i === n)); cards.forEach((c, i) => c.toggleAttribute('data-back', i < n)); };
  addEventListener('scroll', mark, { passive: true }); mark();
  go.forEach((b, i) => { b.onclick = () => {
    const step = cards[0].offsetHeight + parseFloat(getComputedStyle(deck).rowGap);
    scrollTo({ top: scrollY + deck.getBoundingClientRect().top - parseFloat(getComputedStyle(cards[0]).top || 0) + step * i });
  }; });
};
