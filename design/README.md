# `design/`: design assets

| | |
|---|---|
| Purpose | The design system and, later, brand assets, design exports and approved pages |
| Owner | The owner approves every design release. Rules: `AK-CORE.md` Parts 14 and 15 |

| Path | Content |
|---|---|
| [ak-default/](ak-default/README.md) | AK Default, the design system and single source of truth. Its guide says how to use, check and extend it |

The folders brand/, inbox/, reviews/, claude-design/ and approved/ are `PLANNED` (stage AK6) and do not exist yet.

The last approved release of AK Default is 2.0.1 (its tag, set by the owner when it is published, is `ak-default-v2.0.1`). What the tree holds now is named in
`ak-default/source/tokens/release.ts`; a version that is in the making is not released.

## Run

The guide of the design system has all commands. The quickest check that the sources still build:

```sh
cd design/ak-default/qa
npm ci
npm run build
```

**Belongs here:** design sources and approved design output. **Does not belong here:** application UI code (later
under libs/ and apps/), export ZIP files (ignored by Git), client brands.

`ak-default/SHA256SUMS` covers the files of the design system: after a change there the list is written again
(`tooling/validators/ds-checksums.sh`).
