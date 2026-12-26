# AK-Core status

> **Last updated:** 2026-12-25. `main` is at `ae01052` (pull requests 3 to 32 merged). One page for the owner; the live state of the agents is [ai/HANDOFF.md](ai/HANDOFF.md).

| | |
|---|---|
| **Goal now** | AK Default 2.0, nine first skills, light rules, a clear file order and a copy guide. Then one private copy for the first project, and AK-Core is parked (CR-046) |
| **What works today** | The specification, the design system AK Default 1.0.1 (released on 2026-12-25), the agent setup, the validators |
| **What does not exist yet** | The kernel, the `ak` tool, CI. Stages AK0 to AK9 and phase B are `PLANNED` and wait for the owner |
| **In work** | Waves 0 and 1 of [the plan](ai/waves/ak-default-2.0-plan.md), on `agent/claude/ak-default-2.0` |
| **Blockers** | None |

## Waiting for the owner

| # | Step | Where |
|---|---|---|
| 1 | Run the guard block and merge its pull request | The message of the agent; `docs/change-requests/CR-046-guard.patch` |
| 2 | Merge pull request A (wave 0) | GitHub, when the agent says that it is ready |
| 3 | Look at the two home pages and pick one | The message of the agent |

These steps stop no work of the agents. Done on 2026-12-25: 1.0.1 signed and published, owner patch of CR-046 merged (pull request 32). Merge with a merge commit, never with squash.

## Waits, by decision

| Item | Until |
|---|---|
| Phase B, CR-040 to CR-045, the kernel | A new decision of the owner after the private copy (PD-151) |
| CR-034 patches, AI setup (CR-036), team tools, check of the old backup, question to OpenAI | After the copy. The unencrypted old backup stays where it is |
| `ak-decision`, `ak-backlog` | Not in the nine first skills |
| Old cards in the Claude artifact, artifact sync (A3.9, A3.10) | After 2.0.0 is published |

## Records

| Record | Holds |
|---|---|
| [ai/HANDOFF.md](ai/HANDOFF.md) | Live state, ten lines per batch |
| [ai/DECISIONS.md](ai/DECISIONS.md) | Decisions of the owner (PD-nnn) |
| [ai/PROBLEM-REGISTER.md](ai/PROBLEM-REGISTER.md) | Findings and problems |
| `ai/prep/CONFLICTS.md`, `BLOCKERS.md` | Conflicts and blockers of the pre-stage |
| [CHANGELOG.md](CHANGELOG.md) | What changed in the repository |
| `docs/spec/AK-Core-Master-Implementation-Plan.md` | The long plan of AK-Core |
| `docs/research/` | R&D decisions, `PROPOSED` until a change request adopts them |
