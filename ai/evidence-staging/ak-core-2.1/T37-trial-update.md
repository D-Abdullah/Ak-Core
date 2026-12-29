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

## Why this first trial ends with findings (added in T40, 2026-12-29)

It does not meet the check of T37 ("both copies pass `check-copy.mjs`") and was not able to: `check-copy.mjs` compares a project with an untouched copy, so each file with work of the project is a finding, and the three conflicts were never joined or settled. The 8 findings after the block are:

| Finding | Why |
|---|---|
| `README.md`, `.editorconfig`, `tsconfig.base.json` | changed by the project |
| `apps/api/src/main.ts`, `libs/kernel/backend/platform/package.json` | changed by the project, conflict left open |
| `SECURITY.md` | the project's own page at a path that 2.1.0 brings, conflict left open |
| `apps/api/src/bookings.ts` | added by the project |
| `ai/CHANGES-FROM-AK-CORE.md` | still lists the three open files |

The list is worked out from the stored output of the run before the block (26 lines), less the 18 that the block closes (12 protected files, 5 paths named in the two missing workflows, 1 missing table); the output after the block was not stored.

## The missing proof: an untouched copy, to the end (T40, 2026-12-29)

A project made by `make-copy.mjs` of the tag `ak-default-v2.0.0`, with no change of its own, committed (`check-copy.mjs` of 2.0.0: 0 findings). Source: a clean clone of `agent/claude/ak-core-2.1-T40` at `a1cb7c65`. The checkout has no release tag, so each report starts with `THIS CHECKOUT IS NOT A RELEASE`. Linux, Node 24.

| Command | Exit | Result |
|---|---|---|
| `update` | 0 | nothing written |
| `update --apply`, then a commit | 0 | 903 files written (317 updated, 586 added), 1025 same, 0 conflicts, 12 protected |
| the owner block, as a call of its own, then a commit | 0 | backup of 11 files; 12 protected files and the origin note written |
| `update` | 0 | 0 to update, 1940 same, 0 conflicts, 0 protected |
| `check-copy.mjs <project>` | 0 | 1941 files, **0 findings** |
| A fresh copy of the same source, `check-copy.mjs` | 0 | 1941 files, 0 findings |

No step beyond these was asked for by the report: an untouched copy has no conflict to settle.

A third project had its own `README.md`, `.editorconfig`, `apps/api/src/main.ts` and `SECURITY.md` (source at `6125b4b0`):

| Command | Exit | Result |
|---|---|---|
| `update`, then `update --apply` and a commit | 1, 1 | 3 conflicts (`README.md`, `SECURITY.md`, `apps/api/src/main.ts`) |
| `--settled README.md`, then `--settled apps/api/src/main.ts` without a commit between | 1, 2 | the second refuses: the origin note is not committed |
| a commit after each `--settled`, the three files | 1, 1, 0 | no conflict left |
| the owner block, a commit, `update` | 0, 0 | 0 to update, 4 kept, 0 protected |
| `check-copy.mjs <project>` | 1 | 4 findings: exactly the four files with work of the project |

Not tried in a whole project: changed protected files (the tests of the update tool cover them), and the start of an updated application.

## Skills in the updated project, between `--apply` and the owner block

From the files: 47 for Claude, none name-only (no `skillOverrides`), 3 that only the owner starts, 2 with `paths`. One headless `/context` session (Claude Code 2.1.358): 42 listed, 5 of them without a description (the list is at its budget). Codex, from its files: 47, of which 44 listed.

## Checks of the writer's worktree

| Command | Exit | Result |
|---|---|---|
| `node --test tooling/update-copy/update-copy.test.mjs` | 0 | all pass (dot reporter, 98 dots) |
| `node --test tooling/copy/copy.test.mjs` | 0 | 83 of 83 |

## Update notes

`tooling/copy/UPDATE-2.1.md` got two sections: "Run the update" and "What is new in your project". **Not tried, refused:** the check of the code names in the older text about the database and `bullmq` (same guard message, for a `grep` pattern of the writer).
