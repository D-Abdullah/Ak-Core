# AK-Core status

> **Last updated:** 2026-12-25. `main` is at `f37f0e4` (pull requests 3 to 31 merged). One page for the owner; the live state of the agents is [ai/HANDOFF.md](ai/HANDOFF.md).

| | |
|---|---|
| **Goal now** | AK Default 2.0, nine first skills, light rules, a clear file order and a copy guide. Then one private copy for the first project, and AK-Core is parked (CR-046) |
| **What works today** | The specification, the design system AK Default 1.0.0 (released) and 1.0.1 (merged, not signed), the agent setup, the validators |
| **What does not exist yet** | The kernel, the `ak` tool, CI. Stages AK0 to AK9 and phase B are `PLANNED` and wait for the owner |
| **In work** | Wave 0 of [the plan](ai/waves/ak-default-2.0-plan.md), on `agent/claude/ak-default-2.0` |
| **Blockers** | None |

## Waiting for the owner

| # | Step | Where |
|---|---|---|
| 1 | Sign and publish AK Default 1.0.1. Start at block 2; block 1 is done | `ai/prep/evidence/ds-1.0.1/release/owner-steps.md` |
| 2 | Run the one owner block of CR-046 and merge its pull request. Every older owner block is replaced | The message of the agent; `docs/change-requests/CR-046-owner.patch` |
| 3 | Run the guard block, if accepted. Separate from step 2 | Comes with task T0.3 |
| 4 | Merge pull request A (wave 0) after the tag `ak-default-v1.0.1` exists | Not open yet |

Steps 1 to 4 stop no work of the agents. Merge with a merge commit, never with squash.

## Waits, by decision

| Item | Until |
|---|---|
| Phase B, CR-040 to CR-045, the kernel | A new decision of the owner after the private copy (PD-151) |
| CR-034 patches, AI setup (CR-036), team tools, check of the old backup, question to OpenAI | After the copy. The unencrypted old backup stays where it is |
| `ak-decision`, `ak-backlog` | Not in the nine first skills |
| Old cards in the Claude artifact, artifact sync (A3.9, A3.10) | After 1.0.1 is published |

## Records

| Record | Holds |
|---|---|
| [ai/HANDOFF.md](ai/HANDOFF.md) | Live state, ten lines per batch |
| `ai/prep/DECISIONS.md` | Decisions of the owner (PD-nnn) |
| `ai/prep/CONFLICTS.md`, `BLOCKERS.md`, `PROBLEM-REGISTER.md` | Conflicts, blockers, findings |
| [CHANGELOG.md](CHANGELOG.md) | What changed in the repository |
| `docs/spec/AK-Core-Master-Implementation-Plan.md` | The long plan of AK-Core |
| `docs/research/` | R&D decisions, `PROPOSED` until a change request adopts them |
