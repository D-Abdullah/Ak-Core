# `ai/`: working state of the agents

| | |
|---|---|
| Purpose | State and records that agents read to resume work, and that show what was decided and found |
| Owner | The Orchestrator (Claude Code) writes; the owner decides. Rules: `AK-CORE.md` Part 24 |

| Path | Look here for |
|---|---|
| [HANDOFF.md](HANDOFF.md) | **The live state.** Start here |
| [DECISION-INDEX.md](DECISION-INDEX.md) | The decisions that still bind, by topic |
| [DECISIONS.md](DECISIONS.md) | Every recorded decision, `D-nn` and `PD-nnn`, newest last |
| [PROBLEM-REGISTER.md](PROBLEM-REGISTER.md) | Failed items and review findings, `PRB-…` |
| [BACKLOG.md](BACKLOG.md) | Open minor findings and known limits, each with a task and a target release |
| [waves/](waves/ak-default-2.0-plan.md) | The active plan, its task graph and the [file order](waves/ak-default-2.0-file-order.md) |
| [reviews/](reviews/README.md) | Review results that the Codex adapter stores |
| [prep/](prep/README.md) | History of the pre-stage AK-PREP and of the work up to 1.0.x. Nothing new goes there |
| runs/ | Raw adapter logs. Not in Git, because they can hold the reviewed material |
| `CHECKPOINT.md` | Written by a hook before the context is compacted. Not in Git |

## Run

The tasks of the active plan that can start now:

```sh
node tooling/waves/check-graph.mjs --ready
```

**Belongs here:** state, decisions, problems, reviews. **Does not belong here:** specifications and change requests
(`docs/`), scripts (`tooling/`), temporary work (`.scratch/`), secrets, client data.

`PROGRESS.json` and the folders for approvals and evidence are `PLANNED`: they arrive when stage AK3 builds the `ak` tool.
