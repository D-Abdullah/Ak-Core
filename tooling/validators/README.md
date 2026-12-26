# `tooling/validators/` — checks

| | |
|---|---|
| Purpose | Commands that prove a claim about the repository, the agent setup or the design system |
| Owner | The Orchestrator. A check is never weakened to make it pass |

| File | Checks | Run it |
|---|---|---|
| `check-references.mjs` | Links, requirement IDs and paths in Markdown files | Before every pull request |
| `scan-secrets.mjs` | Known secret formats in files, and in commits with `--commits refs/remotes/origin/main`. Known fakes: `scan-secrets.allow.json` | Before every pull request |
| `check-language.mjs` | No Arabic letters in added lines, new file names, commit messages or the branch name since `origin/main` (`--base <ref>`). Product content and test data: `check-language.allow.json`. `--text <file>...` checks whole files with no allow list | Before every pull request; `--text` on its title and body, and on release notes |
| `check-root.mjs` | No document, picture, data sheet or archive in the repository root, tracked or new. The allowed entry files are listed in the script | Before every pull request |
| `check-agent-setup.sh` | The installed agent setup, AC-01 to AC-10 | On the owner's machine after a setup change |
| `ds-qa-round.sh` | Build and QA of AK Default from a clean copy | Before a design-system release |
| `ds-checksums.sh` | Writes `design/ak-default/SHA256SUMS` from the staged content; with `--check` it only compares, with the list in the folder and with the staged list. Refuses a folder with other bytes than git has staged | After every change under `design/ak-default/` |
| `ds-codex-audit.sh` | Codex audit of the files of AK Default that changed since a reviewed commit, in three limited review packs: `<round-dir> --base <commit>`, with a new folder for each run. Record the checks with `review.mjs check` first. Its summary counts the changed files that no part holds | Before a design-system release |
| `apply-crs.sh` | Applies the diffs of the CP-2 change requests in order | With such a change request |
| `inventory.mjs` | Lists every file with its size and hash | When an inventory is needed |
| `restructure-prep04.sh` | Historical record: the restructure of 7 December 2026. Never run it again | Never |
| [tests/](tests/) | Unit tests: `node --test 'tooling/validators/tests/*.test.mjs'` | After a change of a `.mjs` file or of `ds-checksums.sh` |

**Does not belong here:** results (`ai/evidence-staging/` for a gate or a release, otherwise the pull request), tests of the agent setup ([`tooling/tests/`](../tests/README.md)).
