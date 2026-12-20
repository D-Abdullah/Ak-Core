# `ai/` — working state of the agents

| | |
|---|---|
| Purpose | State, evidence and review records that agents read to resume work and that prove what was done |
| Owner | The Orchestrator (Claude Code) writes; the owner decides. Rules: `AK-CORE.md` Part 24 |

| Path | Content |
|---|---|
| [prep/](prep/README.md) | Everything of the pre-stage AK-PREP: state, decisions, blockers, evidence, reviews |
| [reviews/](reviews/README.md) | Review results that the Codex adapter stores by default |
| runs/ | Raw adapter logs. Ignored by git, because they can hold the reviewed material |
| `CHECKPOINT.md` | Written by a hook before the context is compacted. Ignored by git |

**Belongs here:** state, evidence, reviews. **Does not belong here:** specifications and change requests (`docs/` and the
root), source code (`tooling/`), secrets, client data.

`PROGRESS.json`, `HANDOFF.md` and the folders for approvals and evidence are `PLANNED`: they arrive when AK-PREP closes
and stage AK3 builds the `ak` tool.
