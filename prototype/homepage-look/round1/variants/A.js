export const html = (t) => `
<header class="top"><a class="me" href="#top">${t.H[0]}</a>
 <nav><a href="#work">${t.menu[0]}</a><a href="#exp">${t.menu[1]}</a><a href="#contact">${t.menu[2]}</a><a href="${t.langHref}">${t.menu[3]}</a></nav></header>
<main id="top">
<section class="hero">
 <div class="photo">${t.img('portrait-wide', t.alt.me, 'fetchpriority="high"')}</div>
 <div class="say">
  <p class="role">${t.H[1]}</p>
  <h1>${t.H[2]}</h1>
  <p class="sub">${t.H[3]}</p>
  <p class="act"><a class="btn" href="#contact">${t.H[5]}</a><a class="lnk" href="#contact">${t.H[6]}</a></p>
 </div>
</section>
<section class="intro"><p>${t.H[4]}</p><ul>${t.counters.map((c) => `<li>${c}</li>`).join('')}</ul></section>

<section id="work" class="work"><h2 class="vh">${t.menu[0]}</h2>
 <article class="church">
  <div class="cap"><h3>${t.church.name}</h3><p>${t.church.meta}</p></div>
  <figure class="big">${t.img('church-board', t.alt.board)}</figure>
  <div class="under">
   <div class="txt">${t.church.p.map((p) => `<p>${p}</p>`).join('')}<p class="note">${t.church.note}</p></div>
   <figure class="ph">${t.img('church-phone', t.alt.phone)}</figure>
   <figure class="ph low">${t.img('church-phone-2', t.alt.phone2)}</figure>
  </div>
 </article>
 <div class="pair">
  <article class="csti"><figure>${t.img('csti', t.alt.csti)}</figure>
   <div class="cap"><h3>${t.csti.name}</h3><p>${t.csti.meta}</p></div>
   <div class="txt">${t.csti.p.map((p) => `<p>${p}</p>`).join('')}<p><a class="lnk" href="https://csticonsultoria.com.br">${t.csti.link}</a></p></div></article>
  <article class="gra"><figure>${t.img('graziago-printer', t.alt.printer)}</figure>
   <div class="cap"><h3>${t.graziago.name}</h3><p>${t.graziago.meta}</p></div>
   <div class="txt"><p>${t.graziago.p[0]}</p></div></article>
 </div>
</section>

<section class="split offers"><h2>${t.offersTitle}</h2>
 <ul>${t.offers.map((o) => `<li><h3>${o.h}</h3><p>${o.p}</p></li>`).join('')}</ul></section>

<section class="how"><h2>${t.howTitle}</h2>
 <p class="lead">${t.how[0]}</p>
 <div class="cols"><p>${t.how[1]}</p><p>${t.how[2]}</p><p>${t.how[3]}</p></div></section>

<section id="exp" class="split exp"><h2>${t.menu[1]}</h2><div>
 ${t.jobs.map((j) => `<article class="job"><p class="when">${j.date}</p><div><h3>${j.co}</h3><p class="r">${j.role}</p><p>${j.p}</p></div></article>`).join('')}
 ${t.past.map((p) => `<article class="job s"><p class="when">${p.at(-1)}</p><div><h3>${p[0]}</h3><p class="r">${p.slice(1, -1).join(', ')}</p></div></article>`).join('')}
 <div class="facts"><div><h3>${t.skillsTitle}</h3><dl>${t.skills.map(([k, x]) => `<dt>${k}</dt><dd>${x}</dd>`).join('')}</dl></div>
 <div><h3>${t.eduTitle}</h3>${t.edu.map((e) => `<p>${e}</p>`).join('')}</div></div>
</div></section>

<section id="contact" class="contact"><h2>${t.C[0]}</h2><div><p>${t.C[1]}</p>
 <p class="act"><a class="btn" href="#contact">${t.actions[0]}</a><a class="btn alt" href="#contact">${t.actions[1]}</a></p>
 <p class="act sm">${t.small.map((x) => `<a class="lnk" href="#contact">${x}</a>`).join('')}</p></div></section>
</main>
<footer><span>${t.H[0]}</span><a href="#contact">LinkedIn</a></footer>`;
