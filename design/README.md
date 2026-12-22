# `design/` — design assets

| | |
|---|---|
| Purpose | The design system and, later, brand assets, design exports and approved snapshots |
| Owner | The owner approves every design release. Rules: `AK-CORE.md` Parts 14 and 15 |

| Path | Content | Status |
|---|---|---|
| [ak-default/](ak-default/README.md) | AK Default design system, the single source of truth. Its Claude artifact is a copy of the signed release tag | 1.0.0 released on 14 December 2026 |
| brand/, inbox/, reviews/, claude-design/, approved/ | Brand layer, export intake, design QA reports, exports, approved snapshots | `PLANNED`, stage AK6 |

**Belongs here:** design sources and approved design output. **Does not belong here:** application UI code (later
under libs/ and apps/), export ZIP files (ignored by git), client brands.

Files under `design/ak-default/` change only through a release of the design system: `SHA256SUMS` covers them.
