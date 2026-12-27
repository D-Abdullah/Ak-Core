# AK-Core status

> **Last updated:** 2026-12-27. One page for the owner; the live state of the agents is [ai/HANDOFF.md](ai/HANDOFF.md).

| | |
|---|---|
| **Goal now** | AK Default 2.0, the first skills, light rules, a clear file order and a copy guide. Then one private copy for the first project, and AK-Core is parked (CR-046) |
| **Released** | AK Default 1.0.1. Version 2.0.0 is not released yet |
| **What works today** | The specification as documents, the design system, the agent setup, the checks, the tool that makes and checks the project copy with its sample application |
| **What does not exist yet** | The kernel, the `ak` tool, CI. Stages AK0 to AK9 and phase B are `PLANNED` and wait for the owner |
| **Where the work is** | All waves of [the plan](ai/waves/ak-default-2.0-plan.md) are joined, the last review is answered and the full check passed. Pull request 35 is open. The release commit is prepared (T5.8) and waits for the phone test and the approval. [Task graph](ai/waves/ak-default-2.0.json) |
| **Blockers** | None in the work. The release waits for items 1 to 4 below and the approval |

## Waiting for the owner

Items 1 to 4 come before the approval of the release, in this order. Nothing waits for the others.

| # | Step | Where |
|---|---|---|
| 1 | Phone test, one iPhone and one Android phone, about 30 minutes | [Test page](design/ak-default/governance/phone-test.md) |
| 2 | Bold home page (joined, recommended) or the calm one (`agent/claude/ds2-t1.8-calm`, `e50389e`), PD-168 | Answer to the agent |
| 3 | The approved change of the hook test (CR-049) | `docs/change-requests/CR-049-owner.patch` |
| 4 | The third owner patch (working rule 14, disk space) | `docs/change-requests/CR-046-owner-3.patch` |
| 5 | Should `tooling/session/` and `ak-plan/plan.mjs` be protected files, so that only a person changes them? Recommended: yes | Answer to the agent |
| 6 | Two entries of the file list: keep `ai/prep/evidence/`, delete two one-time scripts after 2.0.0 (both recommended) | [File table](ai/waves/ak-default-2.0-file-order.md) |
| 7 | Remove two old work folders, `wt-ds2-t4.16` and `wt-ds2-t4.7a` (recommended) | Answer to the agent |
| 8 | Delete 8 GB of test folders of T5.8 (recommended) | Command from the agent |
| 9 | Delete the older test folders and four Docker images (recommended) | Command from the agent |
| 10 | Delete the copy of Node 27 that was downloaded by mistake (recommended) | Command from the agent |
| 11 | Run `/autocompact` and check that it shows 200k | Claude Code |
| 12 | Choose the parts of the global settings | [Guide](tooling/global-settings/README.md) |

Merge with a merge commit, never with squash.

## Waits, by decision

| Item | Until |
|---|---|
| Phase B, CR-040 to CR-045, the kernel | A new decision of the owner after the private copy (PD-151) |
| CR-034 patches, AI setup (CR-036), team tools, check of the old backup, question to OpenAI | After the copy. The unencrypted old backup stays where it is |
| `ak-decision`, `ak-backlog` | Not among the first skills |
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
