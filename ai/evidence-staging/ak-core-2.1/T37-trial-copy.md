# T37: trial copy

Run on 2026-12-29 in throwaway clones with a throwaway remote. Source: branch `agent/claude/ak-core-2.1` at `d3aec4fb`; the block of `docs/change-requests/CR-053-owner-block.md`, as it stands, added `c63788ee`. Claude Code 2.1.358, Node 24.23.0. Docker compose name `ak21t37`, web port 47890, 92,988 MiB free before.

| Command | Exit | Result |
|---|---|---|
| The block of CR-053 | 0 | `DONE: CR-053 is in this branch`; hook tests 810 passed, 0 failed |
| `node tooling/copy/rehearse.mjs <empty folder>` | 0 | 49 steps, 0 failed |
| `node tooling/copy/check-copy.mjs <copy>` | 0 | 1940 files, 0 findings |
| `docker compose run --rm --build tools` | 0 | 24 test files, 234 tests passed; lint and checks passed |
| `docker compose up --build --wait` | 0 | all services healthy |
| `bash scripts/app/flow-test.sh` | 0 | `flow test passed`; page tests 20 of 20 |
| `bash infra/caddy/web-test.sh` | 0 | `web server test passed` |
| `docker compose run --rm --build --no-deps tools pnpm audit` | 0 | `No known vulnerabilities found` |
| `docker compose --profile tools down --volumes --rmi local` | 0 | containers, volumes and images removed |

## Lock files

The 4 lock files of the repository and of the copy have the same SHA-256: three below `design/ak-default/` and the skeleton's `pnpm-lock.yaml`. `npm audit --package-lock-only` in `qa`, `platforms/angular` and `platforms/expo`: exit 0, 0 vulnerabilities each. `pnpm audit` as above. No package has a known advisory on this day.

| Package of the alerts | Versions in the lock files |
|---|---|
| `cron-parser` | 5.10.1 (pnpm) |
| `minimatch` | 11.0.10 and 11.0.22 (pnpm), 11.0.10 (`expo`) |
| `node-forge` | 1.5.0 (`expo`) |

## Skills in the new copy

| | Claude Code | Codex |
|---|---|---|
| Skills | 47 | 47 |
| With description at the start | 10; 2 more only after a matching file (`ak-angular`, `ak-backend`) | none, Codex lists names |
| Name only | 32, the same as `docs/standards/skills-loading.md` section 7 | 44 |
| Only the owner starts | 3 (`ak-release-staging`, `ak-release-production`, `ak-sync`) | the same 3, not listed |

Claude: from the files, and from one headless `/context` session started as `tooling/evals/routing/run.mjs` starts one (0 turns, 42 of the copy's skills listed, 32 of them below 20 tokens). Codex: from the files only.

## README of the copy

Its table "Skills" named 13 of the 47 skills and did not say how the rest are found. Corrected afterwards in `tooling/copy/edition/files/README.md.tpl` and the root `README.md`; the copy above was made before that.
