export const html = (t) => `
<div class="page">
<aside>
 <div class="id">${t.img('portrait', t.alt.me)}<div><p class="nm">${t.H[0]}</p><p class="ro">${t.H[1]}</p></div></div>
 <nav>${[['work', t.menu[0]], ['offers', t.offersTitle], ['how', t.howTitle], ['exp', t.menu[1]], ['contact', t.menu[2]]].map(([i, x]) => `<a href="#${i}">${x}</a>`).join('')}</nav>
 <div class="do"><a class="btn" href="#contact">${t.H[5]}</a><a class="btn alt" href="#contact">${t.H[6]}</a><a class="lang" href="${t.langHref}">${t.lang === 'en' ? 'Português' : 'English'}</a></div>
</aside>
<main id="top">
<section class="hero"><h1>${t.H[2]}</h1>
 <div class="two"><p>${t.H[3]}</p><p>${t.H[4]}</p></div></section>
<section id="work"><h2 class="vh">${t.menu[0]}</h2>
 <article>
  <div class="strip s1"><figure>${t.img('church-board-crop', t.alt.board)}</figure><figure>${t.img('church-phone', t.alt.phone)}</figure></div>
  <div class="desc"><div><h3>${t.church.name}</h3><p class="m">${t.church.meta.replaceAll(' · ', '<br>')}</p></div><div><p>${t.church.p[0]}</p></div><div><p>${t.church.p[1]}</p><p class="m">${t.church.note}</p></div></div>
 </article>
 <article>
  <div class="strip s2"><figure>${t.img('csti-phone', t.alt.cstiPhone)}</figure><figure>${t.img('csti', t.alt.csti)}</figure></div>
  <div class="desc"><div><h3>${t.csti.name}</h3><p class="m">${t.csti.meta.replaceAll(' · ', '<br>')}</p></div><div><p>${t.csti.p[0]}</p></div><div><p>${t.csti.p[1]}</p><p><a class="lnk" href="https://csticonsultoria.com.br">${t.csti.link}</a></p></div></div>
 </article>
 <article>
  <div class="strip s3"><figure>${t.img('graziago', t.alt.gra)}</figure><figure>${t.img('graziago-printer', t.alt.printer)}</figure></div>
  <div class="desc"><div><h3>${t.graziago.name}</h3><p class="m">${t.graziago.meta}</p></div><div class="w"><p>${t.graziago.p[0]}</p></div></div>
 </article>
</section>
<section id="offers"><h2>${t.offersTitle}</h2><div class="three">${t.offers.map((o) => `<div><h3>${o.h}</h3><p>${o.p}</p></div>`).join('')}</div></section>
<section id="how"><h2>${t.howTitle}</h2><div class="howg"><p class="lead">${t.how[0]}</p><div><p>${t.how[1]}</p><p>${t.how[2]}</p><p>${t.how[3]}</p></div></div></section>
<section id="exp"><h2>${t.menu[1]}</h2>
 <table><tbody>${t.jobs.map((j) => `<tr><td class="d">${j.date}</td><th scope="row">${j.co}<span>${j.role}</span></th><td>${j.p}</td></tr>`).join('')}
 ${t.past.map((p) => `<tr><td class="d">${p.at(-1)}</td><th scope="row">${p[0]}</th><td>${p.slice(1, -1).join(', ')}</td></tr>`).join('')}</tbody></table>
 <div class="facts"><h3>${t.skillsTitle}</h3><dl>${t.skills.map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}</dl>
 <h3>${t.eduTitle}</h3><div class="edu">${t.edu.map((e) => `<p>${e}</p>`).join('')}</div></div>
 <p class="count">${t.counters.map((c) => `<span>${c}</span>`).join('')}</p></section>
<section id="contact"><h2>${t.C[0]}</h2><p>${t.C[1]}</p><p class="acts"><a class="btn" href="#contact">${t.actions[0]}</a><a class="btn alt" href="#contact">${t.actions[1]}</a>${t.small.map((x) => `<a class="lnk" href="#contact">${x}</a>`).join('')}</p></section>
<footer><span>${t.H[0]}</span><a href="#contact">LinkedIn</a></footer>
</main></div>`;
export const init = () => {
  const links = [...document.querySelectorAll('aside nav a')];
  const secs = links.map((a) => document.querySelector(a.hash));
  const mark = () => {
    const on = secs.findLastIndex((s) => s.getBoundingClientRect().top < innerHeight * 0.4);
    links.forEach((a, i) => (i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', mark, { passive: true }); mark();
};
