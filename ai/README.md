# `ai/` — working state of the agents

| | |
|---|---|
| Purpose | State, evidence and review records that agents read to resume work and that prove what was done |
| Owner | The Orchestrator (Claude Code) writes; the owner decides. Rules: `AK-CORE.md` Part 24 |

| Path | Content |
|---|---|
| [HANDOFF.md](HANDOFF.md) | **The live state.** Start here |
| [waves/](waves/ak-default-2.0-plan.md) | The active plan and its task graph |
| [DECISIONS.md](DECISIONS.md) | Every decision of the owner, `D-nn` and `PD-nnn`, newest last |
| [PROBLEM-REGISTER.md](PROBLEM-REGISTER.md) | Failed items and findings, `PRB-…` |
| [prep/](prep/README.md) | History of the pre-stage AK-PREP. Nothing new goes there |
| [reviews/](reviews/README.md) | Review results that the Codex adapter stores by default |
| runs/ | Raw adapter logs. Ignored by git, because they can hold the reviewed material |
| `CHECKPOINT.md` | Written by a hook before the context is compacted. Ignored by git |

**Belongs here:** state, evidence, reviews. **Does not belong here:** specifications and change requests (`docs/`), source code (`tooling/`), secrets, client data.

`PROGRESS.json` and the folders for approvals and evidence are `PLANNED`: they arrive when stage AK3 builds the `ak` tool.
