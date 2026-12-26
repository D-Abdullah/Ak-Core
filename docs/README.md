# `docs/`: documents about AK-Core

| | |
|---|---|
| Purpose | The specification, change requests, standards, research and history. The map of the specification is in [spec/README.md](spec/README.md) |
| Owner | The owner decides on change requests; the Orchestrator keeps the files |

| Path | Content | Binding |
|---|---|---|
| [STRUCTURE.md](STRUCTURE.md) | Where each kind of file goes, and how files are named | Yes |
| [spec/](spec/README.md) | The specification. Start at [`AK-CORE.md`](spec/AK-CORE.md); its Parts are in `spec/core/` | Yes |
| [change-requests/](change-requests/README.md) | One file per change of the specification, plan or process. [INDEX.md](change-requests/INDEX.md) lists them | Once the owner approves it |
| `adr/` | Architecture decisions: [0022 typefaces](adr/ADR-0022-ak-default-typefaces.md), [0023 motion and chart tokens](adr/ADR-0023-ak-default-motion-and-chart-tokens.md), [0024 chart library](adr/ADR-0024-ak-default-chart-library.md), [0025 unattended runs](adr/ADR-0025-isolated-environment-for-unattended-runs.md) (not decided) | Only with the status `accepted` |
| [standards/](standards/README.md) | What each project document, the code and the logs must contain; the Page Map standard is in `standards/page-map/` | No, `PROPOSED` |
| [research/](research/README.md) | Research and the decisions `D-RD-nnn` | No, `PROPOSED` |
| [handoffs/](handoffs/README.md) | Prompts and handovers that started earlier work | No, history |

## Where each rule, command and skill is explained

One page per subject. "In a project" is the page of the private copy (its source is in `tooling/copy/`).

| Subject | Here | In a project |
|---|---|---|
| Every skill, and what it is for | [skill table](../README.md#skills-and-commands) | `README.md`, "Skills" |
| Every command: checks, tests and tools | [tooling](../tooling/README.md), which links the page of each folder; [document commands](../tooling/copy/scripts/docs/README.md) | `AGENTS.md`, "Checks"; `apps/README.md`; the `README.md` of a folder in `scripts/` or `tooling/` |
| Language of replies and files | [report style](../.claude/output-styles/ak-report.md) | the same file; `AGENTS.md` |
| Context meter and handover | [session](../tooling/session/README.md) | `tooling/session/README.md` |
| Which model and effort an agent gets | [models](../tooling/global-settings/files/agent-models.md) | `AGENTS.md`, working rule 6 |
| Agent guards | `CLAUDE.md`, "Guardrails" | `CLAUDE.md`, `AGENTS.md`, "Never" |
| Long checks in the background | [ak-run-waves](../.claude/skills/ak-run-waves/SKILL.md) | the same skill |
| Time limit of a slice | `AGENTS.md`, working rule 11 | `AGENTS.md`, working rule 3 |
| Measuring the way of working | [evals](../tooling/evals/README.md) | not in a project |
| From a mistake to a guard | [session](../tooling/session/README.md) | `tooling/session/README.md` |
| The one command, /ak | [ak](../.claude/skills/ak/SKILL.md) | `README.md`; the same skill |
| Proving that the copy works | [copy guide](copy-guide/README.md) | not in a project |
| The project owns its copied files | [copy guide](copy-guide/README.md) | `AGENTS.md`, "Files" |
| Agent files of a project | [copy guide](copy-guide/README.md) | `README.md`, "First day" |
| Order of documents and folders | [STRUCTURE.md](STRUCTURE.md), [standards](standards/README.md) | `docs/README.md` |
| Finding faults from logs and traces | [logs and traces](standards/11-logs-and-traces.md) | `tooling/debug-kit/README.md` |
| Run log of agent work | [session](../tooling/session/README.md), [ak](../.claude/skills/ak/SKILL.md) | `tooling/session/README.md` |
| How code is written and commented | [code](standards/13-code.md) | the same file; `tooling/code-rules/README.md` |
| The small application that runs | [starting application](../tooling/copy/skeleton/apps/README.md) | `apps/README.md` |
| From a design page to the application | [ak-slice](../.claude/skills/ak-slice/SKILL.md) | `docs/00-ak-core/page-example/README.md` |
| Settings for all projects of one person | [global settings](../tooling/global-settings/README.md) | not in a project |
| Shape of an agent reply | [report style](../.claude/output-styles/ak-report.md) | the same file |
| Short or vague requests | [ak](../.claude/skills/ak/SKILL.md), section 5 | the same skill; `AGENTS.md`, "Ask, do not guess" |
| Making a plan | [plan standard](standards/10-plan.md), [ak-plan](../.claude/skills/ak-plan/SKILL.md) | the same files |
| Large and sensitive systems | [system patterns](standards/12-system-patterns.md) | the same file; `tooling/patterns/README.md` |
| From a planning session to a working session | [plan standard](standards/10-plan.md), sections 5 and 6 | `scripts/plan/README.md` |
| One independent review | [ak-review](../.claude/skills/ak-review/SKILL.md), [review pack](../tooling/review/README.md) | the same files; `AGENTS.md`, "Reviews" |
| From a review to the client report | [report commands](../tooling/copy/scripts/report/README.md) | `scripts/report/README.md` |
| One master plan, features and tasks | [plan standard of a project](standards/09-implementation-plan.md), [plan commands](../tooling/copy/scripts/plan/README.md) | `scripts/plan/README.md` |

## Run

Links, requirement IDs and paths in all Markdown files:

```sh
node tooling/validators/check-references.mjs
```

**Belongs here:** documents about AK-Core itself. **Does not belong here:** state, decisions and reviews (`ai/`), design
system documents (`design/ak-default/`), client documents.
