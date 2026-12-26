# Codex adapters

Codex is reached only through these two scripts. Each script states its modes, variables and exit codes at its top.

| File | Purpose |
|---|---|
| `run-codex-review.sh` | Read-only review of a diff, of files, or of a pack of `tooling/review/review.mjs`. Output in `ai/runs/`, a copy in `ai/reviews/` |
| `run-codex-task.sh` | One scoped task in its own worktree on the branch `agent/codex/<task-id>`. It never commits, merges or pushes |

Both need the Codex command line and its `ak-review` and `ak-task` profiles on the machine. The findings follow `agent-kit/schemas/review-findings.schema.json`; the review prompt is `agent-kit/prompts/21-INDEPENDENT-REVIEW.md`.

A review runs in an empty temporary folder with a read-only sandbox, so that the reviewed tree cannot steer the reviewer. The material that is sent is wrapped in markers and declared untrusted, and files that can hold secrets are refused.
