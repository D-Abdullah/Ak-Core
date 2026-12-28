# File order: real problems and what happens to each

Task T4.1 of the [2.0 plan](ak-default-2.0-plan.md), 2026-12-26. A row is here only when somebody loses time or finds a wrong file because of it. The rule for new files is in [docs/STRUCTURE.md](../../docs/STRUCTURE.md). "Users" are the tracked files outside the history folders that name the path.

## Moved or repaired in this wave

| # | Problem | Size | Repair | Task |
|---|---|---|---|---|
| 1 | The decision log is in `ai/prep/`, which every guide calls history, but each new decision is still written there | 7 users | Move to `ai/DECISIONS.md` | T4.3 |
| 2 | The same for the problem register | 6 users | Move to `ai/PROBLEM-REGISTER.md` | T4.3 |
| 3 | The package for the owner's global settings is in `ai/waves/`, beside the plan. It is a tool, not a plan | 1 folder, after T4.21 is joined | Move to `tooling/global-settings/` | T4.3 |
| 4 | `docs/STRUCTURE.md` does not name `docs/research/`, `docs/handoffs/`, `tooling/copy/`, `.claude/` or the history in `ai/prep/` | 5 places | Added, with a rule for names | T4.1, done |
| 5 | `tooling/README.md` does not list `copy/`, `review/`, `session/` and `waves/`; `docs/README.md` does not list `standards/` and `STRUCTURE.md` | 6 rows | Added with the folder guides | T4.4 |
| 6 | `ai/HANDOFF.md` allows ten lines per batch and holds many long ones about work that is closed | 1 file | Closed batches moved word for word to `ai/waves/ak-default-2.0-log.md` | T4.4, done |

## Waits for the owner: deletions

Nothing here is deleted without a yes. Nothing waits for it either.

| # | What | Size | Recommendation |
|---|---|---|---|
| 7 | `ai/prep/evidence/`: test output of the finished pre-stage | 1,382 of the 1,593 files in `ai/prep/` | Keep here. The project copy does not take it |
| 8 | One-time scripts that already ran: `tooling/validators/restructure-prep04.sh`, `ai/prep/rollback.sh` | 2 files | Deleted 2026-12-28, after 2.0.0 |

## Looked at and left alone

| What | Why it stays |
|---|---|
| The setup scripts that lie loose in `tooling/` | Up to 18 users, among them installed files in the home folder. Only the owner may run their full test, so a move could not be checked here |
| `docs/handoffs/`, although its name is close to `ai/HANDOFF.md` | History with 8 users; its guide says so |
| `AK-CORE-…` and `AK-Core-Master-…` in `docs/spec/` | Two spellings, but up to 17 users each and no confusion seen |
| `ai/prep/CONFLICTS.md` and `BLOCKERS.md` | Nothing new is written there. The start hook counts the open blockers in the second one, and the hook is a protected file |

## Old to new

Filled by T4.3 in the commit of each move. Records of the past keep the old path: `ai/prep/`, `docs/research/`, `docs/handoffs/` and decided change requests. The long plan in `docs/spec/` and the start hook are changed through a change request and the owner patch.

| Old path | New path |
|---|---|
| `ai/prep/DECISIONS.md` | `ai/DECISIONS.md` |
| `ai/prep/PROBLEM-REGISTER.md` | `ai/PROBLEM-REGISTER.md` |
| `ai/waves/global-settings/` | `tooling/global-settings/` |
