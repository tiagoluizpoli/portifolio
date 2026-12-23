import { L, hero, intro, paras, csLink, clash, reader, career, facts, contact, foot, start } from '../parts.js';
export const html = (t) => {
  const P = [['church', t.church, 'church-board', t.alt.board, `<p class="dim">${t.church.note}</p>`], ['csti', t.csti, 'csti', t.alt.csti, csLink(t)], ['graziago', t.graziago, 'graziago', t.alt.gra, '']];
  return `${hero(t)}<div class="dark">${intro(t)}</div><main>
<section id="work" class="raise room"><h2>${t.menu[0]}</h2>
 <div class="doors">${P.map(([k, p, n, alt], i) => `<button type="button" class="door" data-k="${k}" aria-expanded="${!i}" aria-controls="d-${k}">${t.img(n, alt)}<span>${p.name}</span></button>`).join('')}</div>
 <div class="details">${P.map(([k, p, , , x], i) => `<article id="d-${k}" ${i ? 'inert' : ''}><div><h3>${p.name}</h3><p class="dim">${p.meta.replaceAll(' · ', '<br>')}</p></div><div class="txt"><p>${p.p[0]}</p></div><div class="txt">${p.p[1] ? `<p>${p.p[1]}</p>` : ''}${x}</div></article>`).join('')}</div>
</section>
<section class="light room offers"><h2>${t.offersTitle}</h2><div class="three">
 <article><div class="vis v1">${t.img('church-phone', t.alt.phone)}${t.img('church-phone-2', t.alt.phone2)}</div><h3>${t.offers[0].h}</h3><p>${t.offers[0].p}</p></article>
 <article><div class="vis v2">${t.img('csti', t.alt.csti)}</div><h3>${t.offers[1].h}</h3><p>${t.offers[1].p}</p></article>
 <article><div class="vis v3">${reader(t)}</div><h3>${t.offers[2].h}</h3><p>${t.offers[2].p}</p></article></div></section>
<section class="dark room how"><div><h2>${t.how[0]}</h2><div class="txt"><p>${t.how[1]}</p><p>${t.how[3]}</p></div></div><div>${clash(t)}<p class="txt ex">${t.how[2]}</p></div></section>
<section id="exp" class="raise room"><h2>${t.menu[1]}</h2>${career(t)}${facts(t)}</section>
<section id="contact" class="tan room contact">${contact(t)}${foot(t)}</section></main>`;
};
export const init = (t) => {
  start(t);
  const doors = [...document.querySelectorAll('.door')];
  doors.forEach((d) => { d.onclick = () => doors.forEach((x) => { const on = x === d; x.setAttribute('aria-expanded', on); document.getElementById(`d-${x.dataset.k}`).inert = !on; }); });
};
