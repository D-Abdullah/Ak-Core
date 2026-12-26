---
name: ak-run-waves
description: Carries out a task graph in waves as the one integrator, with ready tasks in parallel, one worktree and one owner per file set, a written brief, a report, a checked join, and a hold when a retry fails too. Use for "run the waves", "start the next wave", "run the ready tasks", "continue the plan with agents", "join this task", "a task failed again", or "/ak run". The same requests in Arabic count. Not for one small task you can do yourself, not for writing the plan (ak-plan), and not for the review of a batch (ak-review).
---
# ak-run-waves: many writers, one integrator

You are the integrator: you start tasks, join them and keep the state. Writers write. The limits are in the working rules of `AGENTS.md`.

## 1. Read, and check that you lead

1. The state file (`ai/HANDOFF.md`, or the one `AGENTS.md` names): who leads, the plan, the task graph, the integration branch. If it names another leader, follow its take-over rule before any write.
2. `git status --short --branch` and `git worktree list`. A dirty integration checkout, or work of an unknown session, is reported, not cleaned.
3. `node tooling/waves/check-graph.mjs <graph> --ready`. It must print `GRAPH OK`; fix a failing graph before anything starts.

Without `tooling/waves/` (a copy that does not ship it), say so and do the same by hand: ready means every task in `needs` is joined; compare `git diff --name-only <base>...HEAD` with the files the task owns.

## 2. Pick

Start every ready task unless one of these holds it; name the reason for each one left:

- an owner stop, gate or decision still open (also a `needsNote`), or status `held`;
- it needs money, credentials, real data or a step that cannot be undone;
- its files overlap a running task;
- no free slot: at most 4 writers and 10 agents at once, reviewers and Codex included.

A task needs `id`, `needs`, `owns`, `check` and `done` before it starts. No graph yet: write one in this form and check it.

```json
{ "tasks": [ { "id": "T1", "wave": 1, "title": "Sign-in page", "needs": [], "after": [], "owns": ["src/sign-in/"],
  "by": ["C"], "risk": "N", "effort": "M", "check": "npm test", "done": "A wrong password shows its message", "status": "planned" } ] }
```

Shared files (lists, lockfiles, generated files, the graph, the state file) belong to you: a writer asks for the change in its report.

## 3. Start a task

1. Look at the free disk space first; under 40 GB, tell the owner the number and what uses the most. `git worktree add .claude/worktrees/<id> -b agent/<agent>/<id> <integration branch>`. One worktree per file set; two writers never share one.
2. Write the brief to `.scratch/_tmp/waves/<id>.md`. The writer knows nothing of this conversation:

```
Goal: <what and for whom>
Worktree and branch: <absolute path>, <branch>. Write only there. Commit there; never push or merge.
Files you own: <from the graph>. Need another file? Ask in the report with the exact change.
Check, named first: <command> and the result that counts
Done means: <from the graph>
Acceptance: <results that can be observed, one line each>
Lessons: <the one or two lines of `node tooling/session/run-log.mjs lessons` that fit this task, or none>
Read first: <the few files that hold the facts>
Limits: no new dependency, no subagents, no weakened test; after two failed corrections stop and report
Time: <minutes>; then commit what passes and report the rest
Report, in this order: result in one line; check with exit code and counts; files; what is left; own mistakes with cause
```

3. Start the writer with the brief (an agent; Codex below), set the task to `running`, and if `tooling/session/run-log.mjs` exists: `node tooling/session/run-log.mjs start --task <id> --model "<model and effort>"`.

Codex, in place of step 1: `tooling/agents/run-codex-task.sh <id> .scratch/_tmp/waves/<id>.md <integration branch>` (without the branch it starts from the main branch of the remote). It makes its own worktree on `agent/codex/<id>` and never commits: read its diff, run the check there, and commit it on that branch before the join.

While writers run, do work that touches none of their files. Never write a result you have not received. Long checks run in the background with their output in a file; do not run the same long check again while nothing related changed and its first run passed or still runs. A rerun after a failure, and another required check, are fine.

## 4. Join, one task at a time
A report is a claim. Read the diff, then:

1. In the task worktree, `git status --short` prints nothing; a file left uncommitted would be lost, so it is committed or explained first. Then, still there, run your copy of the script on your copy of the graph, so a task cannot change the check or widen its `owns`: `node <integration checkout>/tooling/waves/check-owns.mjs --task <id> --base <integration branch> --graph <integration checkout>/<graph>`. A file outside it: no join; the writer takes it out, or you decide and record why.
2. In the integration checkout, clean tree: `git merge --no-ff --no-commit <branch>`. A conflict: `git merge --abort`, find which owner rule broke.
3. On the merged tree, rebuild what is generated and run the related tests, with a count that proves they ran: `node tooling/waves/run-check.mjs --min <n> -- <test command>`. It reads only `node --test` and the design system runners; for another runner (Vitest, Jest) run the plain test command and read its count. Zero tests is a failure.
4. Pass: `git add` the rebuilt files by name (`git status --short` lists them), then `git commit -m "merge: <what> (<id>)"`, status `joined`, `node tooling/session/run-log.mjs end --task <id> --result joined`. Fail: `git restore <files that git diff --name-only lists>`, delete the new files the build or tests made, then `git merge --abort` (it refuses while a rebuilt file is changed), confirm `git status --short` is empty, go to section 5.

## 5. A task that fails

| Time | Do |
|---|---|
| First failure | Give the same writer the exact output and what is wrong; log it: `run-log.mjs mistake`, with `--lesson` if others must know |
| It fails after two corrections, or the writer gives up | One retry: a fresh agent, a better brief that says what was tried and ruled out |
| The retry fails | Status `held`, reason in the state file, run log `--result failed --reason "..."`. Its dependents wait; all others go on |

Never weaken the check, and never a third try in the same way. A held task returns when the plan or the owner changes it: split, simplify or backlog.

## 6. End of a batch
1. One clean-up pass and one review of the batch (skill `ak-review`); high risk gets two reviewers.
2. Update the state file once, at most ten lines: joined, running, held with reason, next, what waits for the owner. What waits for the owner also goes into "Waiting for the owner" in `STATUS.md`; a done item leaves it.
3. Clean up: `git worktree remove <path>`, without force, for each worktree whose work is pushed and joined. It deletes ignored files without a word, so look at `git status --short --ignored` there first. Remove your own test copies too. Keep and name everything that is not committed, not pushed, not joined or not yours.
4. Pick again (section 2).

Stop and report when: a gate or owner stop is reached, nothing is ready, or every remaining task waits for a decision. Ask that decision once, numbered, recommendation first. Pushing, merging into the main branch, tags and releases are not yours.

## Hand over

```
Joined: <id: check and its counts>, one line each
Running: <id, writer>
Held or left: <id: reason>
Next: <ready ids>
Not checked: <what>
Needs you: <decision or nothing>
```

## Common mistakes
- Joining on the report alone, running the tests in the task branch instead of on the merged tree, or letting the task's own graph decide what it owns.
- Two writers on one shared file, a fifth writer "because it is small", or a third attempt instead of a hold.
