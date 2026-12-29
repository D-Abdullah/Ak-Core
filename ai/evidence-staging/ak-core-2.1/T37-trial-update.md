# T37: trial update of a project made from 2.0.0

Run on 2026-12-29 in throwaway clones. Source of the update: branch `agent/claude/ak-core-2.1` at `d3aec4fb` with the block of CR-053 applied (`c63788ee`). Old copy: made by `make-copy.mjs` of the tag `ak-default-v2.0.0` (`3b8acde2`). `update` below is `node <source>/tooling/update-copy/update-copy.mjs --project <project>`. The checkout has no release tag, so each report starts with `THIS CHECKOUT IS NOT A RELEASE`.

## The project's own work (committed)

Five changed files (`README.md`, `apps/api/src/main.ts`, `libs/kernel/backend/platform/package.json`, `.editorconfig`, `tsconfig.base.json`), one deleted (`libs/domain/ping/src/stock/reconcile.test.ts`), one added (`apps/api/src/bookings.ts`), one own file at a path that 2.1.0 brings (`SECURITY.md`).

**Not tried, refused:** the changed `CLAUDE.md` and the own entry in `.claude/settings.json`. The guard of the writing session refused both edits (`AK-Core guard: write to protected path`).

**Shown by the tests, not tried in the trial project** (`tooling/update-copy/update-copy.test.mjs`; the steering file there is `AGENTS.md`, no case names `CLAUDE.md`):

| Case | Shows |
|---|---|
| "joins settings that the project has changed, makes a backup, and may run twice" | own `allow` entry, `model` and `skillOverrides` stay; new entries arrive |
| "a protected file that both changed is a conflict and is not in the block" | an own steering file stays byte for byte and stays a conflict |
| "settings that are no JSON are a conflict and stay as they are" | changed settings are never overwritten |
| "the command for --settled comes only after --apply, for one file, the settings last and after the block" | the order for changed settings and a changed steering file |
| "a later --apply that has only the owner block left refuses work in one of its files" | uncommitted settings stop the run |
| "what an earlier run and the owner block wrote is not named, later work of the team is" | the same project, second start |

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

## The owner block, run afterwards in the trial project

The first try was in one shell call with a filter pattern, and the guard refused the whole call (`command word built from a glob, expansion or tilde is not allowed`). The leader then asked for the block as a call of its own; the guard let it pass. Project before it: `09072b7`, `git status` empty. Source as above (`c63788ee`), made from `d3aec4fb`: the integration branch has moved since.

| Command | Exit | Result |
|---|---|---|
| `bash <extracted block>` | 0 | backup of 11 files; 12 protected files written and the origin note; `Done` |
| the same again | 0 | `Already done ... Nothing was written.` |
| `update --apply` after a commit | 1 | nothing to write; 3 conflicts (`SECURITY.md`, `apps/api/src/main.ts`, `libs/kernel/backend/platform/package.json`), 3 kept, 0 protected |
| `check-copy.mjs <project>` | 1 | 8 findings, all files of the project's own work |
| `check-copy.mjs <project> --own-files` | 1 | 7 findings, the same without the added file |

Skills of the updated project after the block, as in the new copy: Claude 47, of them 10 with a description at the start and 2 more by path, 32 name only, 3 only the owner (one headless `/context` session, 42 listed); Codex from its files 47, 44 listed, 3 closed.

## Skills in the updated project, between `--apply` and the owner block

From the files: 47 for Claude, none name-only (no `skillOverrides`), 3 that only the owner starts, 2 with `paths`. One headless `/context` session (Claude Code 2.1.358): 42 listed, 5 of them without a description (the list is at its budget). Codex, from its files: 47, of which 44 listed.

## Checks of the writer's worktree

| Command | Exit | Result |
|---|---|---|
| `node --test tooling/update-copy/update-copy.test.mjs` | 0 | all pass (dot reporter, 98 dots) |
| `node --test tooling/copy/copy.test.mjs` | 0 | 83 of 83 |

## Update notes

`tooling/copy/UPDATE-2.1.md` got two sections: "Run the update" and "What is new in your project". **Not tried, refused:** the check of the code names in the older text about the database and `bullmq` (same guard message, for a `grep` pattern of the writer).
