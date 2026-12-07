# G06 — Brief: `AK-CORE-TRD.md` (v2.0.0, 329 lines)

Reader: spec-reader subagent, read-only, 2026-12-06. Source read in full. All line refs are `AK-CORE-TRD.md:<line>` unless another file is named.

Header: v2.0.0, dated 3 Dec 2026, status `PROPOSED` pending decision T10 (:5–9). Owns AK-Core architecture, ADR index, technology versions and compatibility matrix, runtime views, `TR-*` risks (:10). arc42 + C4 Mermaid (:12). Project-wide engineering rules are normative in `AK-CORE.md` Parts 11–24 and only referenced here (:14).

## 1. Sections: purpose and obligations

| § | Line | Purpose | Obligations / key content |
|---|---|---|---|
| 1 Technical summary, quality goals | 43–54 | What the template is and its ranked quality goals | Nx + pnpm monorepo template: sandbox apps, kernel libs, tooling, skills/registries, control plane (:45). Projects = copy + `ak init`; updates via `ak sync` (git upstream merge) (:45). Six ranked characteristics, each with a fitness function: modularity (Nx boundaries, dependency-cruiser) :49; security (route-permission lint) :50; delivery reliability (auto rollback ≤ 5 min) :51; agent operability (≤ 40-line session start, NFR-15) :52; governed tooling (FR-170/171) :53; performance (p95 reads ≤ 200 ms at 200 RPS, k6 `kernel-baseline`) :54 |
| 2 Constraints | 56–58 | Fixed constraints | Linux, VS Code + Claude Code, Golden Path (CON-03), template copy, no API keys, GitHub + Actions, VPS + Compose + Cloudflare, Caddy default + Nginx adapter, English, nine canonical files (:58) |
| 3 Context (C4 L1) | 60–74 | System context | Owner → Claude Code orchestrator; Codex via `codex exec` as "reviewer + implementer" (:66); optional hosts Cursor/OpenCode/Kilo disabled until verified (:67); MCP pinned read-only (:68); Claude Design export → repo (:69–70); GHCR signed images; VPS deploy after approval with Caddy or Nginx (:71–73) |
| 4 Solution strategy, ADR index | 76–101 | ADR list | ADRs are created in AK2 (gate `AK-ARCH`); "decided" = owner decision, "to prove" = AK1 POC (:78). ADR-0001…0020 (:82–101) |
| 5 Building blocks (C4 L2) | 103–133 | Containers and module map | Sandbox apps (NestJS 12 API, NestJS+BullMQ worker, Angular SSR web, Angular CSR admin, Expo SDK 58 mobile) :108–110; tooling packages :115; control plane :118–120; PostgreSQL 18, Valkey, S3 storage :125. Module map: `libs/kernel/backend/<module>` K01–K30 with layer folders + `module.manifest.yaml` (`class: core|gated`) :130; web, mobile, shared, generated `libs/api-client` (never edited) :131–133 |
| 6 Repository layout | 135–137 | Pointer + `ak init` effects | Normative layout in `AK-CORE.md` 3.1/3.2. `ak init` removes product docs, keeps `AK-CORE.md` as `docs/00-ak-core/AK-CORE.md`, keeps skills/catalogs/projections, renames `sandbox-*` apps, clears sandbox domain code (:137) |
| 7.1 `ak init` | 141–149 | Runtime flow | Prompts → schema validation → `ak.modules.yaml` → `nx-ak:prune`/`rename` → reset `ai/` → pin version → `ak skills:sync` → `ak doctor --write-mcp` → `pnpm install` → gate `BOOTSTRAP-LOCAL` → print P07 |
| 7.2 Gate run | 151–157 | Two-track gate flow | Load `governance/gates/X.yaml`; verify preconditions incl. `FRONTEND_PLAN` needs `BACKEND_REVIEWED` + `DESIGN_APPROVED` (:154); write `ai/evidence/X/<date>/`; schema-validated gate record; update `PROGRESS.json` |
| 7.3 Codex review | 159–164 | Review adapter flow | `run-codex-review.sh` → P21 + diff on stdin → `codex exec --output-schema review-findings.schema.json -o ai/runs/<ts>.json`; blockers → fix + re-run |
| 7.4 Skills sync | 166–171 | Host projection | Read `skills/**` + `catalogs/skills/host-compatibility.yaml`; render per host; `skills/.sync-manifest.json` sha256; `--check` fails on drift |
| 7.5 Design ingest/QA | 173–180 | Design intake | Unextracted ZIPs in `design/inbox/{Web,APP,Admin}`; safe extraction (path/symlink/size, checksums); network-isolated Playwright QA matrix; axe/overflow/tokens/targets/script inventory → scorecard; owner approval → read-only `design/approved/<date>/` |
| 7.6 Recovery | 182–187 | Safe recovery | `ak state --recover`: git/worktrees, parse-check JSON/YAML, migration + queue status, evidence vs PROGRESS; writes only `ai/recovery/<ts>.md` |
| 7.7 Release | 189–194 | Release flow | Promote by digest → cosign + provenance verify → owner Environment approval → backup → migrations → deploy → smoke → auto redeploy previous digest on failure |
| 8 Data architecture | 196–209 | File-based data | No runtime data; schema-backed files (`AK-CORE.md` Appendix A): `ak.modules.yaml`, `ai/PROGRESS.json`, records, `PAGE-CATALOG.yaml`, review findings, `catalogs/**` with writers (:200–207). Kernel data rules Part 12; ERDs per module README aggregated to `docs/ERD.md` (:209) |
| 9 Kernel/pack architecture | 211–216 | Module wiring + build order | Module contract Part 8.1; 13 core/17 gated (:213); pack contract Part 10.1 (:214); `nx-ak:module` owns all wiring via generated registry files, hand wiring forbidden (NFR-13) (:215); dependency build order K13/K14/K07/K18 → … → K27–K30 citing "independent review R-04" and plan §6 (:216) |
| 10 API architecture | 218–220 | API rules pointer | Part 13 (REST `/api/v1`, Problem Details, cursor pagination, idempotency, ETags, RateLimit); Swagger UI `/api/docs`; `docs/08-api/openapi.yaml` + Postman as release artifacts |
| 11 Frontend/mobile | 222–228 | Client architecture | Angular 22 standalone/Signals/OnPush/zoneless/Signal Forms; SSR/SSG web, CSR admin (:224); CDK + `@angular/aria` token-styled, Storybook (:225); motion lib details (:226); Part 16.5 contract (:227); Expo SDK 58 (RN 0.88, React 19.3), Expo Router, Reanimated, EAS (:228) |
| 12 Integrations | 230–232 | Provider adapters | Every provider behind adapter + fake + contract test; email, SMS, WhatsApp, push, S3 storage, payments (Stripe test + regional sandbox, OQ-05), AI (Anthropic, OpenAI), Turnstile, Sentry |
| 13 Security architecture | 234–239 | Threat models, controls | STRIDE models list incl. agents/MCP (19.9) and design intake (:236); Part 19 + Part 24 controls (:237); SOPS + age, GitHub Environments, `.env*` denied (:238); registries are a security boundary (FR-171) (:239) |
| 14 Performance | 241–243 | Baseline | k6 `kernel-baseline` scenario contents; NFR-03; `docs/CAPACITY.md`; NFR-04 frontend budgets |
| 15 Reliability | 245–250 | Backup/recovery | Part 11.5 health/shutdown; WAL-G or pgBackRest (ADR in AK8), RPO ≤ 5 min, RTO ≤ 60 min, drill (:248); degradation per module; Part 25.5–25.8 |
| 16 Observability | 252–254 | Telemetry | Pino JSON → store; OTel SDK (`@nestjs/observe` evaluated AK4) → Collector; Sentry; dashboards as code `infra/observability/` |
| 17 Testing strategy | 256–271 | Test layers + gates | Vitest unit; Vitest+Testcontainers+Supertest integration; contract; Storybook; Playwright/Maestro E2E; StrykerJS on K01/K05/K14/K27 (:265); k6 + Lighthouse CI; Semgrep/gitleaks/audit/Trivy/ZAP; golden-file tooling tests; registry checks; hook tests/evals; killed-session recovery demo |
| 18 Infra & delivery | 273–279 | CI/CD and infra | `infra/docker/compose.local.yml` (:275); workflows pr/main/nightly/release (:276); Syft, cosign keyless, attest-build-provenance, verify at deploy (:277); Renovate grouping + weekly + patch-dev automerge (:278); Caddy default, Nginx adapter (:279) |
| 19 AI / agent architecture | 281–288 | Agent setup | Claude Code sole orchestrator, Codex via ChatGPT plan, optional hosts disabled, no API keys (:283); `AGENTS.md` canonical, `CLAUDE.md` imports (:284); skills projection (:285); roles in CATALOG Part 11 (:286); context toolkit stages AK3/AK7, install commands recorded in `tooling/context/README.md` (:287); K29 provider-agnostic AI gateway (:288) |
| 20 Compatibility matrix | 290–308 | Version policy | Research 3 Dec 2026; row status follows `AK-CORE.md` 29.1; patches pinned at AK1 in `docs/COMPATIBILITY.md` (:292); 13 rows (:296–308) |
| 21 Risks | 310–321 | `TR-*` register | TR-01…TR-08 with mitigations |
| 22 Traceability/approval | 323–329 | Sign-off | Generated `docs/TRACEABILITY.md`; ADRs created in AK2 (:325); owner approval Pending (:329) |

## 2. IDs

### 2.1 Defined in the TRD

| Prefix | IDs | Lines | Count | Duplicates / gaps |
|---|---|---|---|---|
| ADR- | ADR-0001 … ADR-0020 | 82–101 (one per line, sequential) | 20 | None. No other file defines an ADR row (only ranges cited: plan :61/:161/:171, `AK-CORE.md`:2591) |
| TR- | TR-01 … TR-08 | 314–321 | 8 | None. Plan cites TR-01/02/07 (plan :142, :145, :303, :418) — resolve |
| Quality-goal ranks | 1–6 | 49–54 | 6 | Unnamed IDs; not traceable by ID |

States: ADR-0003/0004/0005 "to prove (AK1)"; other 17 "decided".

### 2.2 Referenced, defined elsewhere

| ID | TRD line | Defined at | Status |
|---|---|---|---|
| T10 (decision) | 9 | `AK-CORE.md`:3073 (decision table) | resolved; namespace clashes with plan task `T10.1` (plan :271) |
| NFR-15 | 52 | `AK-CORE-SRS.md`:293 | resolved |
| FR-170 / FR-171 | 53, 239 | SRS :213 / :214 | resolved |
| CON-03 | 58 | `AK-CORE-BRS.md`:183 | resolved |
| P07 | 148 | Master-Prompt :380 | resolved |
| P21 | 161 | Master-Prompt :711 | resolved |
| P32 | 205 | Master-Prompt :920 | resolved |
| P44 | 207 | Master-Prompt :1116 | resolved |
| NFR-13 | 215 | SRS :291 | resolved |
| R-04 ("independent review R-04") | 216 | not found in any repo file | **UNRESOLVED** |
| OQ-05 | 232 | PRD :262 (also plan DD-02 :432) | resolved |
| NFR-03 / NFR-04 | 243 | SRS :281 / :282 | resolved |
| T1.3 | 292–307 | plan :151 | resolved |
| AS-06 | 320 | BRS :201 | resolved |
| K01–K30, K07, K13, K14, K18, K29 etc. | 89, 130, 216, 265, 288 | `AK-CORE.md` 8.2 (:898) | resolved (range) |
| Gate/state names `AK-ARCH`, `BOOTSTRAP-LOCAL`, `FRONTEND_PLAN`, `BACKEND_REVIEWED`, `DESIGN_APPROVED` | 78, 148, 154 | `AK-CORE.md` (AK-ARCH :2591; BOOTSTRAP-LOCAL 1 hit) | resolved |
| Stages AK1/AK2/AK4/AK5/AK8, R1/R2 | various | plan §6 | resolved |
| BR-, CAP-, FEAT-, D<n> | — | — | not referenced in TRD |

Unresolved: **R-04** only.

## 3. Internal references

| Line | Text (abridged) | Kind |
|---|---|---|
| 11 | BRS, PRD, SRS, AK-CORE.md, CATALOG | doc |
| 14 | `AK-CORE.md` Parts 11–24 | section |
| 86 | `libs/contracts` | path |
| 92 | `tooling/ak-cli` | path |
| 93 | `tooling/nx-ak` | path |
| 100 | `skills/`, `.claude/skills`, `.agents/skills`, `catalogs/`, `AGENTS.md`, `CLAUDE.md` | path |
| 120 | `.claude/settings.json`, hooks | path |
| 130 | `libs/kernel/backend/<module>`, `module.manifest.yaml` | path |
| 131 | `libs/kernel/web/{ui, shell-public, shell-admin, auth, i18n, motion, flags, realtime, admin-<module>}` | path |
| 132 | `libs/kernel/mobile/{ui-native, auth, api, push, i18n}` | path |
| 133 | `libs/contracts/<module>`, `libs/shared/{design-tokens, result, ids, testing}`, `libs/api-client` | path |
| 137 | `AK-CORE.md` Part 3.1, 3.2; `docs/00-ak-core/AK-CORE.md` | section, path |
| 143–148 | `ak.modules.yaml`, `ai/` state | path |
| 153 | `governance/gates/X.yaml` | path |
| 155–157 | `ai/evidence/X/<date>/`, `PROGRESS.json` | path |
| 161–162 | `run-codex-review.sh`, `review-findings.schema.json`, `ai/runs/<ts>.json` | path |
| 168–170 | `skills/**`, `catalogs/skills/host-compatibility.yaml`, `skills/.sync-manifest.json` | path |
| 175 | `design/inbox/{Web,APP,Admin}` | path |
| 179 | `design/approved/<date>/` | path |
| 186 | `ai/recovery/<ts>.md` | path |
| 191 | `release.yml` | path |
| 198 | `AK-CORE.md` Appendix A | section |
| 201–207 | `ak.modules.yaml`, `ai/PROGRESS.json`, `PAGE-CATALOG.yaml`, `catalogs/**`, schema files | path |
| 209 | `AK-CORE.md` Part 12; `docs/ERD.md` | section, path |
| 213–214 | Parts 8.1, 4.3, 8.2, 10.1 | section |
| 215 | `apps/*/src/generated/modules.ts` | path |
| 216 | plan §6 | section |
| 220 | Part 13; `docs/08-api/openapi.yaml`; `/api/docs` | section, path |
| 226 | `libs/kernel/web/motion` | path |
| 227 | Part 16.5 | section |
| 236–237 | 19.9, Part 19, Part 24, 19.8 | section |
| 238 | `.env*` | path |
| 243 | `docs/CAPACITY.md` | path |
| 247, 250 | Part 11.5; 25.5–25.8; runtime view 7.6 | section |
| 254 | `infra/observability/` | path |
| 262, 270 | `libs/api-client`; `catalogs/**`, `.mcp.json`, `.claude/*`, `skills/` | path |
| 275–276 | `infra/docker/compose.local.yml`; `pr.yml`, `main.yml`, `nightly.yml`, `release.yml` | path |
| 284–287 | `.claude/rules/`, `catalogs/skills/`, `AK-CORE-CATALOG.md` Part 11, `tooling/context/README.md` | path, section |
| 292 | `AK-CORE.md` 29.1; `docs/COMPATIBILITY.md` | section, path |
| 325 | `docs/TRACEABILITY.md` | path |

All cited `AK-CORE.md` sections exist (3.1 :315, 3.2 :363, 4.3 :451, 8.1 :878, 8.2 :898, 10.1 :1210, 11.5 :1291, Part 12 :1304, Part 13 :1402, 16.5 :1815, Part 19 :1896, 19.8 :1944, 19.9 :1963, Part 24 :2209, 25.5–25.8 :2517–2555, 29.1 :2686, Appendix A :2747); CATALOG Part 11 :862. Paths that appear **only** in the TRD (no other spec file): `docs/CAPACITY.md`, `docs/ERD.md`, `apps/*/src/generated/modules.ts`, `libs/kernel/web/shell-public` (web sub-lib names). Paths absent from `AK-CORE.md` but present in plan/SRS: `governance/gates/*.yaml` (3.1 mentions `governance/ gates/*.yaml` in a comment), `host-compatibility.yaml`, `.sync-manifest.json`, `kernel-baseline`, `docs/TRACEABILITY.md`. `AK-CORE.md` 3.1 matches TRD layout otherwise (`tooling/ak-cli`, `nx-ak`, `context`, etc.).

## 4. Versions / technologies

| Technology | TRD lines | TRD value | Label (TRD §20) | Baseline | Local fact | Verdict |
|---|---|---|---|---|---|---|
| Node.js | 84, 296, 321 | 24 LTS, EOL 2028-04-30; 26 in matrix | PARTIALLY_VERIFIED (3 Dec 2026), confirm T1.3 | Node 24 LTS | v24.16.0 installed | match; satisfies Angular ^24.15 and Expo ≥ 24.3 (per `AK-CORE.md`:2693/:2700) |
| TypeScript | 300 | 6.0.x; TS 7 optional for type-check | PARTIALLY_VERIFIED | TS 6.0 | kits 6.0.3 | match |
| Nx | 45, 93, 298 | ≥ 23.2 (Angular 22.1); `@nx/*` identical | PARTIALLY_VERIFIED | ≥ 23.2 | — | match; floor derived from Angular 22.1, kits use 22.3.2 (support unconfirmed) |
| pnpm | 45, 297 | pinned via `packageManager` | "At AK1" (no status) | pnpm | — | match; no version |
| NestJS | 85–86, 108, 301 | 12.x, ESM; `@nestjs/swagger` 12.x `standardSchemaConverter` | PARTIALLY_VERIFIED | NestJS 12 ESM | — | match |
| Angular | 90, 224, 299 | 22.x, CDK + `@angular/aria` | VERIFIED (v22 June 2026), requirements confirm T1.3 | Angular 22 | kits 22.3.2 | match |
| Expo SDK | 110, 228, 307 | 58 | PARTIALLY_VERIFIED | SDK 58 | kits 58.1.1 | match |
| React Native | 228, 307 | 0.88 | PARTIALLY_VERIFIED | — | kits 0.88.1 | match |
| React | 228, 307 | 19.3 | PARTIALLY_VERIFIED | — | kits 19.3.0 | match |
| TypeORM | 88, 303 | 1.x, migrations only | PARTIALLY_VERIFIED | 1.x | — | match |
| PostgreSQL | 125, 261, 304 | 18 default; 19 after POC | PARTIALLY_VERIFIED | 18 | — | match |
| Valkey | 99, 125, 305 | 8.x/9.x (BSD-3) | PARTIALLY_VERIFIED | Valkey | — | match; major not fixed |
| Redis | 99 | 8, only by ADR | none | — | — | consistent with 29.1 |
| BullMQ | 99, 108, 306 | 5.x (Redis protocol ≥ 6.2) | "At AK1" | BullMQ | — | match; not in 29.1 |
| Zod | 86, 302 | 4.x (Standard Schema) | "At AK1" | Zod | — | match; not in 29.1 |
| `zod-openapi`, `nestjs-zod` | 86, 314 | unversioned | none | — | — | gap |
| Caddy / Nginx (CloudPanel) | 58, 73, 101, 279 | default / adapter, no version | none | Caddy + Nginx adapter | — | match; no matrix row |
| Playwright, Storybook, Vitest, StrykerJS, k6 | 98, 308 | pinned at AK1 | "At AK1" | Playwright | — | match; unversioned |
| Testcontainers, Supertest, Maestro, axe, Lighthouse CI, Semgrep, gitleaks, Trivy, ZAP, Syft, cosign, Renovate, SOPS/age, Pino, OTel, Sentry, WAL-G/pgBackRest, GSAP, Lenis, Three.js, Lottie/Rive, OpenFeature, commander, @clack/prompts, docx | 87–98, 238, 248, 254, 260–268, 277–278 | named only | none | — | — | no version rows |
| Claude Code / Codex CLI | 63–66, 283 | named only | none in TRD | — | — | 29.1 has rows (2.1.x / "Current"); TRD lacks them |

No TRD row carries a per-row verification date; the single date is the §20 header (3 Dec 2026, :292). No version conflicts with the fixed baseline or local facts.

## 5. Findings

| # | Sev | Location | Problem | Proposed fix |
|---|---|---|---|---|
| F1 | major | :67, :95, :283; also `AK-CORE.md`:2116/:3058, SRS FR-167 | Stale host name: diagram lists "Cursor · OpenCode · Kilo"; per repo `AGENTS.md` Cursor was renamed Grok Build (CLI `grok`) on 2026-11-30, yet the TRD dated 3 Dec 2026 still says Cursor. ADR-0014 is generic but the context diagram is not | CR: rename to "Grok Build (formerly Cursor; CLI `grok`)" across TRD/SRS/AK-CORE.md; record rename source with link in 29.2 (currently only the SpaceX-acquisition agreement is cited) |
| F2 | major | :10 vs :292; `AK-CORE.md`:2690–2704 | Split ownership of versions: TRD header claims to own the matrix, but §20 defers row status to 29.1. Row sets differ: TRD has Zod 4.x and BullMQ 5.x (absent in 29.1); 29.1 has Claude Code 2.1.x, Codex CLI and a separate `@nestjs/swagger` row (absent/merged in TRD); 29.1 uses decision tags T1–T5, TRD does not | Make one file canonical (recommend `docs/COMPATIBILITY.md` at T1.3, with 29.1 as the snapshot) and have the TRD reference it; reconcile rows now |
| F3 | major | :216 | "independent review R-04" resolves to nothing in any repo file (only BR-04/PER-04 exist) | Replace with the real review record ID or file path (for example under `ai/reviews/`), or drop the reference |
| F4 | major | :54 vs SRS :281 | Rank-6 fitness function covers only reads ≤ 200 ms; NFR-03 also requires writes ≤ 400 ms. The goal is weaker than the requirement it measures | Add the write target, or cite NFR-03 directly |
| F5 | major | :52, :82–101 | Untestable fitness: "resume without re-reading the repo" (:52) has no measure. ADR index has no fitness functions or acceptance checks per ADR; ADR-0003/0004/0005 "to prove" lack pass criteria in the TRD (plan T1.3 has them); ADR-0015 says "measured" without a threshold | Give each ADR a fitness function/acceptance check column; replace the :52 phrase with a measurable one (for example tokens or files read before first action) |
| F6 | major (time-sensitive) | :320; BRS AS-06 | TR-07 trigger date 14 Dec 2026 is 8 days after today (2026-12-06); mitigation assumes local archival is already done | Confirm all approved Claude Design exports are archived with manifest + checksums before 14 Dec |
| F7 | minor | :9, :78, :82–101 | Doc is `PROPOSED`, yet 17 ADRs are marked "decided"; ADRs are created only in AK2 (:325). Readers may treat them as accepted | Label as "owner-decided, ADR pending (AK2)" |
| F8 | minor | :9; `AK-CORE.md`:3073; plan :271 | ID clash: decision "T10" vs plan task namespace `T<week>.<n>` (T10.1); 29.1 also uses T1–T5 as decision tags | Prefix decisions (for example `DEC-T10`) or cite as "decision T10 (`AK-CORE.md` Appendix …)" |
| F9 | minor | :298; kits | Nx floor ≥ 23.2 is justified by Angular 22.1; the design-system kits pin Angular 22.3.2, whose Nx requirement is not stated | Verify Nx-version support for Angular 22.3.x at T1.3 and record in `docs/COMPATIBILITY.md` |
| F10 | minor | :304 | PostgreSQL 19 is already released (19 Nov 2026 per 29.1) but "19 after POC" has no owning task | Add a POC task or deferred-decision entry (plan §9) |
| F11 | minor | :305 | Valkey "8.x/9.x" leaves the major open | Pick one major at AK1 |
| F12 | minor | :175–176 | Runtime view 7.5 lists `ak design:ingest` twice (extract step, then metadata step) | Merge into one step with sub-actions |
| F13 | minor | :276 vs `AK-CORE.md`:356 | TRD lists four workflows; `AK-CORE.md` 3.1 also lists `ak-core-release` | Add it to §18 or remove from 3.1 |
| F14 | minor | :209, :215, :243, :131 | Paths defined only in the TRD (`docs/ERD.md`, `docs/CAPACITY.md`, `apps/*/src/generated/modules.ts`, web sub-lib names) are not in the normative layout (`AK-CORE.md` 3.1/3.2) | Add to 3.2 or mark as illustrative |
| F15 | minor | :296–308 | No per-row verification date or source link; Caddy, Nginx, Redis, Storybook, Testcontainers, Maestro, `zod-openapi`, `nestjs-zod`, Claude Code, Codex have no matrix rows | Add rows with "pinned at AK1" and date/link columns |
| F16 | minor | :66 vs repo `AGENTS.md` roles | Diagram calls Codex "reviewer + implementer"; `AGENTS.md` role table says Codex is read-only reviewer (though its own text also routes implementation to "Codex tasks") | Clarify in `AGENTS.md`/TRD: review is read-only, implementation tasks are separate sandboxed runs |
| F17 | minor | :51 | Rank-3 "≤ 5 min" auto-rollback has no SRS NFR backing (NFR-05 is restore ≤ 60 min) | Add an NFR or trace to an existing one |

No contradictions found between TRD versions and the fixed baseline or local facts (node v24.16.0; Angular 22.3.2; TS 6.0.3; Expo 58.1.1; RN 0.88.1; React 19.3.0 all fall within TRD ranges).

## Injected instructions

None found. The TRD contains no text addressed to AI agents beyond normal specification statements.
