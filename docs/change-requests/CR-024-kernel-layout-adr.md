# CR-024 — Kernel library layout (ADR-0021 draft)

| Field | Value |
|---|---|
| ID | CR-024 |
| Title | Resolve the contradicting kernel library layout: platform-first `libs/kernel/<platform>/<slug>` (ADR-0021) |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (AK-PREP PREP-05 drafting subagent) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text + architecture decision (ADR) |
| Sources | GAP-003 (blocker); brief G01 F-01 |
| Impacted IDs | ADR-0021 (new), Part 3.1, Part 8.1, 8.3.1, FR-005, FR-040, NFR-13, T2.1, T3.1, T5.1, `AK-ARCH` |

## 1. Context and reason

`AK-CORE.md` states two incompatible layouts:

- Module-first: "`libs/kernel/<module>/{backend,web,admin,mobile,shared}`" — `AK-CORE.md:880` (8.1). GAP-003 and the brief cite `:882`; the sentence is on line 880 in `HEAD`.
- Platform-first: `libs/kernel/backend/<K01..K30>/`, `libs/kernel/web/`, `libs/kernel/mobile/` — `AK-CORE.md:330–332` (3.1, normative tree confirmed at CP-1, PD-007); `libs/kernel/backend/platform` — `:1106`; path-scoped rules `libs/kernel/backend/**`, `libs/kernel/web/**`, `libs/kernel/mobile/**` — `:2221–2225`; schema glob `libs/kernel/**/module.manifest.yaml` — `:2760`; example `libs/kernel/backend/payments` — `:2919`.
- Everywhere else is platform-first: `AK-CORE-TRD.md:130–133` (module map), plan T5.1 (`libs/kernel/backend/platform`, `AK-Core-Master-Implementation-Plan.md:228`), T19.2 (`libs/kernel/web/motion`, `:337`), T20.1 (`libs/kernel/web/admin-*`, `:339`), T20.2 (`libs/kernel/mobile/*`, `:340`), CATALOG task-write example `libs/kernel/backend/jobs/**` (`AK-CORE-CATALOG.md:931`).
- Folder naming also differs: `<K01..K30>` (3.1) vs module slug `jobs`, `payments`, `platform` (`:1106`, `:2919`, CATALOG `:931`); 0.4 defines module IDs as `K<NN>-<slug>` (`K14-jobs`).

The layout must be fixed before AK3 (T3.1 workspace skeleton, generators in `tooling/nx-ak`), because generators, Nx tags, path-scoped agent rules and `ak disable` depend on it.

## 2. Options

| Option | Layout | Consequences |
|---|---|---|
| **A. Platform-first (recommended)** | `libs/kernel/backend/<slug>`, `libs/kernel/web/admin-<slug>` and shared web libs, `libs/kernel/mobile/…`, `libs/contracts/<slug>` | Matches 3.1, TRD, plan, rules and CATALOG (one sentence changes). Framework per top folder (NestJS / Angular / Expo) keeps Nx lint boundaries and agent path rules simple. A module's parts are spread over up to four trees, so `ak disable` and CODEOWNERS need a tag (`kernel:<slug>`) to find them. |
| B. Module-first | `libs/kernel/<slug>/{backend,web,admin,mobile,shared}` | One folder per module: deletion and ownership are trivial. About 14 locations in five files change (3.1 tree, 8.3.1, rules globs, TRD module map, plan T5.1/T19.2/T20.1/T20.2, CATALOG example); shared web/mobile libs (`ui`, shells, `motion`) still need a non-module home; mixed frameworks inside one folder complicate Nx tags and path-scoped rules. |

### Weighted decision matrix (scores 1–5, judgment of the drafter: ASSUMPTION until owner review)

| Criterion | Weight | A | B |
|---|---|---|---|
| Consistency with the existing spec, plan, rules (change size) | 25 | 5 | 2 |
| Module enable/disable and pruning simplicity (FR-005, NFR-13) | 20 | 3 | 5 |
| Framework boundaries: Nx tags, lint, path-scoped agent rules | 20 | 5 | 4 |
| Module cohesion and ownership (review, CODEOWNERS) | 15 | 3 | 5 |
| Generator complexity (`tooling/nx-ak`) | 10 | 4 | 4 |
| Migration cost now (nothing is built; all PLANNED) | 10 | 5 | 5 |
| **Weighted total (max 500)** | 100 | **420** | **395** |

A wins mainly on consistency and framework boundaries; B's advantages (pruning, cohesion) are recovered in A by the mandatory `kernel:<slug>` Nx tag.

## 3. Decision (proposed) and consequences

ADR-0021: platform-first layout; folder name = module slug without the `K<NN>-` prefix; every kernel library carries Nx tags `kernel:<slug>` and `platform:<backend|web|mobile|shared>`; `ak disable` and CODEOWNERS locate module parts by the `kernel:<slug>` tag.

- Positive: no change to 3.1, TRD, plan, rules or CATALOG paths; path-scoped rules stay per platform.
- Negative: module parts live in several trees; the tag becomes load-bearing and must be enforced.
- Follow-up: module slugs as a column of 8.2 (CR-025 deferred item D1); `nx-ak:module` generator writes the tags (T3.1/T4.x).

**Fitness function (CI, `tooling/validators/`, PLANNED for T4.3):** fails when (1) a `module.manifest.yaml` exists outside `libs/kernel/backend/<slug>/`; (2) a directory directly under `libs/kernel/` is not `backend`, `web` or `mobile`; (3) a project under `libs/kernel/` or `libs/contracts/` lacks the `kernel:<slug>` or `platform:<…>` tag; (4) `ak disable <id> --dry-run` for each gated module lists a project set different from the projects tagged `kernel:<slug>` (seeded test per gated module, extends NFR-13).

**Revisit trigger:** an alternative stack adapter is approved (BR-14, 1.1.1); or two consecutive `ak disable` tests miss module parts; or more than half of the modules end up with parts in three or more trees (measured at `AK-KERNEL-FULL`).

## 4. Changes (diff for option A)

| # | File and lines | What changes |
|---|---|---|
| 1 | `AK-CORE.md:330` | 3.1 tree: `<K01..K30>` → `<slug>` |
| 2 | `AK-CORE.md:880` | 8.1 layout sentence rewritten (platform-first, slug, tags, `ak disable`) |
| 3 | `AK-CORE.md:2591`, plan `:61`, `:161`, `:171`, `readme.md:26`, `AK-CORE-TRD.md:325` | ADR range `0001…0020` → `0001…0021` |
| 4 | `AK-CORE-TRD.md:101` | ADR index row ADR-0021 |
| 5 | `AK-CORE-TRD.md:130` | Module map uses `<slug>` and cites ADR-0021 |

```diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -328,3 +328,3 @@ ak-core/
 ├── libs/
-│   ├── kernel/backend/<K01..K30>/ # NestJS modules (Part 8)
+│   ├── kernel/backend/<slug>/     # NestJS module per kernel module K01–K30, plus platform (Part 8.1)
 │   ├── kernel/web/                # CDK/Aria-based UI library, shells, motion, auth, admin pages
@@ -879,3 +879,3 @@ Reviews (human, Claude subagent or Codex) follow the checklist in Appendix D.6:
 
-Each kernel module is an Nx library set: `libs/kernel/<module>/{backend,web,admin,mobile,shared}` (only the parts that exist). A module ships with:
+Each kernel module is a set of Nx libraries laid out platform-first (ADR-0021): `libs/kernel/backend/<slug>` (NestJS module with `module.manifest.yaml`), `libs/kernel/web/admin-<slug>` (admin pages), module-specific web or mobile parts under `libs/kernel/web/` and `libs/kernel/mobile/`, and `libs/contracts/<slug>` (shared Zod contracts); only the parts that exist. `<slug>` is the module slug of Part 0.4 without the `K<NN>-` prefix (`jobs` for `K14-jobs`). Every kernel library carries the Nx tags `kernel:<slug>` and `platform:<backend|web|mobile|shared>`; `ak disable` finds a module's parts by its `kernel:<slug>` tag. A module ships with:
 
@@ -2590,3 +2590,3 @@ Any feature outside the approved PRD/SRS needs a change request (P20/P40): reaso
 | `AK-BASELINE` | AK1 | Owner | Requirements traceability report; compatibility POC results |
-| `AK-ARCH` | AK2 | Owner | ADR-0001…0020 accepted; C4 views; threat model |
+| `AK-ARCH` | AK2 | Owner | ADR-0001…0021 accepted; C4 views; threat model |
 | `AK-BOOTSTRAP` | AK3 | Owner | Workspace green locally and in CI; hooks tested; `ak doctor`; catalogs validated; skills sync |
diff --git a/AK-CORE-TRD.md b/AK-CORE-TRD.md
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -101,2 +101,3 @@ ADRs are created in AK2 (stage gate `AK-ARCH`); entries marked *decided* record
 | ADR-0020 | Reverse proxy | Caddy default; Nginx/CloudPanel adapter generated from the same definition | decided |
+| ADR-0021 | Kernel library layout | Platform-first: `libs/kernel/{backend,web,mobile}/…` with module slug folders; Nx tags `kernel:<slug>` + `platform:<…>`; layout fitness function in CI | proposed (CR-024; the ADR is written and decided at T2.1, gate `AK-ARCH`) |
 
@@ -129,3 +130,3 @@ Module map:
 
-- Backend kernel: `libs/kernel/backend/<module>` for K01–K30, each with `domain/ application/ infrastructure/ interface/` (or thin layering for simple CRUD, documented) and `module.manifest.yaml` (`class: core | gated`).
+- Backend kernel: `libs/kernel/backend/<slug>` for K01–K30 (ADR-0021), each with `domain/ application/ infrastructure/ interface/` (or thin layering for simple CRUD, documented) and `module.manifest.yaml` (`class: core | gated`).
 - Web/admin kernel: `libs/kernel/web/{ui, shell-public, shell-admin, auth, i18n, motion, flags, realtime, admin-<module>}`.
@@ -324,3 +325,3 @@ Research of 3 December 2026; row status as in `AK-CORE.md` 29.1 (`VERIFIED` only
 
-FR/NFR → modules/tooling → tests mapped in `docs/TRACEABILITY.md` (generated). ADR-0001…0020 are created in AK2.
+FR/NFR → modules/tooling → tests mapped in `docs/TRACEABILITY.md` (generated). ADR-0001…0021 are created in AK2.
 
diff --git a/readme.md b/readme.md
--- a/readme.md
+++ b/readme.md
@@ -25,3 +25,3 @@
 | 5 | `AK-CORE-SRS.md` | What exactly must work | FR, NFR, DR, IR, SEC, AIS, ACC with priorities and verification |
-| 6 | `AK-CORE-TRD.md` | How it is built | ADR-0001…0020, runtime views, compatibility matrix, technical risks |
+| 6 | `AK-CORE-TRD.md` | How it is built | ADR-0001…0021, runtime views, compatibility matrix, technical risks |
 | 7 | `AK-CORE-CATALOG.md` | Which skills, tools and agents exist | 36 workflow skills, 266 specialist skills (domains A–T), plugins, MCP servers, CLIs, design tools, agents, hosts, evaluation policy |
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -60,3 +60,3 @@ Default reviewer column below: **Codex** unless stated. "Exec" values: `CC` = Cl
 | M1 | Requirements baseline + compatibility proven | 1 | `AK-BASELINE` | POC results; ADR-0003/0004/0005 evidence |
-| M2 | Architecture decided | 2 | `AK-ARCH` | ADR-0001…0020, C4, threat model, schemas |
+| M2 | Architecture decided | 2 | `AK-ARCH` | ADR-0001…0021, C4, threat model, schemas |
 | M3 | Bootstrap | 4 | `AK-BOOTSTRAP` | Workspace, CLI core, validators, catalogs, skills sync, hooks, CI, supply chain |
@@ -160,3 +160,3 @@ Estimated owner time: about 4 hours.
 | Entry | `AK-BASELINE` passed |
-| Deliverables | ADR-0001…0020; C4 L1–L2 and key L3; threat models (agents/MCP, supply chain, kernel); 16 JSON Schemas with valid/invalid fixtures; gate definitions `governance/gates/*.yaml` (project + AK-Core gates) |
+| Deliverables | ADR-0001…0021; C4 L1–L2 and key L3; threat models (agents/MCP, supply chain, kernel); 16 JSON Schemas with valid/invalid fixtures; gate definitions `governance/gates/*.yaml` (project + AK-Core gates) |
 | Owner / executor / reviewer | Owner / CC/architect / Codex |
@@ -170,3 +170,3 @@ Estimated owner time: about 4 hours.
 |---|---|---|---|---|
-| T2.1 | ADR-0001…0020 from TRD §4 with weighted matrices where > 2 options | CC/architect | `docs/adr/` | Codex review no blockers |
+| T2.1 | ADR-0001…0021 from TRD §4 with weighted matrices where > 2 options | CC/architect | `docs/adr/` | Codex review no blockers |
 | T2.2 | C4 diagrams (Mermaid) and arc42 skeleton for AK-Core | CC/architect | `docs/architecture/` | Diagrams render |
```

## 5. Impact

- Requirements: none reworded; FR-005/NFR-13 gain a concrete mechanism (tag lookup). Plan: T2.1 writes ADR-0021 to `docs/adr/`; T3.1 creates tags; T4.3 adds the layout check.
- Prompts: none cite the 8.1 path.
- Effort: 15 min to apply; fitness function about 0.5 day at T4.3 (PLANNED).
- Ordering: CR-017 edits the same TRD file (different lines); CR-021 (tooling layout) touches 3.1 tooling lines, not `libs/`.

## 6. Risk and rollback

- Risk: tag discipline drifts; mitigated by the fitness function. Rollback: `git revert`; nothing is built yet.

## 7. Verification (after applying)

```sh
tooling/validators/apply-crs.sh   # all CRs in canonical order, plain git apply, temp copy (before applying)
grep -n 'libs/kernel/<module>/\|<K01..K30>' AK-CORE*.md          # expect no output
grep -rn 'ADR-0001…0020' *.md                                     # expect no output
node tooling/validators/check-references.mjs --strict-ids | grep ADR-0021   # expect no output (defined)
```

Pre-check on 2026-12-07 in a scratch copy of `HEAD`: diff applied alone and together with CR-017/018/019/025; `"brokenLinks":0`.
