---
name: codex-task
description: Gives one scoped implementation task with written acceptance criteria to Codex in its own git worktree, through the project's adapter; nothing is merged. Use when the owner or the plan asks for Codex, such as "let Codex implement this", "give this task to Codex", "run it as a Codex task". The same requests in Arabic count. Not for a review (codex-review), not for a graph of several tasks (ak-run-waves), and not while the criteria are not written (ak-plan).
---
# Codex task: one task, its own worktree

The only way to Codex is the adapter; the settings of the project refuse a direct `codex exec`. No adapter in this project: say so and give the task to a Claude subagent.

## 1. The prompt file

Task ID, goal, files in scope, acceptance criteria, verification commands, out of scope. The adapter refuses a file that does not contain the word "acceptance". Codex runs without network: a task that needs an installation is not for it.

## 2. Run

```bash
tooling/agents/run-codex-task.sh <task-id> <prompt-file> <base-ref>
```

- **Name the base.** Without it the adapter starts from the main branch of the remote, without the commits of your branch. Work that is not committed is in no base.
- It makes the branch `agent/codex/<task-id>` and the worktree `wt-<task-id>` beside the repository, and prints the worktree and the log. Details: `tooling/agents/README.md`.

## 3. Take the result

Codex cannot write `.git`, so nothing is committed. In the worktree read `git status` (new files too) and the diff, run the verification commands yourself, then commit on the task branch. What Codex wrote is reviewed by `independent-reviewer`, never by Codex (`ak-review`); in a wave the join is `ak-run-waves`.

## When the run fails

Exit 2: refused input, the reason is printed. Exit 3: Codex failed, also with no usage left. Exit 124: timed out. After exit 3 or 124 do not wait: the worktree may hold half of the work. Read it, then let a Claude writer subagent finish it there. A second run with the same task ID is refused while the branch exists.

## Clean up

After the work is pushed and joined, look at `git status --short --ignored` in the worktree, then remove it without `--force` and note the removal at the end of the task's log in `ai/runs/`.
