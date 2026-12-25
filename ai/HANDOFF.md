# Live state

The one state file of the agents. Newest batch first, ten lines at most per batch. Plan: [waves/ak-default-2.0-plan.md](waves/ak-default-2.0-plan.md). Decisions: CR-046, PD-148 to PD-155. Everything in `prep/` is history.

## Wave 0 (started 2026-12-25)

- Branch `agent/claude/ak-default-2.0`, based on `origin/main` `f37f0e4`. Task branches: `agent/claude/ds2-t<n>`, worktrees `.claude/worktrees/wt-ds2-t<n>`.
- Joined: T0.1, T0.2 (two reviewers, no blocker; block handed to the owner), T0.4, T0.5 (all generated product files identical; behaviour 416 of 416), T0.7, T0.8.
- Running: T0.6 (parallel strict gate, F1 to F4, F9), worktree `wt-ds2-t0.6`. `SHA256SUMS` is stale until the integrator writes it at the end of the wave.
- Next: T0.3, T0.9 (needs T0.6) and T0.10 if usage allows, otherwise after Saturday 26 December 05:00 Cairo.
- Codex has no usage left until 2026-12-27 00:16 (its own message). Claude writes T0.4 and T0.7 instead; `independent-reviewer` reviews. **Pending: Codex review of wave 0.**
- Question for the owner at the end of the wave: release bar of 2.0. PD-080 (no major or high open) holds until answered; rule 5 names blockers only.
- Backups of all local branches: `~/ak-core-backups/`, two verified bundles of 2026-12-25.
- On hold: pull request A until the tag `ak-default-v1.0.1` exists.
