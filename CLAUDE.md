# Portfolio guidance

## Branches

`develop-next` is the temporary integration branch for the from-scratch portfolio. Create every branch from it and merge back into it. `develop` and `master` hold the old v1 site: leave them alone until the new one fully works and Tiago says to move `develop-next` into `develop`. `spec/v2` is a frozen reference.

## Agent skills

### Issue tracker

GitHub Issues on `tiagoluizpoli/portifolio`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage roles, each label named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root, decisions in `docs/adr/`. See `docs/agents/domain.md`.
