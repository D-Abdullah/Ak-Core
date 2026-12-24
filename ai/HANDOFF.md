# Live state

The one state file of the agents. Newest batch first, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md). Decisions: CR-046, PD-148 to PD-155. Everything in `prep/` is history.

## Wave 0 (started 2026-12-25)

- Branch `agent/claude/ak-default-2.0`, based on `origin/main` `f37f0e4`. Task branches: `agent/claude/ds2-t<n>`, worktrees `.claude/worktrees/wt-ds2-t<n>`.
- Joined: T0.1.
- Running: T0.2 (review of the owner patch), T0.4 (wave scripts), T0.7 (viewer, look sheets), T0.8 (state files).
- Next: T0.5, then T0.6 (needs T0.5 and T0.7); T0.3, T0.9 and T0.10 if usage allows, otherwise after Saturday 26 December 05:00 Cairo.
- Codex has no usage left until 2026-12-27 00:16 (its own message). Claude writes T0.4 and T0.7 instead; `independent-reviewer` reviews. **Pending: Codex review of wave 0.**
- Backups of all local branches: `~/ak-core-backups/`, two verified bundles of 2026-12-25.
- On hold: pull request A until the tag `ak-default-v1.0.1` exists.
