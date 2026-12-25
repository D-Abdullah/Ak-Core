# Live state

The one state file of the agents. Newest batch first, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md). Decisions: CR-046, PD-148 to PD-163. Everything in `prep/` is history.

## Wave 0 (started 2026-12-25)

- Branch `agent/claude/ak-default-2.0`; `origin/main` `ae01052` is merged into it (1.0.1 is released, pull request 32 is merged). Task branches: `agent/claude/ds2-t<n>`, worktrees `.claude/worktrees/wt-ds2-t<n>`.
- Joined: T0.1 to T0.9, T0.11 (T0.3: the owner runs its block; the patch is `docs/change-requests/CR-046-guard.patch`). T0.9: 187 negative and 416 behaviour checks pass after the join; 17 register rows closed, PRB-DS-221 stays open for T1.5.
- T0.6: the full gate takes 12:12 in six parts, 75:32 in one, with equal results. After the join: 142 negative and 416 behaviour checks pass. The stricter gate lists 117 known findings in 23 entries (`design/ak-default/qa/known-findings.json`), each with the task that repairs it; the list must be empty for the release. `SHA256SUMS` is current.
- Joined of wave 1: T1.2, T1.3, T1.7 (205 negative and 452 behaviour checks pass on the joined tree). Running: T0.10 (fix pass of the wave 0 review, then pull request A from the branch `agent/claude/ak-default-2.0-wave-0`), T1.1. Next: T1.4, T1.5, T1.6, then T1.8. Briefs: `.scratch/notes/brief-wave1.md`, `brief-wave2.md`, `brief-skills.md`.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159). Codex says it has no usage until 2026-12-27 00:16.
- Release bar of 2.0: no blocker, major or high finding open (PD-156).
- Backups of all local branches: `~/ak-core-backups/`, two verified bundles of 2026-12-25.
