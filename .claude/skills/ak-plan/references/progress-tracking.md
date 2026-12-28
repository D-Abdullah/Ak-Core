# progress-tracking

- Status is written in one place: the head of the task file (in a working plan, its `status` lines). Built pages are rebuilt, on the joined branch only, with `node scripts/plan/build.mjs`.
- `done` means the check of the task ran after the last edit and passed, and `## Result` says what it showed. "Written, not tried" is `running`.
- `node scripts/report/progress.mjs` prints done, running, next, blocked, features, what waits for the owner and the newest lessons. Its percent counts tasks, not effort: say so when the two differ much.
- A deviation from the plan (another way, a new task, a dropped one) is one line under `## Log` or in `docs/15-plan/DECISIONS.md`. Dropped scope needs the owner's word.
- Where the plan and Git disagree, report both.
