# AK-Core status

> **Last updated:** 2026-12-28. One page for the owner; the live state of the agents is [ai/HANDOFF.md](ai/HANDOFF.md).

| | |
|---|---|
| **Goal now** | AK-Core 2.1.0 with the design system patch 2.0.1: anyone can copy AK-Core and start a real project with strong skills, checked tools and no missing setup (PD-198, PD-200, PD-209; [plan](ai/waves/ak-core-2.1-plan.md)). Phase B and the stages AK0 to AK9 still wait |
| **Released** | AK Default 2.0.0, approved by the owner 2026-12-27 (PD-186), published 2026-12-28 ([release](https://github.com/D-Abdullah/Ak-Core/releases/tag/ak-default-v2.0.0), tag `ak-default-v2.0.0`) |
| **Licence** | MIT for the whole repository (PD-184, CR-051). Third-party material: [NOTICE.md](NOTICE.md) |
| **What works today** | The specification as documents, the design system, the agent setup, the checks, the tool that makes and checks the project copy with its sample application |
| **What does not exist yet** | The kernel, the `ak` tool, CI. Stages AK0 to AK9 and phase B are `PLANNED` and wait for the owner |
| **Where the work is** | All waves of [the plan](ai/waves/ak-default-2.0-plan.md) are joined. The phone test is done, before all of the last look changes; those were tried in Chromium only, not on a phone. You approved the ten look fixes from pictures on 2026-12-27; the changes of the last four points came after that; you approved them from pictures on 2026-12-28. 2.0.0 is published: you merged the release pull request 36 and signed and published it on 2026-12-28. [Task graph of 2.0](ai/waves/ak-default-2.0.json). Now: the tasks of 2.1.0 ([plan](ai/waves/ak-core-2.1-plan.md), [task graph](ai/waves/ak-core-2.1.json), live state in [ai/HANDOFF.md](ai/HANDOFF.md)) |
| **Blockers** | None |

## Waiting for the owner

Agents do not merge, tag, publish or change settings. The eight steps that followed the release of 2.0.0 are finished.

Your steps for 2.1.0 come later, when the agents ask ([plan](ai/waves/ak-core-2.1-plan.md), "Your part"): run one block for the protected files and open the pages on your phone during the work; at the end merge, set two signed tags, publish two releases, add the GitHub rule for `ak-core-v*` and run the laptop block.

Merge with a merge commit, never with squash.

## Waits, by decision

| Item | Until |
|---|---|
| Phase B, CR-040 to CR-045, the kernel | A new decision of the owner (PD-151, PD-198) |
| CR-034 patches, AI setup (CR-036), team tools, check of the old backup, question to OpenAI | After the copy. The unencrypted old backup stays where it is |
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
