# Live state

The one state file of the agents. Newest batch first, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md), graph: [waves/ak-default-2.0.json](waves/ak-default-2.0.json). Decisions: CR-046, PD-148 to PD-165. Everything in `prep/` is history.

**Leader:** the session `577076e9` (since 2026-12-25, 20:15 Cairo). A new session writes its own name here first; a session that no longer stands here stops writing.

## Now (2026-12-25, evening)

- **Done:** wave 0 (T0.1 to T0.11); of wave 1: T1.2, T1.3, T1.7; of wave 4: T4.2, T4.15. The guard patch (pull request 33) is merged into this branch: hooks 262, guard self-test 395, no failure.
- **Running:** the graph has the status `running`; one worktree `.claude/worktrees/wt-ds2-<task>` and one branch `agent/claude/ds2-<task>` per task. T1.1 is written and in its last check. T1.5, S1, T4.10 and T4.11 have Sonnet writers since 20:30.
- **Next:** pull request A (branch `agent/claude/ak-default-2.0-wave-0`, opened when its full gate passes; the owner merges); T1.4 and T1.6 after T1.1; then T4.9 and T4.12; then T1.8 and the look check of the owner.
- **The 28 points of the owner** are tasks now (second part of wave 4 in the plan, PD-164). All are finished before the private copy.
- Agents are Sonnet (PD-165). Briefs: `.scratch/notes/brief-*.md`; the text of each point: `.scratch/notes/points/<nn>.md` (never in Git). Run log: `.scratch/notes/run-log.md`.

## Wave 0 (joined 2026-12-25)

- The full gate takes 12:12 in six parts, 75:32 in one, with equal results. The stricter gate lists 117 known findings in 23 entries (`design/ak-default/qa/known-findings.json`), each with the task that repairs it; the list must be empty for the release.
- PRB-DS-221 stays open for T1.5.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159). Codex says it has no usage until 2026-12-27 00:16.
- Release bar of 2.0: no blocker, major or high finding open (PD-156).
- Backups of all local branches: `~/ak-core-backups/`, two verified bundles of 2026-12-25.
