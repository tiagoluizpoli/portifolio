import { L, hero, intro, paras, csLink, clash, reader, career, facts, contact, foot, start } from '../parts.js';
export const html = (t) => {
  const l = L(t);
  const P = [['church', t.church, ['church-board', 'church-phone'], [t.alt.board, t.alt.phone], `<p class="dim">${t.church.note}</p>`], ['csti', t.csti, ['csti', 'csti-phone'], [t.alt.csti, t.alt.cstiPhone], csLink(t)], ['graziago', t.graziago, ['graziago-printer', 'graziago'], [t.alt.printer, t.alt.gra], '']];
  return `${hero(t)}<div class="dark">${intro(t)}</div><main>
<section id="work" class="raise panel"><h2>${t.menu[0]}</h2><div class="wall">
 ${P.map(([k, p, n, a]) => `<button type="button" class="tile ${k}" data-k="${k}"><span class="pic">${t.img(n[0], a[0])}</span><span class="lab"><b>${p.name}</b><span class="dim">${p.meta}</span><em>${l.see}</em></span></button>`).join('')}</div></section>
<section class="light panel offers"><h2>${t.offersTitle}</h2><div class="duo"><div class="ai"><div>${reader(t)}</div><div><h3>${t.offers[2].h}</h3><p>${t.offers[2].p}</p></div></div>
 <div class="two"><article><h3>${t.offers[0].h}</h3><p>${t.offers[0].p}</p></article><article><h3>${t.offers[1].h}</h3><p>${t.offers[1].p}</p></article></div></div></section>
<section class="raise panel how"><h2>${t.how[0]}</h2><div class="hg"><div class="txt"><p>${t.how[1]}</p><p>${t.how[2]}</p><p>${t.how[3]}</p></div>${clash(t)}</div></section>
<section id="exp" class="light panel"><h2>${t.menu[1]}</h2>${career(t)}${facts(t)}</section>
<section id="contact" class="tan panel contact">${contact(t)}</section></main><div class="dark end">${foot(t)}</div>
${P.map(([k, p, n, a, x]) => `<dialog id="d-${k}" class="raise" aria-label="${p.name}"><div class="dh"><div><h2>${p.name}</h2><p class="dim">${p.meta}</p></div><button type="button" class="btn alt" data-x>${l.close}</button></div>
 <div class="shots ${k}">${t.img(n[0], a[0])}${t.img(n[1], a[1])}</div><div class="txt cols">${p.p.map((q) => `<div><p>${q}</p></div>`).join('')}${x ? `<div>${x}</div>` : ''}</div></dialog>`).join('')}`;
};
export const init = (t) => {
  start(t);
  const morph = (from, to, act) => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return act();
    from.style.viewTransitionName = 'shot';
    document.startViewTransition(() => { from.style.viewTransitionName = ''; act(); to.style.viewTransitionName = 'shot'; }).finished.finally(() => { to.style.viewTransitionName = ''; });
  };
  document.querySelectorAll('.tile').forEach((b) => {
    const d = document.getElementById(`d-${b.dataset.k}`), a = b.querySelector('img'), z = d.querySelector('img');
    const shut = () => morph(z, a, () => d.close());
    b.onclick = () => morph(a, z, () => d.showModal());
    d.querySelector('[data-x]').onclick = shut;
    d.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
    d.onclick = (e) => { if (e.target === d) shut(); };
  });
};
