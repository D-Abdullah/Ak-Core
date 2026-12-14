# CR-017 — One canonical version matrix and one pin registry

| Field | Value |
|---|---|
| ID | CR-017 |
| Title | One canonical version matrix (TRD §20), one pin registry, verified tool versions, Node 24 pin and Node 26 evaluation |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (AK-PREP PREP-05 drafting subagent) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (plus `infra` for option b: `.nvmrc`) |
| Sources | GAP-013, GAP-020; PD-007 (CP-1 answer 4: `.nvmrc` 24.23.0 now + CR to evaluate Node 26); decision T1; ADR-0003 |
| Impacted IDs | T1, ADR-0003, FR-007, FEAT-13, NFR-14, TR-08, CON-03, AS-03, OQ-03, DD-04, T1.1, T1.3 |

## 1. Reason

1. **Two matrices.** `AK-CORE.md` Part 0.2 gives the TRD ownership of "technology versions, compatibility matrix" (`AK-CORE.md:93`, `AK-CORE-TRD.md:10`), but `AK-CORE-TRD.md:292` defers row status to `AK-CORE.md` 29.1 and the two tables differ (`AK-CORE-TRD.md:294–308` vs `AK-CORE.md:2690–2704`): the TRD lacks Claude Code and Codex rows, 29.1 lacks Zod, BullMQ and the test tools, and 29.1 still has unresolved rows ("Current 2.1.x", "Current", "Record at AK1"). `AK-CORE-SRS.md:330` points to 29.1, not to the owner.
2. **Three pin locations.** Exact versions are said to live in `docs/COMPATIBILITY.md` (`AK-CORE-CATALOG.md:767`, `AK-CORE.md:2706`, `AK-CORE-SRS.md:82`), in `tooling/registry.yaml` (`AK-CORE.md:2399`, a path that appears nowhere else) and in `catalogs/tooling/*.yaml` (`AK-CORE.md:2419`, 24.13 `version` field at `AK-CORE.md:2467`; `AK-CORE-SRS.md:257` DR-05).
3. **Two MCP snapshot paths.** `catalogs/tooling/mcp-snapshots/<id>.json` (`AK-CORE.md:2419`) vs `catalogs/tooling/mcp-servers/<id>.tools.json` (`AK-CORE.md:1968`, `AK-CORE-CATALOG.md:741`, `AK-CORE-CATALOG.md:969`).
4. **Verified versions to record** (evidence on disk):
   - Claude Code 2.1.319 installed — `ai/prep/evidence/prep-00/preflight.txt` (2026-12-06T20:10Z), `ai/prep/evidence/prep-01/claude-doctor.txt`. VERIFIED 2026-12-06 (local command output).
   - Codex CLI 0.174.0 installed — `ai/prep/evidence/prep-01/codex-upgrade-0.174.0.txt` (2026-12-06T20:22Z); PD-006. VERIFIED 2026-12-06 (local command output).
   - `@playwright/mcp` 0.0.86 pinned and connected — `.mcp.json`, `ai/prep/evidence/prep-01/claude-mcp-list.txt`. VERIFIED 2026-12-06 (local command output).
   - Node pin 24.23.0 — `.nvmrc` (PD-007).
5. **Node facts** — `ai/prep/evidence/node-lts-check.txt` (2026-12-07T00:54Z; sources <https://nodejs.org/dist/index.json> and nodejs/Release `schedule.json`), VERIFIED 2026-12-07:
   - v24 (Krypton): LTS since 2025-10-28, Maintenance since 2026-10-20, end of life 2028-04-30; latest v24.23.0 (2026-11-30); latest security release v24.22.3 (2026-11-10). Local machine runs v24.16.0, which predates both security releases v24.22.1 and v24.22.3.
   - v26 (Lithium): Active LTS since 2026-10-28, Maintenance from 2027-10-20, end of life 2029-04-30; latest v26.14.0 (2026-11-30).
   - The fixed baseline (decision T1: Node 24 LTS) may change only through an owner-approved CR, so the Node line is presented as options (section 6).

## 2. Changes (recommended: main patch + option a)

The main patch makes `AK-CORE-TRD.md` §20 the only matrix (absorbing the evidence column of 29.1, adding the verified tool rows), reduces 29.1 to a pointer plus the normative "never `latest`" rule, and fixes the pin registry and snapshot paths. Option a needs no further diff: it keeps decision T1 and the Node 24 baseline, records the 24.23.0 pin, and keeps Node 26 as the CI matrix job that the spec already requires (`AK-CORE-SRS.md:62`, `AK-CORE-TRD.md:276`).

| # | File and lines | What changes |
|---|---|---|
| 1 | `AK-CORE-TRD.md:292–308` | Intro sentence and table of §20 replaced by the canonical matrix (rows merged from TRD §20 and `AK-CORE.md` 29.1; new rows Claude Code, Codex CLI, Playwright MCP; Node row with VERIFIED schedule facts and the 24.23.0 pin). Bare URLs moved from 29.1 are wrapped in `<…>` |
| 2 | `AK-CORE.md:2399` | `tooling/registry.yaml` → `catalogs/tooling/mcp-servers.yaml` (`version` field) |
| 3 | `AK-CORE.md:2419` | Snapshot path `catalogs/tooling/mcp-snapshots/<id>.json` → `catalogs/tooling/mcp-servers/<id>.tools.json` |
| 4 | `AK-CORE.md:2686–2706` | 29.1 table removed; heading, pointer and rule rewritten |
| 5 | `AK-CORE-CATALOG.md:767` | Tool pins live in `catalogs/tooling/*.yaml` |
| 6 | `AK-CORE-SRS.md:82` (FR-007), `:330` (§11) | Check against `docs/COMPATIBILITY.md` and `catalogs/tooling/*.yaml`; matrix reference → TRD §20 |
| 7 | `AK-CORE-PRD.md:177` (FEAT-13) | Same as FR-007 |

The current text of every location is quoted in the `-` lines of the diff below, a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`.

````diff
diff --git a/AK-CORE-CATALOG.md b/AK-CORE-CATALOG.md
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -765,5 +765,5 @@ Product MCP server (a capability pack for products built on AK-Core) is a separa
 # Part 9 — CLI and Engineering Tool Registry
 
-Every tool: exact version pinned in `docs/COMPATIBILITY.md` at AK1; `ak doctor` runs the verification command; removal is the inverse of install. Telemetry is disabled where the tool allows it.
+Every tool: exact version pinned in its `catalogs/tooling/*.yaml` entry (`version` field) at AK1; `ak doctor` runs the verification command; removal is the inverse of install. Telemetry is disabled where the tool allows it.
 
 | ID | Role | Install | Verify | Vendor dependency | Data exposure | Credentials / permissions | Initial status |
diff --git a/AK-CORE-PRD.md b/AK-CORE-PRD.md
--- a/AK-CORE-PRD.md
+++ b/AK-CORE-PRD.md
@@ -175,5 +175,5 @@ Releases: **R1** = end of AK4 (usable core, ~week 9); **R2** = end of AK5 (compl
 | FEAT-11 `ak init` | Asks name, slug, tier, archetype, platforms, markets, gated modules, packs; writes `ak.modules.yaml`; renames workspace; prunes disabled modules; installs hooks; prints the next prompt | Re-run on an initialized repo (idempotent; `--dry-run` default; `--force` to overwrite); missing toolchain → points to `ak doctor` | — |
 | FEAT-12 `ak enable/disable` | Toggles a gated module or pack; regenerates routes, nav, permissions, migrations stubs; opens a change record | Disabling a core module → refused without an ADR ID; disabling a module with data → refused until a data decision is recorded; dependency missing → explains chain | `ak.modules.yaml` |
-| FEAT-13 `ak doctor` | Verifies binaries and versions against `docs/COMPATIBILITY.md`; checks MCP pins; `--write-mcp` renders pinned `.mcp.json` | Offline machine; partial installs; `rtk` name clash; `@latest` found | Compatibility matrix, tool registry |
+| FEAT-13 `ak doctor` | Verifies binaries and versions against `docs/COMPATIBILITY.md` and `catalogs/tooling/*.yaml`; checks MCP pins; `--write-mcp` renders pinned `.mcp.json` | Offline machine; partial installs; `rtk` name clash; `@latest` found | Compatibility matrix, tool registry |
 | FEAT-14 `ak gate <id>` | Runs a gate's checks, writes gate record and evidence; enforces track rules (no `FRONTEND_PLAN` without `BACKEND_REVIEWED` and `DESIGN_APPROVED`) | Flaky tests → quarantine policy; partial pass → `failed` with list | Gate definitions |
 | FEAT-15 `ak sync` | Merges upstream changes into `ak-sync/<version>` with changelog; runs `SYNC` gate | Conflicts; breaking kernel changes requiring codemods; locally modified generated skills | AK-Core version |
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -80,5 +80,5 @@ BRS CON-01…CON-10 and AS-01…AS-07 apply. No API keys are required for AK-Cor
 | FR-005 | When the owner runs `ak enable <id>` or `ak disable <id>`, the CLI shall update `ak.modules.yaml`, verify dependencies, run the module generator, and create a change record. | FEAT-12 | Must@R1 | T |
 | FR-006 | If a module to be disabled owns tables containing data, then the CLI shall refuse until a data decision (keep tables / migrate / drop with backup) is recorded. | FEAT-12 | Must@R1 | T |
-| FR-007 | When the owner runs `ak doctor`, the CLI shall check every required binary and version (Node, pnpm, Docker, Compose, gh, Claude Code, Codex CLI, typescript-language-server, uv, and every tool whose registry status is `TRIAL` or `APPROVED`) against `docs/COMPATIBILITY.md` and print pass/fail with the exact fix for each failure. | FEAT-13 | Must@R1 | T |
+| FR-007 | When the owner runs `ak doctor`, the CLI shall check every required binary and version (Node, pnpm, Docker, Compose, gh, Claude Code, Codex CLI, typescript-language-server, uv, and every tool whose registry status is `TRIAL` or `APPROVED`) against `docs/COMPATIBILITY.md` (runtimes) and `catalogs/tooling/*.yaml` (tools) and print pass/fail with the exact fix for each failure. | FEAT-13 | Must@R1 | T |
 | FR-008 | When `ak doctor` finds a binary named `rtk` that is not the RTK token-reduction tool, it shall report the name clash (verified by `rtk gain`). | FEAT-13 | Should@1.0 | T |
 | FR-009 | When the owner runs `ak gate <GATE-ID>`, the CLI shall run the gate's configured checks, write the gate record (`schemas/gate-record.schema.json`) and evidence files, and exit non-zero on failure. | FEAT-14 | Must@R1 | T |
@@ -330,5 +330,5 @@ WCAG 2.2 AA for every kernel UI component and page; reduced motion honored; RTL/
 ## 11. Operational and compatibility requirements
 
-AK-Core itself: semantic versioning, `CHANGELOG.md` with migration notes, tagged and signed releases, `ak sync` upgrade path, compatibility matrix with sources and dates (`AK-CORE.md` 29.1), quarterly re-verification of registries. Products: SLOs, backups, monitoring per `AK-CORE.md` Part 22.
+AK-Core itself: semantic versioning, `CHANGELOG.md` with migration notes, tagged and signed releases, `ak sync` upgrade path, compatibility matrix with sources and dates (`AK-CORE-TRD.md` §20), quarterly re-verification of registries. Products: SLOs, backups, monitoring per `AK-CORE.md` Part 22.
 
 ## 12. Acceptance criteria
diff --git a/AK-CORE-TRD.md b/AK-CORE-TRD.md
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -290,21 +290,26 @@ Pino → stdout (JSON) → log store; OpenTelemetry SDK (traces + metrics, `@nes
 ## 20. Compatibility matrix
 
-Research of 3 December 2026; row status as in `AK-CORE.md` 29.1 (`VERIFIED` only where a source is cited there; all other rows `PARTIALLY_VERIFIED` until confirmed with links at T1.3). Exact patch versions are pinned at AK1 in `docs/COMPATIBILITY.md`.
+This section is the single canonical version matrix of AK-Core (the TRD owns technology versions, `AK-CORE.md` Part 0.2); other documents reference it and never copy it. Rows state version *policies*. Exact pins live in exactly two places: `docs/COMPATIBILITY.md` for runtimes, frameworks and libraries (with POC results, source links and dates), and the `version` field of `catalogs/tooling/*.yaml` for tools, CLIs, MCP servers and plugins (`AK-CORE.md` 24.13). Remote MCP servers are pinned by URL plus the SHA-256 of their tool snapshot `catalogs/tooling/mcp-servers/<id>.tools.json`. Research of 3 December 2026, updated 7 December 2026 (AK-PREP); rows without a dated `VERIFIED` source stay `PARTIALLY_VERIFIED` until confirmed with links at T1.3.
 
-| Component | Version policy | Verification |
+| Component | Version policy | Evidence / status |
 |---|---|---|
-| Node.js | 24 LTS (EOL 2028-04-30); 26 in matrix | PARTIALLY_VERIFIED — confirm at T1.3 |
-| pnpm | Pinned via `packageManager` | At AK1 |
-| Nx | ≥ 23.2 (Angular 22.1); all `@nx/*` identical | PARTIALLY_VERIFIED — confirm at T1.3 |
-| Angular | 22.x | VERIFIED (v22 June 2026; v23 targeted June 2027 under the new yearly cadence); requirements confirm at T1.3 |
-| TypeScript | 6.0.x (Angular 22 requirement); TS 7 optional for type-checking | PARTIALLY_VERIFIED — confirm at T1.3 |
-| NestJS | 12.x; `@nestjs/swagger` 12.x | PARTIALLY_VERIFIED — confirm at T1.3 |
+| Node.js | 24 LTS line (decision T1, ADR-0003); exact pin `24.23.0` in `.nvmrc`; Node 26 tested in a CI matrix job | VERIFIED 2026-12-07 (<https://nodejs.org/dist/index.json> and nodejs/Release `schedule.json`; `ai/prep/evidence/node-lts-check.txt`): v24 (Krypton) Maintenance LTS since 2026-10-20, end of life 2028-04-30, latest v24.23.0 (2026-11-30), latest security release v24.22.3 (2026-11-10); v26 (Lithium) Active LTS since 2026-10-28, Maintenance from 2027-10-20, end of life 2029-04-30, latest v26.14.0 (2026-11-30). PARTIALLY_VERIFIED: Node 22 end of life 30 Apr 2027; from Node 27 one major per year |
+| pnpm | Pinned via `packageManager` | Record at AK1 |
+| Nx | ≥ 23.2; all `@nx/*` identical | PARTIALLY_VERIFIED: Angular 22.1 requires Nx ≥ 23.2; Nx 23 requires Node 22+ |
+| Angular | 22.x | VERIFIED: v22 released June 2026; from v22 majors are yearly, v23 targeted June 2027 — <https://infoq.com/news/2026/08/angular-v22-released> , <https://angular.love/angular-new-release-cycle-release-schedule-change-explained> . PARTIALLY_VERIFIED: requires TypeScript 6; drops Node 20; supports Node ^22.22.3 / ^24.15 / ^26; Signal Forms and Angular Aria stable; OnPush default |
+| TypeScript | 6.0.x (Angular 22 requirement); TS 7 (`tsc` native, released Jul 2026) optional for fast type-checking only | PARTIALLY_VERIFIED: Angular 22 pins TS 6 |
+| NestJS | 12.x | PARTIALLY_VERIFIED: ESM packages, Standard Schema validation in route decorators, `@nestjs/observe`; runtime Node 20.19+/22.12+; Jest on Nest 12 needs Node 24.9+ (AK-Core uses Vitest) |
+| `@nestjs/swagger` | 12.x with `standardSchemaConverter` + `zod-openapi` (T3) | PARTIALLY_VERIFIED: Swagger 12 reflects Standard Schema route schemas via a converter |
 | Zod | 4.x (Standard Schema) | At AK1 |
-| TypeORM | 1.x | PARTIALLY_VERIFIED — confirm at T1.3 |
-| PostgreSQL | 18 default; 19 after POC | PARTIALLY_VERIFIED — confirm at T1.3 |
-| Valkey | 8.x/9.x | PARTIALLY_VERIFIED — confirm at T1.3 |
+| TypeORM | 1.x | PARTIALLY_VERIFIED: 1.0 released 19 May 2026; Node 20+; codemod `@typeorm/codemod v1` |
+| PostgreSQL | 18 default (T4); 19 after POC | PARTIALLY_VERIFIED: 19 released 19 Nov 2026 |
+| Valkey | 8.x/9.x default (T5); Redis 8 by ADR | PARTIALLY_VERIFIED: Valkey BSD-3; Redis 8 RSALv2/SSPL/AGPLv3; BullMQ supports Redis-compatible 6.2+ |
 | BullMQ | 5.x (Redis-protocol ≥ 6.2) | At AK1 |
-| Expo SDK | 58 (RN 0.88, React 19.3) | PARTIALLY_VERIFIED — confirm at T1.3 |
+| Expo SDK | 58 (React Native 0.88, React 19.3) | PARTIALLY_VERIFIED: Released 15 Oct 2026; min Node 22.13 (22.x) / 24.3 (24.x) |
 | Playwright, Storybook, Vitest, StrykerJS, k6 | Pinned at AK1 | At AK1 |
+| Claude Code | 2.1.x line; exact version recorded in `catalogs/tooling/cli-tools.yaml` at AK1 | VERIFIED 2026-12-06 on the owner machine (`claude --version`, `claude doctor`; `ai/prep/evidence/prep-00/preflight.txt`, `ai/prep/evidence/prep-01/claude-doctor.txt`): 2.1.319 installed. PARTIALLY_VERIFIED: Skills, plugins (auto-load from `.claude/skills`), hooks, agent teams (experimental) |
+| Codex CLI | Exact version recorded in `catalogs/tooling/cli-tools.yaml`; used only through the `tooling/agents/` adapters | VERIFIED 2026-12-06 on the owner machine (`codex --version` after `codex update`; `ai/prep/evidence/prep-01/codex-upgrade-0.174.0.txt`): 0.174.0 installed; `codex exec` flags per Part 23.3 VERIFIED 2026-12-06 against the official Codex docs and `codex exec --help` (`ai/prep/research/codex-docs-2026-12-06.md`) |
+| Playwright MCP (`@playwright/mcp`) | Exact version in `.mcp.json`, rendered from `catalogs/tooling/mcp-servers.yaml` | VERIFIED 2026-12-06 (`claude mcp list` shows `npx -y @playwright/mcp@0.0.86` connected; `ai/prep/evidence/prep-01/claude-mcp-list.txt`): pinned 0.0.86 |
+| Design tokens (DTCG) | Format 2025.10. The resolver field `version` is the string `"2025.10"`: the DTCG format version, not a date and not the design-system version; release builds never renumber it | PARTIALLY_VERIFIED: `$schema` `https://www.designtokens.org/schemas/2025.10/resolver.json` in `design/ak-default/exports/dtcg/ak-default.resolver.json`; confirm with a source link in `docs/COMPATIBILITY.md` at T1.3 (row content from CR-006) |
 
 ## 21. Risks and technical debt
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2468,5 +2468,5 @@ User-level vs project-level configuration:
 ## 24.10 MCP catalog (`.mcp.json`) and commands
 
-Project-scoped servers live in `.mcp.json` (committed; Claude Code asks the owner to approve them once). Secrets come from environment variables, never from the file. Verify every command and URL at setup; record the verified version in `tooling/registry.yaml`.
+Project-scoped servers live in `.mcp.json` (committed; Claude Code asks the owner to approve them once). Secrets come from environment variables, never from the file. Verify every command and URL at setup; record the verified version in `catalogs/tooling/mcp-servers.yaml` (`version` field, Part 24.13).
 
 ```json
@@ -2488,5 +2488,5 @@ Project-scoped servers live in `.mcp.json` (committed; Claude Code asks the owne
 ```
 
-`<PINNED_VERSION>` and `<PINNED_TAG>` are filled by `ak doctor --write-mcp` from `catalogs/tooling/mcp-servers.yaml` (verify the Serena install command at T4.8); a literal `@latest` fails CI. **Remote (HTTP) MCP servers** have no package version: they are pinned by URL plus the SHA-256 of a stored snapshot of their tool list and schemas (`catalogs/tooling/mcp-snapshots/<id>.json`); `ak doctor` re-fetches the tool list and fails on drift until the change is reviewed (tool-poisoning and rug-pull protection). A read-only PostgreSQL MCP is added only after AK3 selects a maintained server (Catalog `mcp-postgres-ro`) and connects with a role that has `default_transaction_read_only = on` and a `statement_timeout`.
+`<PINNED_VERSION>` and `<PINNED_TAG>` are filled by `ak doctor --write-mcp` from `catalogs/tooling/mcp-servers.yaml` (verify the Serena install command at T4.8); a literal `@latest` fails CI. **Remote (HTTP) MCP servers** have no package version: they are pinned by URL plus the SHA-256 of a stored snapshot of their tool list and schemas (`catalogs/tooling/mcp-servers/<id>.tools.json`); `ak doctor` re-fetches the tool list and fails on drift until the change is reviewed (tool-poisoning and rug-pull protection). A read-only PostgreSQL MCP is added only after AK3 selects a maintained server (Catalog `mcp-postgres-ro`) and connects with a role that has `default_transaction_read_only = on` and a `statement_timeout`.
 
 User-scope (all projects): Context7 via `claude mcp add --transport http context7 https://mcp.context7.com/mcp --header "Authorization: Bearer ${CONTEXT7_API_KEY}" --scope user` (verify the command at setup). Optional per project: Sentry and Cloudflare (read-only tokens), Graphify local MCP once its provenance is resolved.
@@ -2814,25 +2814,9 @@ AK-Core versioning: semantic versioning; every project pins its AK-Core version
 # Part 29 — Versions, Compatibility and Reference Library
 
-## 29.1 Version snapshot (research of 3 December 2026; re-verify with source links at T1.3 and at every bootstrap)
+## 29.1 Versions and compatibility (canonical matrix: `AK-CORE-TRD.md` §20)
 
-Status per row: `VERIFIED` rows cite a source checked on 3 Dec 2026; `PARTIALLY_VERIFIED` rows come from research notes without a recorded link and must be confirmed (with links) in `docs/COMPATIBILITY.md` at T1.3 before any ADR relies on them.
+The version matrix is owned by `AK-CORE-TRD.md` §20 (Part 0.2: the TRD owns technology versions); this file does not copy it. Exact pins: `docs/COMPATIBILITY.md` for runtimes, frameworks and libraries; the `version` field of `catalogs/tooling/*.yaml` for tools, CLIs, MCP servers and plugins (Part 24.13). Re-verify with source links at T1.3 and at every bootstrap.
 
-| Component | Decision | Evidence / status |
-|---|---|---|
-| Node.js | **24 LTS** (T1); 26 tested in a CI matrix job | PARTIALLY_VERIFIED: Node 22 EOL 30 Apr 2027; Node 24 EOL 30 Apr 2028; Node 26 LTS since Oct 2026, EOL Apr 2029; from Node 27 one major per year |
-| Angular | 22.x | VERIFIED: v22 released June 2026; from v22 majors are yearly, v23 targeted June 2027 — https://infoq.com/news/2026/08/angular-v22-released , https://angular.love/angular-new-release-cycle-release-schedule-change-explained . PARTIALLY_VERIFIED: requires TypeScript 6; drops Node 20; supports Node ^22.22.3 / ^24.15 / ^26; Signal Forms and Angular Aria stable; OnPush default |
-| TypeScript | 6.0.x (T2); TS 7 (`tsc` native, released Jul 2026) optional for fast type-checking only | PARTIALLY_VERIFIED: Angular 22 pins TS 6 |
-| NestJS | 12.x | PARTIALLY_VERIFIED: ESM packages, Standard Schema validation in route decorators, `@nestjs/observe`; runtime Node 20.19+/22.12+; Jest on Nest 12 needs Node 24.9+ (AK-Core uses Vitest) |
-| `@nestjs/swagger` | 12.x with `standardSchemaConverter` + `zod-openapi` (T3) | PARTIALLY_VERIFIED: Swagger 12 reflects Standard Schema route schemas via a converter |
-| TypeORM | 1.x | PARTIALLY_VERIFIED: 1.0 released 19 May 2026; Node 20+; codemod `@typeorm/codemod v1` |
-| PostgreSQL | 18 default (T4); 19 after POC | PARTIALLY_VERIFIED: 19 released 19 Nov 2026 |
-| Valkey | 8.x/9.x default (T5); Redis 8 by ADR | PARTIALLY_VERIFIED: Valkey BSD-3; Redis 8 RSALv2/SSPL/AGPLv3; BullMQ supports Redis-compatible 6.2+ |
-| Expo | SDK 58 (React Native 0.88, React 19.3) | PARTIALLY_VERIFIED: Released 15 Oct 2026; min Node 22.13 (22.x) / 24.3 (24.x) |
-| Nx | 23.2+ | PARTIALLY_VERIFIED: Angular 22.1 requires Nx ≥ 23.2; Nx 23 requires Node 22+ |
-| pnpm | Pinned via `packageManager` | Record at AK1 |
-| Claude Code | Current 2.1.x | PARTIALLY_VERIFIED: Skills, plugins (auto-load from `.claude/skills`), hooks, agent teams (experimental) |
-| Codex CLI | Current | PARTIALLY_VERIFIED: `codex exec` flags per Part 23.3 |
-
-Rule: never write `latest` in documents, Dockerfiles, CI or `.mcp.json`. Pin exact versions in lockfiles and record the compatibility matrix with source links and verification date in `docs/COMPATIBILITY.md`.
+Rule: never write `latest` in documents, Dockerfiles, CI or `.mcp.json`. Pin exact versions in lockfiles, record runtime and framework versions with source links and verification date in `docs/COMPATIBILITY.md`, and record tool versions in `catalogs/tooling/*.yaml`.
 
 ## 29.2 Reference library
````

## 3. Impact

- Requirements: FR-007 and FEAT-13 wording (behaviour unchanged except the second pin source); NFR-18 and FR-171 unchanged (they already read pins from the registry).
- Plan: T1.1 and T1.3 outputs unchanged (`docs/COMPATIBILITY.md` stays the runtime pin record); T4.4 registry pin check reads `catalogs/tooling/*.yaml` (already the case).
- Prompts: none quote 29.1 rows (checked with `grep -n "29.1" AK-Core-Master-Prompt.md`: no match).
- Files: `AK-CORE-TRD.md`, `AK-CORE.md`, `AK-CORE-CATALOG.md`, `AK-CORE-SRS.md`, `AK-CORE-PRD.md`; option b adds `AK-CORE-BRS.md`, `AK-Core-Master-Implementation-Plan.md`, `readme.md`, `.nvmrc`.
- Dates: none. Effort: main patch 0.5 h to apply and verify; option b adds an AK1 POC on Node 26 (already in T1.3 as "Node 26 run recorded") and about 1 h of document edits.
- Ordering with other CRs: canonical apply order (see `INDEX.md`) puts CR-010 before CR-017; CR-010 does not touch the 29.1 Codex row, so this diff is written against the tree after CR-001…CR-016. CR-006's DTCG row is carried here (row "Design tokens (DTCG)" in TRD §20) because this CR removes the 29.1 table. CR-023 (format-only) runs last.

## 4. Risk and rollback

- Risk: readers who bookmarked 29.1 find a pointer; mitigated by the heading naming the new location. The anchor of 29.1 changes; the reference checker found no link to it (`brokenLinks: 0` after the patch, section 7).
- Risk (option b): Node 26 support of the full Golden Path is not proven; Expo SDK 58 states minimum Node versions only for the 22.x and 24.x lines (PARTIALLY_VERIFIED, `AK-CORE.md:2700`).
- Rollback: `git revert` of the commit that applies this CR; no generated artifacts depend on it yet (`docs/COMPATIBILITY.md` and `catalogs/tooling/*.yaml` do not exist before AK1/AK3).

## 5. Conflicts recorded

- CONFLICT-PREP-021 (`ai/prep/CONFLICTS.md`): TRD §20 vs `AK-CORE.md` 29.1 (two matrices with different rows; GAP-020). Resolved by this CR in favour of the Part 0.2 owner (TRD §20 canonical, 29.1 points to it).

## 6. Options for the Node line (owner decision; the baseline changes only with your approval)

| Option | What it means | Consequences |
|---|---|---|
| **a. Keep the Node 24 baseline, pin 24.23.0, Node 26 as a tested CI matrix job (recommended)** | Decision T1 and ADR-0003 unchanged; `.nvmrc` stays `24.23.0` (already applied under PD-007); Node 26 job runs in `nightly.yml` (non-blocking until the ADR-0003 review before AK8) | No document churn beyond the main patch. Node 24 is in Maintenance LTS (security fixes only) until 2028-04-30, which covers AK-Core 1.0 (~week 24) and the first projects. Local machine must move from v24.16.0 to 24.23.0 (owner action; picks up the v24.22.1 and v24.22.3 security releases). Revisit at the ADR-0003 review (DD-04, AK8) or when the Node 26 job is green on the full workspace. |
| b. Move the baseline to Node 26 Active LTS now | Decision T1, ADR-0003, CON-03, AS-03, NFR-14, TR-08, the plan's AK1 tasks and `.nvmrc` change to Node 26 (pin 26.14.0); Node 24 becomes the matrix job until AK8 | Longer support window (end of life 2029-04-30 vs 2028-04-30) and Active LTS fixes. Risk: Golden Path support for Node 26 is not verified (Expo SDK 58 lists no Node 26 minimum; Angular 22 "supports ^26" is PARTIALLY_VERIFIED); the AK1 POC must prove it, with a documented fallback. About 20 lines across 9 files change. |

Option b diff — applies **on top of** the main patch above. It is not part of the canonical sequence (`apply-crs.sh` applies only fences whose info string is exactly `diff`); if the owner picks option b, it is re-issued against the tree after all approved CRs, because CR-018 appends a `Trace` cell (`BG-01, FEAT-10`) to the `NFR-14` row.

```diff option-b
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1245,3 +1245,3 @@ Lifecycle: `PROPOSED → BUILT_IN_PROJECT → HARVEST_CANDIDATE → GENERALIZED
 | Language | TypeScript `strict: true` | No unjustified `any`; `noUncheckedIndexedAccess` on |
-| Backend | Node.js 24 LTS + NestJS 12 | Modular monolith (`apps/api`) + workers (`apps/worker`) |
+| Backend | Node.js 26 LTS + NestJS 12 | Modular monolith (`apps/api`) + workers (`apps/worker`) |
 | ORM | TypeORM | PostgreSQL first; migrations only, never `synchronize` |
@@ -2665,3 +2665,3 @@ AK-Core is built first as a standalone product (owner decision D1), with all 30
 | AK0 | Governance and Source Audit | `AK-SPEC` | Nine canonical documents approved; preservation matrix; decision baseline |
-| AK1 | Product and Requirements Baseline | `AK-BASELINE` | Traceable BRS/PRD/SRS baseline; compatibility POC (Node 24, NestJS 12, Angular 22, Expo 58, TypeORM 1.x, PostgreSQL 18, Valkey) |
+| AK1 | Product and Requirements Baseline | `AK-BASELINE` | Traceable BRS/PRD/SRS baseline; compatibility POC (Node 26, NestJS 12, Angular 22, Expo 58, TypeORM 1.x, PostgreSQL 18, Valkey) |
 | AK2 | Architecture and Technical Decisions | `AK-ARCH` | ADRs, C4, threat model, schemas |
@@ -3047,3 +3047,3 @@ Decisions 5, 10, 26 and 27 are refined by D2–D4, D6–D7 and T1–T5 below; al
 | D11 | Markets in 1.0 | eg, sa, ae, eu, uk | Part 20 |
-| T1 | Runtime | Node 24 LTS; Node 26 in CI matrix | Replaces Node 22 (EOL 30 Apr 2027) |
+| T1 | Runtime | Node 26 LTS; Node 24 in CI matrix until AK8 | Replaces Node 24 (Maintenance LTS since 20 Oct 2026) |
 | T2 | TypeScript | 6.0.x; TS 7 optional for type-check | Angular 22 constraint |
diff --git a/AK-CORE-TRD.md b/AK-CORE-TRD.md
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -83,3 +83,3 @@ ADRs are created in AK2 (stage gate `AK-ARCH`); entries marked *decided* record
 | ADR-0002 | Distribution & updates | Template copy + `ak sync` (upstream remote, merge branch, gate) | decided |
-| ADR-0003 | Runtime line | Node 24 LTS for the whole workspace (EOL 30 Apr 2028); Node 26 matrix job; review before AK8 | to prove (AK1) |
+| ADR-0003 | Runtime line | Node 26 LTS for the whole workspace (EOL 30 Apr 2029); Node 24 matrix job until AK8; fallback to Node 24 if the AK1 POC fails | to prove (AK1) |
 | ADR-0004 | Module format | ESM across libraries (NestJS 12 ESM projects); CJS only by exception | to prove (AK1) |
@@ -275,3 +275,3 @@ Pino → stdout (JSON) → log store; OpenTelemetry SDK (traces + metrics, `@nes
 - Local: `infra/docker/compose.local.yml` (postgres, valkey, mailpit, minio, otel-collector optional).
-- AK-Core CI: `pr.yml`, `main.yml` (deploy sandbox to the AK-Core staging VPS), `nightly.yml` (E2E, mutation, evals, Node 26 matrix), `release.yml` (tag, attach OpenAPI/Postman/SBOM, changelog).
+- AK-Core CI: `pr.yml`, `main.yml` (deploy sandbox to the AK-Core staging VPS), `nightly.yml` (E2E, mutation, evals, Node 24 matrix), `release.yml` (tag, attach OpenAPI/Postman/SBOM, changelog).
 - Supply chain: Syft SBOM, cosign keyless via GitHub OIDC, `actions/attest-build-provenance`, verification with `cosign verify` and `gh attestation verify` at deploy.
@@ -295,3 +295,3 @@ This section is the single canonical version matrix of AK-Core (the TRD owns tec
 |---|---|---|
-| Node.js | 24 LTS line (decision T1, ADR-0003); exact pin `24.23.0` in `.nvmrc`; Node 26 tested in a CI matrix job | VERIFIED 2026-12-07 (<https://nodejs.org/dist/index.json> and nodejs/Release `schedule.json`; `ai/prep/evidence/node-lts-check.txt`): v24 (Krypton) Maintenance LTS since 2026-10-20, end of life 2028-04-30, latest v24.23.0 (2026-11-30), latest security release v24.22.3 (2026-11-10); v26 (Lithium) Active LTS since 2026-10-28, Maintenance from 2027-10-20, end of life 2029-04-30, latest v26.14.0 (2026-11-30). PARTIALLY_VERIFIED: Node 22 end of life 30 Apr 2027; from Node 27 one major per year |
+| Node.js | 26 LTS line (decision T1, ADR-0003); exact pin `26.14.0` in `.nvmrc`; Node 24 tested in a CI matrix job until AK8 | VERIFIED 2026-12-07 (<https://nodejs.org/dist/index.json> and nodejs/Release `schedule.json`; `ai/prep/evidence/node-lts-check.txt`): v24 (Krypton) Maintenance LTS since 2026-10-20, end of life 2028-04-30, latest v24.23.0 (2026-11-30), latest security release v24.22.3 (2026-11-10); v26 (Lithium) Active LTS since 2026-10-28, Maintenance from 2027-10-20, end of life 2029-04-30, latest v26.14.0 (2026-11-30). PARTIALLY_VERIFIED: Node 22 end of life 30 Apr 2027; from Node 27 one major per year |
 | pnpm | Pinned via `packageManager` | Record at AK1 |
@@ -324,3 +324,3 @@ This section is the single canonical version matrix of AK-Core (the TRD owns tec
 | TR-07 | Claude Design export path changes after 14 Dec 2026 | Local archival with manifest/checksums; ingest adapts; AS-06 |
-| TR-08 | Node 26 stream/legacy-module changes break dependencies | Node 24 baseline; 26 matrix job non-blocking until review |
+| TR-08 | Node 26 stream/legacy-module changes break dependencies (Expo SDK 58 states minimums only for Node 22.x and 24.x — PARTIALLY_VERIFIED) | AK1 POC on Node 26 (T1.3); fallback to the Node 24 line through ADR-0003 if the POC fails |
 
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -60,4 +60,4 @@ PER-01 owner, PER-02 orchestrator agent, PER-03 delegated agents, PER-05 collabo
 ### 2.3 Operating environment
-- Development: Linux x86_64, VS Code + Claude Code, Docker Engine + Compose v2, Node.js 24 LTS (ADR-0003), pnpm via Corepack, Python 3.12+ with `uv`, GitHub CLI, Codex CLI.
-- CI: GitHub Actions on Ubuntu 24.04 runners (pinned image label recorded in `docs/COMPATIBILITY.md`); Node 26 in a matrix job.
+- Development: Linux x86_64, VS Code + Claude Code, Docker Engine + Compose v2, Node.js 26 LTS (ADR-0003), pnpm via Corepack, Python 3.12+ with `uv`, GitHub CLI, Codex CLI.
+- CI: GitHub Actions on Ubuntu 24.04 runners (pinned image label recorded in `docs/COMPATIBILITY.md`); Node 24 in a matrix job until AK8.
 - Runtime targets: VPS (Ubuntu LTS) with Docker Compose behind Cloudflare; Caddy or Nginx adapter.
@@ -291,3 +291,3 @@ Module-specific requirements (class: C = core, G = gated):
 | NFR-13 | Flexibility | Enabling/disabling any gated module requires no manual code edits; tested for each gated module |
-| NFR-14 | Compatibility | Workspace builds and tests pass on Node 24 LTS; Node 26 matrix job reported (non-blocking until ADR-0003 review) |
+| NFR-14 | Compatibility | Workspace builds and tests pass on Node 26 LTS; Node 24 matrix job reported (non-blocking; removed at AK8 by ADR-0003 review) |
 | NFR-15 | Context efficiency | `CLAUDE.md` < 200 lines; `AGENTS.md` < 250 lines; combined subagent descriptions < 3,000 tokens; session-start output ≤ 40 lines |
diff --git a/AK-CORE-PRD.md b/AK-CORE-PRD.md
--- a/AK-CORE-PRD.md
+++ b/AK-CORE-PRD.md
@@ -259,3 +259,3 @@ Risks and assumptions: BRS RK-01…RK-09, AS-01…AS-07.
 | OQ-02 | Final Zod → OpenAPI path proven on NestJS 12 (`standardSchemaConverter` + `zod-openapi` vs `nestjs-zod`) | Orchestrator (ADR-0005) | AK1 POC |
-| OQ-03 | Node 26 readiness for the full workspace (keep 24 or move) | Orchestrator (ADR-0003 review) | AK8 |
+| OQ-03 | Node 26 baseline confirmed by the AK1 POC (fallback to 24) | Orchestrator (ADR-0003 review) | AK8 |
 | OQ-04 | Canonical Graphify repository (two owners cited) | Orchestrator | AK7 |
diff --git a/AK-CORE-BRS.md b/AK-CORE-BRS.md
--- a/AK-CORE-BRS.md
+++ b/AK-CORE-BRS.md
@@ -182,3 +182,3 @@ Capability packs (`AK-CORE.md` Part 10): multi-tenancy activation, booking, tick
 | CON-02 | Development machine: Linux x86_64; editor: VS Code with Claude Code |
-| CON-03 | Golden Path stack: NestJS 12 + PostgreSQL 18 + TypeORM 1.x + Valkey/BullMQ; Angular 22 (custom components on Angular CDK and `@angular/aria`); Expo SDK 58; Nx + pnpm; Node 24 LTS |
+| CON-03 | Golden Path stack: NestJS 12 + PostgreSQL 18 + TypeORM 1.x + Valkey/BullMQ; Angular 22 (custom components on Angular CDK and `@angular/aria`); Expo SDK 58; Nx + pnpm; Node 26 LTS |
 | CON-04 | Hosting default: VPS + Docker Compose + Cloudflare; Caddy default with Nginx adapter; code and CI on GitHub + GitHub Actions |
@@ -197,3 +197,3 @@ Capability packs (`AK-CORE.md` Part 10): multi-tenancy activation, booking, tick
 | AS-02 | Optional adapters (Cursor post-acquisition, OpenCode, Kilo) may be unavailable or change terms | Orchestrator | AK3 | Codex takes their tasks (already the default) |
-| AS-03 | NestJS 12, Angular 22, Expo SDK 58 and TypeORM 1.x run on one Node 24 LTS line | Orchestrator | AK1 compatibility POC | Split runtimes per app via ADR |
+| AS-03 | NestJS 12, Angular 22, Expo SDK 58 and TypeORM 1.x run on one Node 26 LTS line | Orchestrator | AK1 compatibility POC | Split runtimes per app via ADR |
 | AS-04 | A first new client project starts after AK-Core 1.0 | Owner | AK9 | Validate on an internal sandbox product only |
diff --git a/AK-CORE-CATALOG.md b/AK-CORE-CATALOG.md
--- a/AK-CORE-CATALOG.md
+++ b/AK-CORE-CATALOG.md
@@ -772,3 +772,3 @@ Every tool: exact version pinned in its `catalogs/tooling/*.yaml` entry (`versio
 | `gh` | GitHub CLI: issues, PRs, projects, releases, attestations | official apt repo | `gh --version` | GitHub | GitHub | repo-scoped auth | PROPOSED |
-| `node` | Runtime — Node.js 24 LTS (decision T1); 26 tested in CI | `fnm` + `.nvmrc` | `node -v` | — | — | — | PROPOSED |
+| `node` | Runtime — Node.js 26 LTS (decision T1); 24 tested in CI until AK8 | `fnm` + `.nvmrc` | `node -v` | — | — | — | PROPOSED |
 | `pnpm` | Package manager via Corepack (`packageManager` pinned) | `corepack enable` | `pnpm -v` | npm registry | — | — | PROPOSED |
diff --git a/readme.md b/readme.md
--- a/readme.md
+++ b/readme.md
@@ -49,3 +49,3 @@ Precedence when documents disagree: `AK-CORE.md` Part 0.2. Conflicts are recorde
 | Hosts | Claude Code + Codex; Cursor, OpenCode and Kilo adapters stay disabled until verified by ADR |
-| Stack | Node 24 LTS (Node 26 in the CI matrix), TypeScript 6.0, Nx ≥ 23.2, pnpm, NestJS 12 (ESM), Angular 22, Expo SDK 58, TypeORM 1.x, PostgreSQL 18, Valkey + BullMQ, Zod as the contract source |
+| Stack | Node 26 LTS (Node 24 in the CI matrix until AK8), TypeScript 6.0, Nx ≥ 23.2, pnpm, NestJS 12 (ESM), Angular 22, Expo SDK 58, TypeORM 1.x, PostgreSQL 18, Valkey + BullMQ, Zod as the contract source |
 | Edge | Caddy by default, with an Nginx adapter |
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -139,3 +139,3 @@ Estimated owner time: about 4 hours.
 | Owner / executor / reviewer | Owner / CC + subagent / Codex |
-| DoR / DoD | DoR: toolchain installable. DoD: all three app types build and run on Node 24; ADR-0003/0004/0005 evidence stored |
+| DoR / DoD | DoR: toolchain installable. DoD: all three app types build and run on Node 26; ADR-0003/0004/0005 evidence stored |
 | Tests / gates / evidence | POC build/run, Zod → OpenAPI sample, TypeORM 1.x migration on PostgreSQL 18, BullMQ on Valkey / `AK-BASELINE` / spike logs |
@@ -148,5 +148,5 @@ Estimated owner time: about 4 hours.
 |---|---|---|---|---|
-| T1.1 | Machine setup script `infra/scripts/setup-dev.sh` (idempotent; Node 24 via fnm, pnpm via Corepack, Docker, gh, uv, Claude Code, Codex, typescript-language-server) | CC + OW (sudo) | Script, `docs/COMPATIBILITY.md` draft | Re-runs cleanly; prints versions |
+| T1.1 | Machine setup script `infra/scripts/setup-dev.sh` (idempotent; Node 26 via fnm, pnpm via Corepack, Docker, gh, uv, Claude Code, Codex, typescript-language-server) | CC + OW (sudo) | Script, `docs/COMPATIBILITY.md` draft | Re-runs cleanly; prints versions |
 | T1.2 | Verify `codex exec` flags today; record in `tooling/agents/README.md`; record optional hosts as `DISABLED` | CC | README with date | Read-only dry run succeeds (FR-166); optional hosts disabled (FR-167) |
-| T1.3 | Compatibility POC: Nx 23.2 + pnpm workspace with NestJS 12 (ESM) + TypeORM 1.x + PostgreSQL 18 + Valkey/BullMQ, Angular 22 app, Expo SDK 58 app on Node 24; Node 26 run recorded | CC/architect | `spikes/compat/` | All build and run (AS-03) |
+| T1.3 | Compatibility POC: Nx 23.2 + pnpm workspace with NestJS 12 (ESM) + TypeORM 1.x + PostgreSQL 18 + Valkey/BullMQ, Angular 22 app, Expo SDK 58 app on Node 26; Node 24 run recorded | CC/architect | `spikes/compat/` | All build and run (AS-03) |
 | T1.4 | Zod 4 → Standard Schema validation → `@nestjs/swagger` 12 `standardSchemaConverter` → OpenAPI 3.1 on a sample endpoint; fallback trial | CC | Spike report | Sample validated and documented (OQ-02) |
@@ -396,3 +396,3 @@ Lane-B early start allowed from week 14 for T15.1–T15.3, after the last data f
 3. **Packs on demand and harvesting:** a project that needs a pack builds it inside the project with the pack contract (`AK-CORE.md` 10.1); after delivery it is generalized, scanned for client identifiers (FR-223), tested in the sandbox and released.
-4. **Quarterly review:** BG-01…BG-09 metrics, registry re-verification (entries older than 90 days), version upgrades (ADR-0003 review of Node 26), market-profile refresh.
+4. **Quarterly review:** BG-01…BG-09 metrics, registry re-verification (entries older than 90 days), version upgrades (ADR-0003 review: end of the Node 24 matrix job), market-profile refresh.
 
@@ -433,3 +433,3 @@ The 24-week target is aggressive: the upper effort ranges (≈ 133 working days)
 | DD-03 | WAL-G vs pgBackRest | AK8 | Orchestrator (ADR) |
-| DD-04 | Node 26 adoption (ADR-0003 review) | AK8 | Orchestrator (ADR) |
+| DD-04 | Node 24 matrix job removal (ADR-0003 review) | AK8 | Orchestrator (ADR) |
 | DD-05 | Enabling any optional host adapter | When needed | Owner (ADR) |
diff --git a/.nvmrc b/.nvmrc
--- a/.nvmrc
+++ b/.nvmrc
@@ -1 +1 @@
-24.23.0
+26.14.0
```

Decision requested from the owner:

1. Node line? a. Keep Node 24, pin 24.23.0, Node 26 as a tested matrix job **(recommended)** · b. Move the baseline to Node 26 now (option b diff) · c. Keep the Node 24 baseline but defer the main patch (two matrices stay)

## 7. Verification (after applying)

```sh
# 1. The diffs in this file apply (main patch; option b only if chosen, after the main patch)
tooling/validators/apply-crs.sh 001 002 003 004 005 006 007 008 009 010 011 012 013 014 015 016 017   # temp copy; plain git apply in canonical order
# 2. No second matrix and no stray pin paths remain
grep -n 'tooling/registry.yaml\|mcp-snapshots/' AK-CORE*.md AK-Core-*.md      # expect no output
grep -c '^| Node.js |' AK-CORE.md AK-CORE-TRD.md                               # expect AK-CORE.md:0, AK-CORE-TRD.md:1
# 3. References and format
node tooling/validators/check-references.mjs                                   # expect "brokenLinks":0
npx --yes markdownlint-cli2@0.24.2 "**/*.md"                                    # expect no new issues vs. before the patch
# 4. Node pin matches the matrix
cat .nvmrc                                                                     # 24.23.0 (option a) or 26.14.0 (option b)
```

Pre-check run on 2026-12-07 in a scratch copy of `HEAD` with CR-017, CR-018, CR-019, CR-024 and CR-025 applied together: `git apply` succeeded for all, `check-references.mjs` reported `"brokenLinks":0` and no unresolved ID in the specification files, and markdownlint reported no new issue (two fewer: the moved URLs are now bracketed). The option b patch applied cleanly on top of CR-017 alone; it conflicts only with CR-018's `NFR-14` hunk as described above.
