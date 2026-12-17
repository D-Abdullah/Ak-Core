---
name: codex-task
description: Delegate a scoped implementation task to Codex in an isolated git worktree via the project's adapter. Creates a branch and a log; never merges. Run only when explicitly requested by the owner or the orchestrator workflow.
disable-model-invocation: true
---
# Codex task

1. Write a prompt file with: task ID, goal, files in scope, acceptance criteria, verification commands, and out-of-scope list.
2. Run `tooling/agents/run-codex-task.sh <task-id> <prompt-file>` (see `tooling/agents/README.md`). It creates a worktree on
   `agent/codex/<task-id>`, runs Codex with workspace-write and network off by default, and logs to `ai/runs/`.
3. Codex cannot write `.git` in workspace-write mode: the orchestrator reviews the worktree diff, runs the verification
   commands, commits on the task branch and opens a PR. Nothing is merged without review.
4. Remove the worktree only after the branch is pushed or the work is discarded, and log the removal.
