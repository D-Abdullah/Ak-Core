# `docs/`: documents about AK-Core

| | |
|---|---|
| Purpose | The specification, change requests, standards, research and history. The map of the specification is in the root [README.md](../README.md) |
| Owner | The owner decides on change requests; the Orchestrator keeps the files |

| Path | Content | Binding |
|---|---|---|
| [STRUCTURE.md](STRUCTURE.md) | Where each kind of file goes, and how files are named | Yes |
| [spec/](spec/README.md) | The specification. Start at [`AK-CORE.md`](spec/AK-CORE.md); its Parts are in `spec/core/` | Yes |
| [change-requests/](change-requests/README.md) | One file per change of the specification, plan or process. [INDEX.md](change-requests/INDEX.md) lists CR-001 to CR-027 only | Once the owner approves it |
| `adr/` | Architecture decisions: [0022 typefaces](adr/ADR-0022-ak-default-typefaces.md), [0023 motion and chart tokens](adr/ADR-0023-ak-default-motion-and-chart-tokens.md), [0024 chart library](adr/ADR-0024-ak-default-chart-library.md), [0025 unattended runs](adr/ADR-0025-isolated-environment-for-unattended-runs.md) (not decided) | Only with the status `accepted` |
| [standards/](standards/README.md) | What each project document, the code and the logs must contain; the Page Map standard is in `standards/page-map/` | No, `PROPOSED` |
| [research/](research/README.md) | Research and the decisions `D-RD-nnn` | No, `PROPOSED` |
| [handoffs/](handoffs/README.md) | Prompts and handovers that started earlier work | No, history |

## Run

Links, requirement IDs and paths in all Markdown files:

```sh
node tooling/validators/check-references.mjs
```

**Belongs here:** documents about AK-Core itself. **Does not belong here:** state, decisions and reviews (`ai/`), design
system documents (`design/ak-default/`), client documents.
