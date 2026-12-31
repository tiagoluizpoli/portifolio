# Portfolio guidance

## Branches

Create every branch from `develop` and merge back into it: a push there deploys the test address. `master` is the live site, https://tiagopoli.dev: move `develop` into it only when Tiago says so. `v1` keeps the old site's code, and `spec/v2` is a frozen reference.

## Agent skills

### Issue tracker

GitHub Issues on `tiagoluizpoli/portifolio`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage roles, each label named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root, decisions in `docs/adr/`. See `docs/agents/domain.md`.
