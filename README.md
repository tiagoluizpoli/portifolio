# Tiago Poli, portfolio

A static [Astro](https://astro.build/) site on Cloudflare Workers, in English at `/` and Portuguese at `/pt/`.

## Run it

You need the Node version in `.tool-versions` (Astro 7 needs 22.23.4 or newer) and Yarn 1.

```sh
yarn install
yarn dev            # local server with reload
yarn build          # type check, then build into .cloudflare/output
yarn preview        # serve that build in Cloudflare's local runtime (workerd)
```

### Contact settings

The email address and WhatsApp number are never written in this repo. Every build, `yarn dev` and `yarn test`
need them as environment variables, and a missing or malformed one stops the build with a message naming it:

```sh
export CONTACT_EMAIL='someone@example.com'
export WHATSAPP_NUMBER='+00 00 00000-0000'   # +, spaces, dashes and brackets are fine; the link uses the digits
export CONTACT_STAND_INS=allow               # only with the stand-ins above
```

Stand-ins (an `@example.com` address or an all-zero number) are refused unless `CONTACT_STAND_INS=allow`, so the
deployed build can only use the real values. CI uses stand-ins on pull requests and other branches, and the
repository secrets `CONTACT_EMAIL` and `WHATSAPP_NUMBER` on pushes to `develop-next`. Tests compare the links with
these settings without printing them.

### Address

Build without `SITE_ENV` for the test address. `SITE_ENV=production yarn build` builds for `https://tiagopoli.dev`.
Addresses live in `src/site.ts`; every build except production sends `X-Robots-Tag: noindex` on every response.

## Text

All copy is in `src/content/en.ts` and `src/content/pt.ts`, one key per page section, both checked against
`src/content/types.ts`. A missing or extra field fails `yarn build`.

## Test

```sh
yarn lint
yarn typecheck
yarn build
yarn playwright install chromium   # once
yarn test                           # Playwright and axe against the build, at desktop and phone width
```

The tests run on the built site, so build first. To check the live site's build, run both with `SITE_ENV=production`:
the tests then expect no "noindex" and `https://tiagopoli.dev` in canonical links, the sitemap and robots.txt.

Unknown addresses get `404.html`, or `pt/404.html` under `/pt/`, with status 404 (Cloudflare's `404-page`
handling in `cloudflare.config.ts`). The link preview images and favicon in `public/` are made from the approved
portrait, cropped and resized only.

## CVs

`/cv/en` and `/cv/pt` stream `cv/cv-en.pdf` and `cv/cv-pt.pdf` from the private R2 bucket `portfolio` (binding
`CV` in `cloudflare.config.ts`), read on every request. To replace a CV, upload a file under the same key: the next
download serves it, with no deploy. Anything else under `/cv/` is a 404. Locally the route reads Cloudflare's
simulated R2 in `.cloudflare/state`; `tests/cv.spec.ts` puts small fake PDFs there, never the real files.

## Deploy

Nobody deploys by hand. `.github/workflows/ci.yml` runs lint, type check, build and tests on every push and pull
request. On a push to `develop-next` it then deploys that same build to `https://develop.tiagopoli.dev` with the
Cloudflare `cf` CLI (`cloudflare.config.ts`). It needs the repository secrets `CLOUDFLARE_API_TOKEN`,
`CLOUDFLARE_ACCOUNT_ID`, `CONTACT_EMAIL` and `WHATSAPP_NUMBER`. A failed check stops the deploy and leaves the
current site up.

To check a deploy without uploading anything: `yarn build && yarn cf deploy --prebuilt --dry-run --no-provision`.
