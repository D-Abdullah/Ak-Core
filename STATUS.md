# AK-Core status

> **Last updated:** 2026-12-28. One page for the owner; the live state of the agents is [ai/HANDOFF.md](ai/HANDOFF.md).

| | |
|---|---|
| **Goal now** | AK Default 2.0, the first skills, light rules, a clear file order and a copy guide. Then one private copy for the first project, and AK-Core is parked (CR-046) |
| **Released** | AK Default 2.0.0, approved by the owner 2026-12-27 (PD-186), **not published yet**; the last published version is 1.0.1 |
| **Licence** | MIT for the whole repository (PD-184, CR-051). Third-party material: [NOTICE.md](NOTICE.md) |
| **What works today** | The specification as documents, the design system, the agent setup, the checks, the tool that makes and checks the project copy with its sample application |
| **What does not exist yet** | The kernel, the `ak` tool, CI. Stages AK0 to AK9 and phase B are `PLANNED` and wait for the owner |
| **Where the work is** | All waves of [the plan](ai/waves/ak-default-2.0-plan.md) are joined. The phone test is done, before all of the last look changes; those were tried in Chromium only, not on a phone. You approved the ten look fixes from pictures on 2026-12-27; the changes of the last four points came after that; you approved them from pictures on 2026-12-28. The release is approved. You merged pull request 35 on 2026-12-28, before the release commit. Next: you merge the release pull request, then sign and publish 2.0.0 ([steps](ai/waves/release-2.0/owner-release.md)). [Task graph](ai/waves/ak-default-2.0.json) |
| **Blockers** | None |

## Waiting for the owner

In this order. Agents do not merge, tag or publish.

| # | Step | Where |
|---|---|---|
| 1 | Merge the release pull request, when the agent says that it can be merged | GitHub |
| 2 | Run blocks 0, 1 and 2, one at a time, to sign and publish 2.0.0 | [Release steps](ai/waves/release-2.0/owner-release.md) |
| 3 | Run the block for `AGENTS.md` and merge the last pull request, which records the publication | The agent gives the block |
| 4 | Make the private project copy (blocks 3 and 4), alone | [Copy steps](ai/waves/release-2.0/owner-copy.md) |
| 5 | Run `/autocompact` and check that it shows 200k | Claude Code |
| 6 | Choose the parts of the global settings | [Guide](tooling/global-settings/README.md) |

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
