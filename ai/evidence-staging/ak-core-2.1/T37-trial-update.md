# T37: trial update of a project made from 2.0.0

Run on 2026-12-29 in throwaway clones. Source of the update: branch `agent/claude/ak-core-2.1` at `d3aec4fb` with the block of CR-053 applied (`c63788ee`). Old copy: made by `make-copy.mjs` of the tag `ak-default-v2.0.0` (`3b8acde2`). `update` below is `node <source>/tooling/update-copy/update-copy.mjs --project <project>`. The checkout has no release tag, so each report starts with `THIS CHECKOUT IS NOT A RELEASE`.

## The project's own work (committed)

Five changed files (`README.md`, `apps/api/src/main.ts`, `libs/kernel/backend/platform/package.json`, `.editorconfig`, `tsconfig.base.json`), one deleted (`libs/domain/ping/src/stock/reconcile.test.ts`), one added (`apps/api/src/bookings.ts`), one own file at a path that 2.1.0 brings (`SECURITY.md`).

**Not tried, refused:** the changed `CLAUDE.md` and the own entry in `.claude/settings.json`. The guard of the writing session refused both edits (`AK-Core guard: write to protected path`). `node --test tooling/update-copy/` has cases for an owner block on changed settings.

## Runs, in this order

| Command | Exit | Result |
|---|---|---|
| `update` | 1 | Nothing written. 304 to update, 584 to add, 1032 same, 2 kept, 4 conflicts, 1 removed by the project, 12 protected, 1 own |
| `update --apply`, with one uncommitted file of the update | 2 | Nothing written; the file is named |
| `update --apply` | 1 | 888 files written; the same numbers |
| SHA-256 of the 5 changed files, the added one and `SECURITY.md` | 0 | all 7 byte for byte the same; the deleted file still missing |
| `update --apply` again, after a commit | 1 | 0 updated, 0 added, `git status` empty |
| `update --apply --restore <deleted file>` | 1 | 1 file written; the 7 files the same |
| `update --apply --settled README.md` | 1 | only the origin note changes; 3 conflicts left |
| `update --apply`, with an uncommitted file in conflict | 2 | Nothing written; the file is named |
| Project in the subfolder `app/` of a larger repository: `update --apply` | 1 | the same numbers; nothing outside `app/` changed |
| `check-copy.mjs <project>` | 1 | 26 findings, without the owner block |
| `check-copy.mjs <project> --own-files` | 1 | 25 findings, without the owner block |

The 4 conflicts: `README.md`, `SECURITY.md`, `apps/api/src/main.ts`, `libs/kernel/backend/platform/package.json`. The 26 findings: the 12 protected files not yet written, 8 files of the project's own, 5 named paths of the two missing workflows, 1 missing table "Tool routing".

**Not tried, refused:** the owner block, its second run, and with it `check-copy.mjs` and the skills of the finished project. The writer's shell call that held the block also held a filter with a pattern, and the guard refused the whole call: `command word built from a glob, expansion or tilde is not allowed: ^?? (use a literal path)`.

## Skills in the updated project, before the owner block

From the files: 47 for Claude, none name-only (no `skillOverrides`), 3 that only the owner starts, 2 with `paths`. One headless `/context` session (Claude Code 2.1.358): 42 listed, 5 of them without a description (the list is at its budget). Codex, from its files: 47, of which 44 listed.

## Checks of the writer's worktree

| Command | Exit | Result |
|---|---|---|
| `node --test tooling/update-copy/update-copy.test.mjs` | 0 | all pass (dot reporter, 98 dots) |
| `node --test tooling/copy/copy.test.mjs` | 0 | 83 of 83 |

## Update notes

`tooling/copy/UPDATE-2.1.md` got two sections: "Run the update" and "What is new in your project". **Not tried, refused:** the check of the code names in the older text about the database and `bullmq` (same guard message, for a `grep` pattern of the writer).
