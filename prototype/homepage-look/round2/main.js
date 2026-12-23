// PROTOTYPE round 2: three takes on the page below the chosen hero, ?variant=A|B|C&lang=en|pt
const q = new URLSearchParams(location.search);
const names = { A: 'Rooms', B: 'Panels', C: 'Sheets' };
const v = names[q.get('variant')] ? q.get('variant') : 'A';
const lang = q.get('lang') === 'pt' ? 'pt' : 'en';
const col = lang === 'pt' ? 1 : 0;

// The approved copy is parsed from copy.md so no variant can drift from it.
const md = await (await fetch('copy.md')).text();
const s = {};
for (const part of md.split(/^## /m).slice(1)) {
  const [title, ...lines] = part.split('\n');
  s[title.trim()] = lines
    .filter((l) => l.startsWith('|')).slice(2)
    .map((l) => l.split('|').slice(1, 3)[col].trim().replace(/\*\*|^\[|\]$/g, ''));
}
const pt = lang === 'pt';
const W = s.Work, H = s.Hero, O = s['What I can do for you'], X = s.Experience, C = s.Contact;
const dots = (t) => t.split(' · ');
const t = {
  lang, H, C,
  menu: dots(s.Menu[0]),
  langHref: `?variant=${v}&lang=${pt ? 'en' : 'pt'}`,
  counters: dots(H[7]),
  church: { name: W[0], meta: W[1], p: [W[2], W[3]], note: W[4] },
  csti: { name: W[5], meta: W[6], p: [W[7], W[8]], link: W[9] },
  graziago: { name: W[10], meta: W[11], p: [W[12]] },
  offersTitle: pt ? 'O que posso fazer por você' : 'What I can do for you',
  offers: [0, 2, 4].map((i) => ({ h: O[i], p: O[i + 1] })),
  howTitle: pt ? 'Como trabalho' : 'How I work',
  how: s['How I work'],
  jobs: [0, 3].map((i) => { const [co, role] = dots(X[i]); return { co, role, date: X[i + 1], p: X[i + 2] }; }),
  past: [6, 7, 8].map((i) => dots(X[i])),
  skillsTitle: X[9],
  skills: [10, 11, 12, 13].map((i) => X[i].split(/: (.*)/).slice(0, 2)),
  eduTitle: X[14], edu: [X[15], X[16]],
  actions: dots(C[2]), small: dots(C[3]),
  img: (n, alt = '', a = '') => `<img src="assets/${n}.webp" alt="${alt}" ${a}>`,
  alt: pt
    ? { me: 'Retrato de Tiago Poli', board: 'Church: montagem da escala de janeiro de 2027', phone: 'Church no celular: próxima escala do voluntário', phone2: 'Church no celular: minha escala', leader: 'Church: página inicial de um líder', csti: 'Página inicial da CSTI com o escritório 3D', cstiPhone: 'Site da CSTI no celular', gra: 'Página inicial da Graziago Impressões', printer: 'Tabela de preços e impressora animada da Graziago' }
    : { me: 'Portrait of Tiago Poli', board: 'Church: building the January 2027 schedule', phone: 'Church on a phone: a volunteer’s next shift', phone2: 'Church on a phone: my schedule', leader: 'Church: a leader’s home page', csti: 'CSTI home page with the 3D office', cstiPhone: 'CSTI site on a phone', gra: 'Graziago Impressões home page', printer: 'Graziago price list and animated printer' },
};
document.documentElement.lang = pt ? 'pt-BR' : 'en';

const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `variants/${v}.css` });
await new Promise((ok) => { css.onload = ok; document.head.append(css); });
const mod = await import(`./variants/${v}.js`);
document.getElementById('app').innerHTML = mod.html(t);
mod.init?.(t);
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

const keys = Object.keys(names);
const go = (d) => { q.set('variant', keys[(keys.indexOf(v) + d + 3) % 3]); location.search = q; };
const bar = document.createElement('div');
bar.className = 'proto';
bar.innerHTML = `<button aria-label="Previous variant">←</button><span>${v} · ${names[v]}</span><button aria-label="Next variant">→</button>`;
const [prev, next] = bar.querySelectorAll('button');
prev.onclick = () => go(-1); next.onclick = () => go(1);
document.body.append(bar);
addEventListener('keydown', (e) => {
  if (e.target.closest?.('input,textarea,[contenteditable],[role=radio],dialog')) return;
  if (e.key === 'ArrowLeft') go(-1);
  if (e.key === 'ArrowRight') go(1);
});
