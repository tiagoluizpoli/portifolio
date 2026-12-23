export const html = (t) => {
  const slide = (k, n, alt, w) => `<li data-k="${k}" style="--r:${w}">${t.img(n, alt, 'draggable="false"')}</li>`;
  const proj = (k, p, extra) => `<article data-p="${k}"><button type="button" data-go="${k}"><h3>${p.name}</h3></button><p class="m">${p.meta}</p>${p.p.map((x) => `<p>${x}</p>`).join('')}${extra}</article>`;
  return `
<div class="stage">
<header><a class="me" href="#top">${t.H[0]}<span>${t.H[1]}</span></a>
 <nav><a href="#work">${t.menu[0]}</a><a href="#exp">${t.menu[1]}</a><a href="#contact">${t.menu[2]}</a><a href="${t.langHref}">${t.menu[3]}</a></nav></header>
<section id="top" class="hero">
 <div><h1>${t.H[2]}</h1><p class="sub">${t.H[3]}</p>
 <p class="act"><a class="btn" href="#contact">${t.H[5]}</a><a class="lnk" href="#contact">${t.H[6]}</a></p></div>
 ${t.img('portrait', t.alt.me, 'class="face"')}
</section>
<section id="work"><h2 class="vh">${t.menu[0]}</h2>
 <ul class="reel" data-reel tabindex="0" aria-label="${t.menu[0]}">
 ${slide('church', 'church-board', t.alt.board, 1.6)}${slide('church', 'church-phone', t.alt.phone, 0.462)}${slide('church', 'church-leader', t.alt.leader, 1.6)}
 ${slide('csti', 'csti', t.alt.csti, 1.6)}${slide('csti', 'csti-phone', t.alt.cstiPhone, 0.462)}
 ${slide('graziago', 'graziago', t.alt.gra, 1.6)}${slide('graziago', 'graziago-printer', t.alt.printer, 1.6)}</ul>
 <div class="projs">${proj('church', t.church, `<p class="m">${t.church.note}</p>`)}${proj('csti', t.csti, `<p><a class="lnk" href="https://csticonsultoria.com.br">${t.csti.link}</a></p>`)}${proj('graziago', t.graziago, '')}</div>
</section></div>
<main>
<section class="about"><p>${t.H[4]}</p><ul>${t.counters.map((c) => `<li>${c}</li>`).join('')}</ul></section>
<section class="offers"><h2>${t.offersTitle}</h2><ul>${t.offers.map((o) => `<li><h3>${o.h}</h3><p>${o.p}</p></li>`).join('')}</ul></section>
<section class="how"><h2>${t.how[0]}</h2><div><p>${t.how[1]}</p><p>${t.how[2]}</p><p>${t.how[3]}</p></div></section>
<section id="exp"><h2>${t.menu[1]}</h2>
 <div class="jobs">${t.jobs.map((j) => `<article><h3>${j.co}</h3><p class="m">${j.role}<br>${j.date}</p><p>${j.p}</p></article>`).join('')}
 <ul>${t.past.map((p) => `<li><h3>${p[0]}</h3><p class="m">${p.slice(1).map((x) => `<span>${x}</span>`).join(' · ')}</p></li>`).join('')}</ul></div>
 <div class="facts"><div><h3>${t.skillsTitle}</h3><dl>${t.skills.map(([k, x]) => `<dt>${k}</dt><dd>${x}</dd>`).join('')}</dl></div><div><h3>${t.eduTitle}</h3>${t.edu.map((e) => `<p>${e}</p>`).join('')}</div></div>
</section>
</main>
<section id="contact" class="contact"><div><h2>${t.C[0]}</h2><p>${t.C[1]}</p></div>
 <div><p class="act"><a class="btn" href="#contact">${t.actions[0]}</a><a class="btn alt" href="#contact">${t.actions[1]}</a></p><p class="act">${t.small.map((x) => `<a class="lnk" href="#contact">${x}</a>`).join('')}</p></div>
 <footer><span>${t.H[0]}</span><a href="#contact">LinkedIn</a></footer></section>`;
};
export const init = () => {
  const reel = document.querySelector('.reel');
  const slides = [...reel.children], arts = [...document.querySelectorAll('[data-p]')];
  const pad = () => parseFloat(getComputedStyle(reel).paddingLeft);
  const mark = () => {
    const end = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 4;
    const mid = reel.scrollLeft + reel.clientWidth * 0.4;
    const on = end ? slides.at(-1) : slides.findLast((s) => s.offsetLeft <= mid) ?? slides[0];
    arts.forEach((a) => a.toggleAttribute('data-on', a.dataset.p === on.dataset.k));
  };
  reel.addEventListener('scroll', mark, { passive: true }); mark();
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    const s = slides.find((x) => x.dataset.k === b.dataset.go);
    reel.scrollTo({ left: s.offsetLeft - pad(), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }));
  let x0 = null, l0 = 0; // mouse drag; touch scrolls natively
  reel.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { x0 = e.clientX; l0 = reel.scrollLeft; reel.setPointerCapture(e.pointerId); reel.classList.add('drag'); } });
  reel.addEventListener('pointermove', (e) => { if (x0 !== null) reel.scrollLeft = l0 - (e.clientX - x0); });
  const up = () => { x0 = null; reel.classList.remove('drag'); };
  reel.addEventListener('pointerup', up); reel.addEventListener('pointercancel', up);
};
