# docs-code-drift-audit

## Steps

1. Run the four checks of the skill. `drift.mjs` without arguments reads the pages that say what is there now: `README.md`, `AGENTS.md`, `CLAUDE.md`, pages under `apps/`, `libs/`, `infra/`, `scripts/` and `docs/05` to `docs/14` (not `09`). Name a file to check it alone, also a requirement or a plan.
2. Run each command that a reader is told to run, once. A command that starts, stops or deletes data is run on a local stack only; `down --volumes` is never run to test a page.
3. Read what no script reads: what a feature does, who may do it, limits, order of steps. Take each such sentence to the code or a test.
4. Report each finding as: page and line, what it says, what is true, how you know. Fix the page when the code is right. When the code may be the fault, record the conflict and ask; do not rewrite the page to match a bug.

## What `drift.mjs` compares

| Statement | Compared with |
|---|---|
| a path alone in code marks, under `apps/`, `libs/`, `scripts/`, `tooling/`, `infra/`, `docs/`, `design/`, `ai/`, `.claude/`, `.github/` | the file system (from the root or from the page) |
| `node x.mjs`, `bash x.sh` | the same |
| `pnpm name` | the scripts of the root `package.json` |
| `docker compose up name` and the like | the services of the compose files |
| a row of a table headed "Setting, Default" | the `${NAME:-default}` of the compose files |

Exit 0: no finding. 1: findings. 2: nothing was compared, which counts as a failed check.

## Findings that are not faults

Seen on a new copy of the project before anything was changed:

| Finding | Why | Do |
|---|---|---|
| `docs/02-business/BRS.md is not there` and the other document homes in `docs/README.md` | the index names each document before it is written | ignore while its row says "not started" |
| `default: POSTGRES_APP_USER is said to be "set-setting.js"` in `apps/README.md` | the script reads a later table as a settings table | ignore this one |
| `../debug-kit/trace.mjs is not there` in `apps/README.md` | **a real leftover**: the note "in the template" means nothing in a project | remove the note |

A line that names a missing thing on purpose may end with `<!-- drift-ignore -->`. Never add it to hide a statement that should be true.
