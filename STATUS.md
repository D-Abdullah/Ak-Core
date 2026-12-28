# AK-Core status

> **Last updated:** 2026-12-28. One page for the owner; the live state of the agents is [ai/HANDOFF.md](ai/HANDOFF.md).

| | |
|---|---|
| **Goal now** | AK Default 2.0, the first skills, light rules, a clear file order and a copy guide. Then one private copy for the first project, and AK-Core is parked (CR-046) |
| **Released** | AK Default 2.0.0, approved by the owner 2026-12-27 (PD-186), published 2026-12-28 ([release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0), tag `ak-default-v2.0.0`) |
| **Licence** | MIT for the whole repository (PD-184, CR-051). Third-party material: [NOTICE.md](NOTICE.md) |
| **What works today** | The specification as documents, the design system, the agent setup, the checks, the tool that makes and checks the project copy with its sample application |
| **What does not exist yet** | The kernel, the `ak` tool, CI. Stages AK0 to AK9 and phase B are `PLANNED` and wait for the owner |
| **Where the work is** | All waves of [the plan](ai/waves/ak-default-2.0-plan.md) are joined. The phone test is done, before all of the last look changes; those were tried in Chromium only, not on a phone. You approved the ten look fixes from pictures on 2026-12-27; the changes of the last four points came after that; you approved them from pictures on 2026-12-28. 2.0.0 is published: you merged the release pull request 36 and signed and published it on 2026-12-28. Next: the private copy ([steps](ai/waves/release-2.0/owner-copy.md)). [Task graph](ai/waves/ak-default-2.0.json) |
| **Blockers** | None |

## Waiting for the owner

Agents do not merge, tag, publish or change settings. None of the steps below is recorded as done.

| # | Step | Where |
|---|---|---|
| 1 | Make the private project copy (blocks 3 and 4), alone | [Copy steps](ai/waves/release-2.0/owner-copy.md) |
| 2 | Run `/autocompact` and check that it shows 200k | Claude Code |
| 3 | Choose the parts of the global settings | [Guide](tooling/global-settings/README.md) |
| 4 | Run the cleanup block: parked worktree folders and records of missing folders; all branches stay (PD-193) | The agent gives the block |
| 5 | GitHub: release tags `ak-default-v*` cannot be moved or deleted, new ones stay possible (PD-194) | Repository Settings, Rules, Rulesets, New tag ruleset |
| 6 | GitHub: allow only merge commits (PD-194) | Settings, General, Pull Requests |
| 7 | GitHub: turn on more secret scanning where it is free (PD-194) | Settings, Advanced Security |
| 8 | GitHub: turn the Projects tab off (PD-194) | Settings, General, Features |

Merge with a merge commit, never with squash.

## Waits, by decision

| Item | Until |
|---|---|
| Phase B, CR-040 to CR-045, the kernel | A new decision of the owner after the private copy (PD-151) |
| CR-034 patches, AI setup (CR-036), team tools, check of the old backup, question to OpenAI | After the copy. The unencrypted old backup stays where it is |
| `ak-decision`, `ak-backlog` | Not among the first skills |
| Old cards in the Claude artifact, artifact sync (A3.9, A3.10) | Open since 2026-12-28; the owner does it |

## Records

| Record | Holds |
|---|---|
| [ai/HANDOFF.md](ai/HANDOFF.md) | Live state, ten lines per batch |
| [ai/DECISIONS.md](ai/DECISIONS.md) | Decisions of the owner (PD-nnn) |
| [ai/BACKLOG.md](ai/BACKLOG.md) | The only list of open points |
| [ai/PROBLEM-REGISTER.md](ai/PROBLEM-REGISTER.md) | History of findings and problems |
| `ai/prep/CONFLICTS.md`, `BLOCKERS.md` | Conflicts and blockers of the pre-stage |
| [CHANGELOG.md](CHANGELOG.md) | What changed in the repository |
| `docs/spec/AK-Core-Master-Implementation-Plan.md` | The long plan of AK-Core |
| `docs/research/` | R&D decisions, `PROPOSED` until a change request adopts them |
