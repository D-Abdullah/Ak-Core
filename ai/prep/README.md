# `ai/prep/` — records of the pre-stage AK-PREP

| | |
|---|---|
| Purpose | State and proof of all work before build stage AK0 |
| Owner | The Orchestrator writes; only the owner's own words count as an approval |
| End of life | Frozen when AK-PREP closes (plan task B8, PREP-10) |

Start with `STATUS.md` in the repository root, then the block "Current state" at the top of `HANDOFF.md`.
The "Resume point" blocks below it are history.

## Live records

| File | Content |
|---|---|
| `HANDOFF.md` | Where the work stopped and what comes next |
| [DECISIONS.md](../DECISIONS.md) | Moved to `ai/` on 2026-12-26 |
| `BLOCKERS.md` | Blockers `BLK-nnn` |
| `CONFLICTS.md` | Conflicts between sources, `CONFLICT-PREP-nnn` |
| [PROBLEM-REGISTER.md](../PROBLEM-REGISTER.md) | Moved to `ai/` on 2026-12-26 |
| `KNOWN-ISSUES-ak-default-1.0.1.md` | Known issues of the design system, K-01 to K-08 |
| [setup-redesign/](setup-redesign/) | Agent-setup change requests, their patches and their state |
| [evidence/](evidence/) | Command output that proves a claim. Never edited after it is stored |
| [reviews/](reviews/) | Independent reviews and their triage |

## Historical records

They describe the repository as it was on 6 to 8 December 2026. Other records cite them, so they stay. Do not use them as a
description of today.

| File | Content |
|---|---|
| `inventory.json`, `inventory-files.md`, `INVENTORY.md` | File inventory before the restructure |
| `REFERENCE-GRAPH.json` | Cross-references before the restructure |
| `MIGRATION-MAP.md` | The restructure plan, executed on 7 December 2026 |
| `CP-1.md`, `GAPS.md`, `SETUP-AUDIT.md`, `TOOLING-INVENTORY.md`, `EVIDENCE.md`, `OPERATIONS-LOG.md` | Audit, gaps, evidence index and operations of the first phases |
| [briefs/](briefs/README.md) | Summaries of the specification, version 2.0.0 |
| [research/](research/) | Vendor documentation as read on the date in each file name |

`rollback.sh` of the first phase was deleted after 2.0.0; Git history holds it.

**Does not belong here:** specifications, change requests (`docs/change-requests/`), secrets, client data.
