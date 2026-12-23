// Pieces the three takes share: the chosen hero, and the working illustrations.
// Labels in L are prototype wording, not approved copy.
export const L = (t) => t.lang === 'pt' ? {
  l1: 'Líder 1', l2: 'Líder 2', sch: 'Escala nova', same: 'Abrem no mesmo instante', before: 'Antes', after: 'Depois da correção', ok: 'Abre a escala', err: 'Recebe um erro', wait: 'Abrindo…',
  idt: 'Carteira de identidade', spec: 'Exemplo', app: 'Novo cliente', filled: 'Preenchido a partir do documento', made: 'Documento e dados fictícios', f: [['Nome', 'Ana Martins'], ['Nascimento', '14/08/1991'], ['Número', '000.000.000'], ['Validade', '02/2031']], pause: 'Pausar vídeo', play: 'Reproduzir vídeo', now: 'hoje',
} : {
  l1: 'Leader 1', l2: 'Leader 2', sch: 'New schedule', same: 'Opened at the same moment', before: 'Before', after: 'After the fix', ok: 'Schedule opens', err: 'Gets an error', wait: 'Opening…',
  idt: 'Identity card', spec: 'Specimen', app: 'New customer', filled: 'Filled in from the document', made: 'Made-up document and data', f: [['Name', 'Ana Martins'], ['Date of birth', '14 Aug 1991'], ['Number', '000 000 000'], ['Valid until', 'Feb 2031']], pause: 'Pause video', play: 'Play video', now: 'now',
};
export const hero = (t) => `
<header class="top"><a class="me" href="#top">${t.H[0]}</a>
 <nav><a href="#work">${t.menu[0]}</a><a href="#exp">${t.menu[1]}</a><a href="#contact">${t.menu[2]}</a><a href="${t.langHref}">${t.menu[3]}</a></nav></header>
<section class="hero" id="top">
 <div class="photo">${t.img('portrait-wide', t.alt.me, 'fetchpriority="high"')}</div>
 <div class="say"><p class="role">${t.H[1]}</p><h1>${t.H[2]}</h1><p class="sub">${t.H[3]}</p>
  <p class="act"><a class="btn" href="#contact">${t.H[5]}</a><a class="lnk" href="#contact">${t.H[6]}</a></p></div>
</section>`;
export const intro = (t) => `<div class="intro"><p>${t.H[4]}</p><ul>${t.counters.map((c) => `<li>${c}</li>`).join('')}</ul></div>`;
export const paras = (a) => a.map((p) => `<p>${p}</p>`).join('');
export const csLink = (t) => `<p><a class="lnk" href="https://csticonsultoria.com.br">${t.csti.link}</a></p>`;

// The real Church example: two leaders open the same new schedule at once.
export const clash = (t) => { const l = L(t); return `
<div class="clash" data-mode="before">
 <div class="seg" role="radiogroup" aria-label="${l.same}"><button type="button" role="radio" aria-checked="true" data-m="before">${l.before}</button><button type="button" role="radio" aria-checked="false" data-m="after">${l.after}</button></div>
 <div class="scene"><div class="who"><b>${l.l1}</b><span class="out" data-o="1"></span></div><i class="wire"><i></i></i>
  <div class="sheet"><b>${l.sch}</b><span class="cells">${'<i></i>'.repeat(20)}</span></div>
  <i class="wire r"><i></i></i><div class="who"><b>${l.l2}</b><span class="out" data-o="2"></span></div></div>
 <p class="cap2">${l.same}</p></div>`; };
// An ID is read and a product's own form fills itself in.
export const reader = (t) => { const l = L(t); return `
<figure class="reader"><div class="idc"><div class="idh"><b>${l.idt}</b><span>${l.spec}</span></div>
  <svg viewBox="0 0 60 74" aria-hidden="true"><rect width="60" height="74" rx="5" fill="#c3cbd0"/><circle cx="30" cy="29" r="12" fill="#8b979e"/><path d="M8 74c0-17 9-26 22-26s22 9 22 26z" fill="#8b979e"/></svg>
  <dl>${l.f.map((f, i) => `<div style="--i:${i}"><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl></div>
 <div class="app"><b>${l.app}</b>${l.f.map((f, i) => `<div style="--i:${i}"><small>${f[0]}</small><span>${f[1]}</span></div>`).join('')}<p>${l.filled}</p></div>
 <figcaption class="cap2">${l.made}</figcaption></figure>`; };
export const clip = (t) => `<div class="clip"><video muted loop playsinline preload="metadata" poster="assets/csti-clip.webp" aria-label="${t.alt.csti}"><source src="assets/csti-clip.mp4" type="video/mp4"></video><button type="button" aria-label="${L(t).pause}"></button></div>`;
// Career drawn to scale. Dates come from the CV.
const spans = [[2026.17, 2027], [2023.25, 2026.2], [2022, 2025.72], [2022.08, 2023.2], [2015, 2022]];
export const career = (t) => {
  const pc = (y) => (((y - 2015) / 12) * 100).toFixed(2);
  const rows = [...t.jobs.map((j) => [j.co, j.role, j.date, j.p]), ...t.past.map((p) => [p[0], p.slice(1, -1).join(', '), p.at(-1), ''])];
  return `<div class="career"><div class="axis" aria-hidden="true">${[2015, 2017, 2019, 2021, 2023, 2025].map((y) => `<span style="left:${pc(y)}%">${y}</span>`).join('')}<span class="now">${L(t).now}</span></div>
  ${rows.map(([co, role, date, p], i) => `<article class="${p ? 'main' : ''}"><div class="lane" aria-hidden="true"><i style="left:${pc(spans[i][0])}%;width:${(pc(spans[i][1]) - pc(spans[i][0])).toFixed(2)}%"></i></div><div class="job"><h3>${co}</h3><p class="dim">${role}<span class="sep"> · </span><br>${date}</p></div>${p ? `<p class="what">${p}</p>` : ''}</article>`).join('')}</div>`;
};
export const facts = (t) => `<div class="facts"><div><h3>${t.skillsTitle}</h3><dl>${t.skills.map(([k, x]) => `<dt>${k}</dt><dd>${x}</dd>`).join('')}</dl></div><div><h3>${t.eduTitle}</h3>${paras(t.edu)}</div></div>`;
export const contact = (t) => `<h2>${t.C[0]}</h2><div><p>${t.C[1]}</p><p class="act"><a class="btn" href="#contact">${t.actions[0]}</a><a class="btn alt" href="#contact">${t.actions[1]}</a></p><p class="act">${t.small.map((x) => `<a class="lnk" href="#contact">${x}</a>`).join('')}</p></div>`;
export const foot = (t) => `<footer><span>${t.H[0]}</span><a href="#contact">LinkedIn</a></footer>`;

export const start = (t) => {
  const l = L(t), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.querySelectorAll('.clash').forEach((c) => {
    const [a, b] = c.querySelectorAll('.out'); let timer;
    const play = (mode) => {
      clearTimeout(timer); c.dataset.mode = mode;
      c.querySelectorAll('[data-m]').forEach((x) => { const on = x.dataset.m === mode; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
      const done = () => { c.classList.remove('run'); c.classList.add('done'); a.textContent = l.ok; b.textContent = mode === 'before' ? l.err : l.ok; };
      c.classList.remove('run', 'done');
      if (calm) return done();
      a.textContent = b.textContent = l.wait; void c.offsetWidth; c.classList.add('run'); timer = setTimeout(done, 1300);
    };
    const btns = [...c.querySelectorAll('[data-m]')];
    btns.forEach((x, i) => { x.onclick = () => play(x.dataset.m); x.onkeydown = (e) => { if (/Arrow/.test(e.key)) { e.preventDefault(); const n = btns[1 - i]; n.focus(); play(n.dataset.m); } }; });
    play('before');
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); play('before'); } }, { threshold: 0.6 }).observe(c);
  });
  document.querySelectorAll('.clip').forEach((c) => {
    const v = c.querySelector('video'), b = c.querySelector('button'); let held = calm;
    const show = () => { c.toggleAttribute('data-paused', v.paused); b.setAttribute('aria-label', v.paused ? l.play : l.pause); };
    v.onplay = v.onpause = show; show();
    b.onclick = () => { held = !v.paused; v.paused ? v.play() : v.pause(); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !held) v.play().catch(() => {}); else if (!e.isIntersecting) v.pause(); }, { threshold: 0.3 }).observe(c);
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: 0.3 });
  if (!calm) document.querySelectorAll('.career,.reader').forEach((x) => { x.classList.add('arm'); io.observe(x); });
};
