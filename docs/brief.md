# Portfolio brief

Status: approved by Tiago on 2026-12-22.

This is the summary. The detail behind each decision stays in its linked ticket; the map is [New portfolio from scratch](https://github.com/tiagoluizpoli/portifolio/issues/48).

## Goal

One landing page, in English and Portuguese, that shows recruiters and companies what Tiago can do and gets them to write to him. When the two audiences conflict, recruiters win.

- **Message:** "I help companies run better with technology, and I care how it turns out."
- **Title:** Senior Software Engineer. Never "AI engineer", freelancer or agency.
- **Main action:** Get in touch. Second: download the CV.
- **Honesty:** nothing invented or unmeasured, no confidential details, illustrations never presented as evidence.

Detail: [positioning](https://github.com/tiagoluizpoli/portifolio/issues/50).

## What the old attempt leaves us

| | |
|---|---|
| **Keep** | Career facts, `/` and `/pt/`, SEO logic, accessible navigation behaviour, accessibility and speed targets |
| **Rework** | Message, projects, contact, GitHub counters |
| **Drop** | The whole look, every image, the database, the admin page |

Small pieces are copied by hand from the second attempt (`spec/v2`, since deleted; last commit `83c45270`). Detail: [audit](https://github.com/tiagoluizpoli/portifolio/issues/49).

## What each example proves

| Offer | Proof |
|---|---|
| Build a web product from start to finish | Church (his own, in development), TIVIT |
| Build a fast website for a business | CSTI (live, partner company), Graziago Impressões (his family's) |
| Put AI to work inside a product | Document reading at TIVIT |

- Coforge is "worked on"; TIVIT is "led", with one other engineer.
- Automation and .NET modernization are not offered.
- Church screenshots use made-up data. Only CSTI gets a link.

Detail: [evidence map](https://github.com/tiagoluizpoli/portifolio/issues/51), [supplied files](https://github.com/tiagoluizpoli/portifolio/issues/52).

## Page structure

Hero, Work, What I can do for you, How I work, Experience, Contact, Footer. No form, GitHub link, partners section or developer guidance line in the first release. Detail: [site structure](https://github.com/tiagoluizpoli/portifolio/issues/55).

## Copy

Use the [working copy](https://github.com/tiagoluizpoli/portifolio/blob/357428824c88cf585c993e7953157c2c5daccc83/docs/content/homepage-copy.md) in both languages, with two additions:

- **Counters:** building software since 2015, **all-time** GitHub contributions, days active in the last year. This replaces "contributions in the last year" in the copy file.
- **Illustration labels:** the table below. The Portuguese must sound like Brazilian speech, not a translation, and gets another pass during polish. The same goes for the section titles "O que posso fazer por você" and "Como trabalho".

| Where | English | Portuguese |
|---|---|---|
| Church example | Leader 1 / Leader 2 | Líder 1 / Líder 2 |
| | New schedule | Nova escala |
| | Opened at the same moment | Os dois abrem ao mesmo tempo |
| | Before / After the fix | Antes / Depois da correção |
| | Opening… / Schedule opens / Gets an error | Abrindo… / Escala aberta / Deu erro |
| Identity card | Identity card / Specimen | RG / Modelo |
| | New customer | Cadastro de cliente |
| | Name / Date of birth / Number / Valid until | Nome / Data de nascimento / Número / Validade |
| | Filled in from the document | Preenchido a partir do documento |
| | Made-up document and data | Documento e dados fictícios |
| Video button | Pause video / Play video | Pausar vídeo / Reproduzir vídeo |
| Identity card button | Pause animation / Play animation | Pausar animação / Reproduzir animação |
| Timeline | now | hoje |

## Look

A dark page that grows out of Tiago's portrait: Hanken Grotesk, full-width bands in black, charcoal and light stone, projects side by side, offers shown with working illustrations. No tan below the hero. The hero stays as approved, and his face is never altered.

Reference: [the chosen prototype](https://github.com/tiagoluizpoli/portifolio/tree/cb4a85ba250a3a2fd55dad2e9a85262651041fb3/prototype/homepage-look). Detail: [visual direction](https://github.com/tiagoluizpoli/portifolio/issues/57).

## Technology

Static Astro 7 with Tailwind on Cloudflare Workers. Two small server functions: GitHub counters and CV downloads. Text lives in typed files, one per language. Build on Tiago's personal computer, because Astro 7 crashes on the home server.

- **Domain:** `tiagopoli.dev`, registered on 2026-12-23. Test address: `develop.tiagopoli.dev`, hidden from search engines.
- **CVs:** in Cloudflare R2, replaceable without a code change. If R2 doesn't work out, they go in the repo.
- **Email and WhatsApp number:** supplied as settings when the site is built, not written in this public repo.

Detail: [technical base](https://github.com/tiagoluizpoli/portifolio/issues/58).

## Plan

Phases 1 to 3 are the first release. File names are the expected shape; the spec may adjust them.

### Phase 1: working skeleton

| | |
|---|---|
| **Result** | The hero and Contact, in both languages, on the test address |
| **Routes** | `/`, `/pt/` |
| **Removes** | v1's `src/`, `index.html`, `public/`, Vite, Tailwind 3 and TypeScript config, `Dockerfile`, `docker-compose.yml`, `nginx.conf`, `.github/workflows/main.yml`. Only on `develop-next`; v1 stays on `develop` and `master`. |
| **Adds** | Astro and Cloudflare config, layout, text files per language, hero, contact, a check-and-deploy workflow |
| **Verified by** | A push to `develop-next` updates the test address; a missing translation fails the build; Tiago opens both languages on his phone |

### Phase 2: full page

| | |
|---|---|
| **Result** | All seven sections with real copy and images |
| **Routes** | `/cv/en`, `/cv/pt`, the counter function, `/sitemap.xml`, `/robots.txt`, a 404 page |
| **Adds** | The other sections, web-sized images, a light CSTI recording, link previews, favicon, visitor statistics |
| **Verified by** | Checks pass: build, translations, links, basic accessibility, counter test. Counters fall back to the saved number when GitHub fails. Replacing a CV in R2 changes the download with no deploy. Tiago reads both languages. |

### Phase 3: polish and launch

| | |
|---|---|
| **Polish** | Tiago runs the `impeccable` passes himself, in fresh sessions, starting with "What I can do for you". He decides when it is enough. |
| **Launch** | `develop-next` goes into `develop`, then `develop` into `master`. The test address then follows `develop`. The old portfolio address redirects to `tiagopoli.dev`. Uptime Kuma watches the live address. |
| **Verified by** | Tiago approves the test address before the switch. Afterwards: both languages, both CVs, the contact links and the redirect work on the live site. |

**Way back:** v1 stays available for two weeks. Removing the redirect brings it back.

### Phase 4: after launch

- Two weeks later, turn off the parts only v1 uses.
- GitHub link, after [Decide what my public GitHub shows](https://github.com/tiagoluizpoli/portifolio/issues/61).
- Automation offer, after [Choose one automation to show as a public example](https://github.com/tiagoluizpoli/portifolio/issues/60).
- Developer guidance line, after the call checklist exists and about five developers have tried it. Detail: [guidance offer](https://github.com/tiagoluizpoli/portifolio/issues/54).
- Graziago link, once its page changes are done.
- Projects page, and a partners section once there is a second partner.

## Tiago's tasks

| Task | Needed by |
|---|---|
| Buy `tiagopoli.dev` | Done |
| Turn on R2 | Phase 2 |
| Read the Portuguese CV | Any time; it can be replaced after launch |
| Bring LinkedIn in line with the CV | Launch week, doesn't block |

## After approval

The map closes. The next step is one spec covering phases 1 to 3, then its tickets.
