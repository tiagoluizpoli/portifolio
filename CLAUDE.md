# Portfolio guidance

## Branches

Create every branch from `develop` and merge back into it: a push there deploys the test address. `master` is the live site, https://tiagopoli.dev: move `develop` into it only when Tiago says so. `spec/v2` is a frozen reference. The old site (v1) is gone; its code is in the history up to `68ced24b`.

## Agent skills

### Issue tracker

GitHub Issues on `tiagoluizpoli/portifolio`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage roles, each label named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root, decisions in `docs/adr/`. See `docs/agents/domain.md`.
