# Codex adapters

Codex is reached only through these two scripts. Each script states its modes, variables and exit codes at its top.

| File | Purpose |
|---|---|
| `run-codex-review.sh` | Read-only review of a pack of `tooling/review/review.mjs`, the one form of a review. Output in `ai/runs/`, a copy in `ai/reviews/` |
| `run-codex-task.sh` | One scoped task in its own worktree on the branch `agent/codex/<task-id>`. It never commits, merges or pushes |

Both need the Codex command line and its `ak-review` and `ak-task` profiles on the machine. A pack brings its own review prompt and findings schema, from `tooling/review/`.

A review runs in an empty temporary folder with a read-only sandbox, so that the reviewed tree cannot steer the reviewer. The pack wraps the reviewed material in markers and declares it untrusted, a change that touches a file that can hold secrets is refused, and the adapter scans what it sends for secrets.
