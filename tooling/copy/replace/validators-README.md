# Checks

| File | Checks | Run it |
|---|---|---|
| `check-references.mjs` | Links, IDs and paths in Markdown files | Before every pull request |
| `scan-secrets.mjs` | Known secret formats in files and, with `--commits`, in commits. Known fakes: `scan-secrets.allow.json` | Before every pull request |
| `check-language.mjs` | No Arabic letters outside the files of `check-language.allow.json`; `--text` checks whole files | Before every pull request |
| `check-root.mjs` | No document, picture or archive in the repository root | Before every pull request |
| `ds-checksums.sh` | Writes or checks `design/ak-default/SHA256SUMS` from the staged content | After every change under `design/ak-default/` |
| `ds-qa-round.sh` | Build and QA of the design system from a clean copy | Before a design-system release |
| `tests/` | Unit tests of these checks, run with `node --test` | After a change of one of these files |

A check is never weakened to make it pass.
