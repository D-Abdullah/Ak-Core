# `docs/` — index

| | |
|---|---|
| Purpose | The specification, change requests, research and handover records. Map of the specification: `README.md` in the repository root |
| Owner | The owner decides on change requests; the Orchestrator keeps the files |

| Path | Content | Normative |
|---|---|---|
| [spec/](spec/README.md) | The specification, with the index `AK-CORE.md`. Its Parts are in `spec/core/` | Yes |
| [change-requests/](change-requests/README.md) | One file per change of the specification, the plan or the process; `INDEX.md` lists them | Only after the owner approves, and then through the changed document |
| `adr/` | Architecture decision records (`AK-CORE.md` Part 0.2). Four so far, for the design system (0022 to 0024, accepted with CR-031) and for unattended runs (0025, waits): [ADR-0022](adr/ADR-0022-ak-default-typefaces.md), [ADR-0023](adr/ADR-0023-ak-default-motion-and-chart-tokens.md), [ADR-0024](adr/ADR-0024-ak-default-chart-library.md) and [ADR-0025](adr/ADR-0025-isolated-environment-for-unattended-runs.md) | Only with the status `accepted` |
| [research/](research/README.md) | Research and the R&D decisions `D-RD-nnn` | No, `PROPOSED` |
| [handoffs/](handoffs/README.md) | Prompts and handovers that started earlier work | No, history |

**Belongs here:** documents about AK-Core itself. **Does not belong here:** session state and evidence (`ai/`), design
system documents (`design/ak-default/`), client documents.
