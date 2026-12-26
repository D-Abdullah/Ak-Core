# AK-Core status

> **Last updated:** 2026-12-26. One page for the owner; the live state of the agents is [ai/HANDOFF.md](ai/HANDOFF.md).

| | |
|---|---|
| **Goal now** | AK Default 2.0, the first skills, light rules, a clear file order and a copy guide. Then one private copy for the first project, and AK-Core is parked (CR-046) |
| **Released** | AK Default 1.0.1. Version 2.0.0 is not released yet |
| **What works today** | The specification as documents, the design system, the agent setup, the checks, the tool that makes and checks the project copy with its sample application |
| **What does not exist yet** | The kernel, the `ak` tool, CI. Stages AK0 to AK9 and phase B are `PLANNED` and wait for the owner |
| **Where the work is** | Waves 0 to 3 of [the plan](ai/waves/ak-default-2.0-plan.md) are joined, wave 4 is close to its end. Next: the README (task T4.5), its review, then version 2.0.0, the full check and the pull request (T5.1 to T5.6). [Task graph](ai/waves/ak-default-2.0.json) |
| **Blockers** | None |

## Waiting for the owner

No task waits for these.

| # | Step | Where |
|---|---|---|
| 0 | CR-049: review text 1 or 2, `agent-kit/` A, B or C, patch of the hook test yes or no. Recommended: "1, A, yes" | [CR-049](docs/change-requests/CR-049-one-review-form-in-spec.md) |
| 1 | The third owner patch (working rule 14, disk space) | `docs/change-requests/CR-046-owner-3.patch` |
| 2 | May the 60 clean and joined worktrees go, although their own branches were never pushed? Recommended: yes, the 2.0 branch on GitHub holds every commit | Answer to the agent |
| 3 | Should a few more scripts of the agent setup be protected files, so that only a person changes them? Recommended: yes | Answer to the agent |
| 4 | Bold home page (joined, recommended) or the calm one (`agent/claude/ds2-t1.8-calm`, `e50389e`), PD-168 | Answer to the agent |
| 5 | Choose the parts of the global settings; check that `/autocompact` shows 200k | [Guide](tooling/global-settings/README.md) |
| 6 | Two deletions: keep `ai/prep/evidence/`, delete two one-time scripts after 2.0.0 (both recommended) | [File table](ai/waves/ak-default-2.0-file-order.md) |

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
