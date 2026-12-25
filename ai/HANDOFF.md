# Live state

The one state file of the agents. Newest batch first, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md). Decisions: CR-046, PD-148 to PD-163. Everything in `prep/` is history.

## Wave 0 (started 2026-12-25)

- Branch `agent/claude/ak-default-2.0`; `origin/main` `ae01052` is merged into it (1.0.1 is released, pull request 32 is merged). Task branches: `agent/claude/ds2-t<n>`, worktrees `.claude/worktrees/wt-ds2-t<n>`.
- Joined: T0.1 to T0.11: wave 0 is complete. T0.3: the owner runs its block; the patch is `docs/change-requests/CR-046-guard.patch`. After the last join 201 negative and 416 behaviour checks pass. PRB-DS-221 stays open for T1.5.
- T0.6: the full gate takes 12:12 in six parts, 75:32 in one, with equal results. After the join: 142 negative and 416 behaviour checks pass. The stricter gate lists 117 known findings in 23 entries (`design/ak-default/qa/known-findings.json`), each with the task that repairs it; the list must be empty for the release. `SHA256SUMS` is current.
- Pull request A (wave 0) waits for the owner. Wave 1 goes on beside it on `agent/claude/ak-default-2.0` (choice of the agent under PD-158); its state is in `ai/HANDOFF.md` there.
- Reviews: Codex when it answers, otherwise a fresh `independent-reviewer` at once (PD-159). Codex says it has no usage until 2026-12-27 00:16.
- Release bar of 2.0: no blocker, major or high finding open (PD-156).
- Backups of all local branches: `~/ak-core-backups/`, two verified bundles of 2026-12-25.
