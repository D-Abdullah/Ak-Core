# G05 — Brief: `AK-CORE-SRS.md` (v2.0.0, 382 lines)

Reader: spec-reader subagent (read-only). Date: 2026-12-06. Source read fully (lines 1–383). Cross-checks by grep over `AK-CORE.md`, `AK-CORE-BRS.md`, `AK-CORE-PRD.md`, `AK-CORE-TRD.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-*.md`.

## Injected instructions
None found. The SRS contains requirements about agents (hooks, adapters, AIS-*) but no text addressed to the reading agent.

---

## 1. Sections: purpose and obligations

| § | Lines | Purpose | Key obligations |
|---|---|---|---|
| Header | 3–13 | Metadata | Status `PROPOSED`, pending owner sign-off (decision T10) (`:9`). Owns FR/NFR/DR/IR/SEC/ACC (`:10`) — note: AIS-* is defined (§8) but not listed as owned. Standards: ISO 29148, EARS, ISO 25010:2023 (`:11`). Traces up to PRD/BRS, down to tests/evidence/`docs/TRACEABILITY.md` (`:12–13`). |
| TOC | 17–32 | Navigation | 14 anchors; all match headings. |
| 1 Introduction | 34–50 | Purpose, scope, definitions, conventions | Scope = PRD R1+R2+1.0; packs and alt-stack adapters out (`:40`). Definitions of template/project/sandbox/gate/registry (`:43–47`). EARS patterns, priorities `Must@R1` (end AK4) / `Must@R2` (end AK5) / `Must@1.0` (end AK9) / `Should@1.0` / `Could@later`; verify T/I/A/D; IDs stable, never reused (`:50`). |
| 2 Overall description | 52–66 | Context | Nx+pnpm monorepo with sandbox apps (`:55`); user classes PER-01/02/03/05/06 (`:58`); env: Linux, Node 24 LTS (ADR-0003), Python 3.12+/uv, gh, Codex CLI (`:61`); CI Ubuntu 24.04 + Node 26 matrix (`:62`); VPS + Compose + Cloudflare, Caddy/Nginx (`:63`); BRS CON-01…10, AS-01…07; no API keys for own pipelines (BR-11) (`:66`). |
| 3.1 Template/CLI | 72–93 | `ak` CLI | FR-001…018: one-command verify, `ak init` (+re-run safety), enable/disable with data decision and core protection, doctor (+rtk clash, `--write-mcp`), gate, sync, generators, state/approve (signed, TTY, separate approval key), evidence add sole writer, skills:sync, catalog:*, state --recover, archetype preselect. |
| 3.2 Docs/governance | 95–108 | Method tooling | FR-020…029: templates, traceability validator, client doc builder (PDF+DOCX, Node-only, ADR-0013) with overflow/emoji/forbidden-word/facts checks, backlog generator, cycle forecasting, DORA, fitness functions, two-track state machine, approval/CR/conflict records. |
| 3.3 Backend kernel | 110–160 | Module requirements | FR-040…043 general (manifest, disable hides everything, permission + authz tests per role, PG+Valkey integration). FR-050…084 per module K01–K30; FR-085 class check 13 core / 17 gated. |
| 3.4 Data/contracts | 162–173 | Contracts | FR-100…107: Zod in `libs/contracts`, NestJS 12 Standard Schema validation, OpenAPI 3.1 via `@nestjs/swagger` 12 `standardSchemaConverter` (ADR-0005), Spectral + oasdiff, Postman/Newman, migration safety, RFC 9457, Idempotency-Key. |
| 3.5 Design pipeline | 175–185 | Design track tooling | FR-120…126: DTCG token pipeline, PAGE-MAP builder, catalog validator, safe archive ingest, Design QA scorecard, corrective prompts, approved snapshot. |
| 3.6 Frontend kernel | 187–197 | UI | FR-140…146: Angular CDK + `@angular/aria` library, Expo kit, shells, motion layer w/ reduced motion, admin pages, visual regression, sandboxed design intake. |
| 3.7 AI control plane | 199–215 | Agent setup + registries | FR-160…172: AGENTS/CLAUDE/.claude files, 4 hooks (guard-bash, guard-paths, format-and-check, stop-progress, session-start = 5), Codex adapters (read-only review w/ `--output-schema`, task in worktree `--sandbox workspace-write`, no `--full-auto`), optional hosts disabled, skill evals, staged context toolkit, 266-skill baseline validator, tool pin check, P44 adoption workflow. |
| 3.8 Quality/supply chain | 217–225 | CI security | FR-180…184: Semgrep/gitleaks/audit/Trivy, SBOM+cosign+provenance, SHA-pinned actions + Renovate, Stryker nightly, coverage floors. |
| 3.9 Delivery infra | 227–236 | Ops | FR-200…205: Compose envs, pipelines with owner-gated prod, auto-rollback, PG WAL backup/restore, observability, Nginx adapter. |
| 3.10 Markets/knowledge | 238–245 | Markets, lessons | FR-220…223: 5 market profiles, `ak compliance`, lessons extraction, pack harvest scan. |
| 4 Data | 249–261 | Data artifacts | DR-01…09 → schemas under `schemas/` and Appendix A; records immutable. |
| 5 Interfaces | 263–273 | External systems | IR-01…07: Claude Code, Codex CLI, optional hosts, GitHub, MCP, kernel providers, Claude Design. |
| 6 NFR | 275–297 | Quality | NFR-01…19 with metric/threshold/method. |
| 7 Security | 299–310 | Security | SEC-01…08 (ASVS 5.0 L2, SOPS+age, no prod creds to agents, external-tool restriction, OWASP LLM/Agentic, MCP hygiene, approval matrix, untrusted content). |
| 8 AI safety | 312–320 | Agent safety | AIS-01…05. |
| 9 Privacy | 322–324 | Prose | No client personal data; generated data only; Part 19.3 baseline. |
| 10 A11y/l10n | 326–328 | Prose | WCAG 2.2 AA, RTL/LTR, ar+en, ICU. |
| 11 Ops/compat | 330–332 | Prose | SemVer, changelog, signed releases, sync, compat matrix, quarterly re-verification. |
| 12 Acceptance | 334–357 | Given/When/Then | ACC-01…20. |
| 13 Traceability | 359–376 | Summary counts | FR 118 = 64 R1 / 20 R2 / 25 1.0 / 9 Should (`:373`); "no intentional gaps" (`:376`). |
| 14 Sign-off | 378–382 | Owner sign-off | Pending. |

## 2. IDs

### 2.1 Defined in SRS (verified by script; 0 duplicates)

| Prefix | Count | Ranges (lines) | Gaps |
|---|---|---|---|
| FR | 118 | 001–018 (`:76–93`), 020–029 (`:99–108`), 040–043 (`:116–119`), 050–085 (`:125–160`), 100–107 (`:166–173`), 120–126 (`:179–185`), 140–146 (`:191–197`), 160–172 (`:203–215`), 180–184 (`:221–225`), 200–205 (`:231–236`), 220–223 (`:242–245`) | Block numbering by design (019, 030–039, 044–049, 086–099, 108–119, 127–139, 147–159, 173–179, 185–199, 206–219). No intra-block holes except 044–049 (general vs module split). Not documented as a convention. |
| NFR | 19 | 01–19 (`:279–297`) | none |
| DR | 9 | 01–09 (`:253–261`) | none |
| IR | 7 | 01–07 (`:267–273`) | none |
| SEC | 8 | 01–08 (`:303–310`) | none |
| AIS | 5 | 01–05 (`:316–320`) | none (AIS not in "Owns" header `:10`) |
| ACC | 20 | 01–20 (`:338–357`) | none |

Section 13 counts (`:363–374`) re-computed per block and per priority: all match (FR 118; R1 64, R2 20, 1.0 25, Should 9).

### 2.2 Referenced, defined elsewhere (all resolved)

| ID(s) | Defined at |
|---|---|
| BG-01 | BRS:78 |
| BR-01, 02, 08, 11, 13, 15 | BRS:151, 152, 158, 161, 163, 165 |
| CON-01…CON-10 | BRS:181–190 |
| AS-01…AS-07 (AS-06 cited `:185`) | BRS:196–202 |
| PER-01, 02, 03, 05, 06 | PRD:67–72 (PER-04 client stakeholder exists, not listed `:58`) |
| CAP-01…CAP-15 | PRD:155–169 |
| FEAT-01…FEAT-50 (all 50 traced by some FR) | PRD:155–169 (inline in CAP table), details PRD:175–186 for some |
| JRN-01, 04, 06, 07 | PRD:88, 112, 120, 124 |
| ADR-0003, 0005, 0013 | TRD:84, 86, 94 |
| D6, D7, D9, D11 | AK-CORE.md:3058, 3059, 3061, 3063 |
| T10 | AK-CORE.md:3073 |
| K01–K30 | AK-CORE.md:902–931 (catalog), 939–1098 (detail) |
| P07, P44 | Master-Prompt:182/380, 219/1116 |

Unresolved: none. Quality note: SEC-08 is used as a "Trace" (upward) value in FR-146 (`:197`), but SEC is an SRS-level ID, not an upward source.

## 3. Internal references

| Line | Text (paraphrased) | Kind | Resolves |
|---|---|---|---|
| 12 | PRD / BRS | doc | yes |
| 13 | `AK-CORE.md` 25.4 (test names carry IDs) | section | yes (25.4 "Documentation drift", AK-CORE.md:2513; its example `FR-031` is not a real SRS ID) |
| 13, 376 | `docs/TRACEABILITY.md` | path (generated, future) | planned |
| 19–32 | TOC anchors §1–§14 | section | yes |
| 45 | Part 26 gate record | section | yes (AK-CORE.md:2561) |
| 46 | Part 4.3, 8.2, 10 | section | yes (451, 898, 1177) |
| 47 | `catalogs/`; CATALOG Part 13 | path/section | yes (CATALOG:963) |
| 58 | PRD §3 | section | yes (PRD:61) |
| 61, 292 | ADR-0003 | id | yes |
| 62, 82 | `docs/COMPATIBILITY.md` | path | planned |
| 77 | `ak.modules.yaml`, `ai/PROJECT-CONTEXT.md`, `docs/00-ak-core/AK-CORE.md` | path | planned |
| 84, 253 | `schemas/gate-record.schema.json` | path | listed in Appendix A |
| 87 | `governance/approvers.allowed_signers` | path | planned |
| 88 | `skills/`, `.claude/skills/`, `.agents/skills/` | path | planned |
| 89 | `catalogs/**`; CATALOG Part 13 | path/section | yes |
| 91 | `ai/recovery/<timestamp>.md` | path | planned |
| 99 | Part 5, Appendix D | section | yes (487, 3078) |
| 101 | ADR-0013 | id | yes |
| 102, 168 | ADR-0005 | id | yes |
| 108, 261 | Appendix A; `ai/APPROVALS.md`, `ai/OPEN-QUESTIONS.md` | section/path | yes / planned |
| 116 | `module.manifest.yaml`, Part 8.1 | path/section | yes (878) |
| 160 | Part 8.2 (13 core, 17 gated) | section | yes; matches D3 |
| 166 | `libs/contracts` | path | planned |
| 180–181 | `PAGE-MAP.html`, `PAGE-CATALOG.yaml` | path | Appendix A puts catalog at `docs/09-design/PAGE-CATALOG.yaml` |
| 182, 185 | `design/inbox/`, `design/approved/<date>/` | path | planned |
| 203 | Part 24 | section | yes (2209) |
| 207 | `ai/CURRENT-STATE.md`, `ai/PROGRESS.json` | path | defined AK-CORE.md:408 |
| 209 | `ai/runs/` | path | AK-CORE.md:2155 |
| 213 | `catalogs/skills/baseline-266.txt` | path | planned |
| 215 | P44 | id | yes |
| 232 | Part 21.4 | section | yes (2049) |
| 242 | Part 20.1; `market-profile.schema.json` | section/path | yes (1983) |
| 243–244 | `docs/11-security/COMPLIANCE-<market>.md`, `ai/LESSONS.md` | path | planned |
| 254–260 | `schemas/{progress,ak-modules,page-catalog,tool-registry,skill-registry,agent-registry,handoff}.schema.json` | path | all named in AK-CORE.md |
| 258 | Part 12.2 | section | yes (1319) |
| 268 | `tooling/agents/README.md` | path | planned |
| 271 | CATALOG Part 8 | section | yes (CATALOG:739) |
| 273 | `design/claude-design/{Web,APP,Admin}` | path | AK-CORE.md:1460 |
| 287 | `readme.md`, P07 | doc/id | yes |
| 309 / 318 / 324 | 19.8 / 19.7 / 19.3 | section | yes (1944, 1940, 1920) |
| 332 | 29.1, Part 22, `CHANGELOG.md` | section/path | yes (2686, 2090) / planned |
| 350 | `.claude/skills/ak-review/SKILL.md` | path | skill `ak-review` exists (CATALOG:207) |
| 351 | `postgresql-schema-design` | id | exists (CATALOG:79) |

## 4. Testability

### 4.1 FR/NFR without a measurable acceptance criterion
- FR-020 (`:99`) inspection of a list only; no completeness check defined.
- FR-024 (`:103`) Must@R1 verified only by D; no pass criterion (count, fields, Given/When/Then format check).
- FR-056 (`:131`) "ABAC policies evaluated server-side", "roles editable" — no observable criterion.
- FR-062 (`:137`) Turnstile "after configured triggers" — triggers undefined.
- FR-063, FR-065, FR-070, FR-074, FR-075, FR-078, FR-084 (`:138–159`) feature lists; FR-070 "realtime" has no latency bound.
- FR-107 (`:173`) "24–72 h" replay window — a range, not a requirement (configurable? default?).
- FR-140 (`:191`) "all states" undefined (AK-CORE.md:1879 says 100% of states rendered in stories — not carried over).
- FR-142, FR-144 (`:193`, `:195`) "every kernel module's admin features" — no enumerated list.
- FR-163 (`:206`) no time budget for per-edit lint+typecheck.
- FR-182 (`:223`) Renovate "on a schedule" — unspecified.
- FR-200, FR-204 (`:231`, `:235`) no thresholds (resource limits, required metrics names).
- FR-222 (`:244`) D only.
- NFR-14 (`:292`) Node 26 "reported (non-blocking)" — not pass/fail.
- NFR-15 (`:293`) "< 3,000 tokens" — tokenizer/method unspecified.
- NFR-16 (`:294`) "no hard dependency" — no metric/method (unlike other NFR rows).
- "Critical modules" (FR-184 `:225`, NFR-11 `:289`) undefined in SRS.

### 4.2 ACC mapping
All 20 ACC map to existing FR (ACC-18 also NFR-19). No orphan ACC. Mismatches:
- ACC-03 (`:340`) requires user notification; FR-051 (`:126`) requires only revocation + security event.
- ACC-06 (`:343`) claims FR-121/122 but only exercises FR-122.
- ACC-09 (`:346`) "stops before pulling"; FR-181 (`:222`) says "before running".
- ACC-08 (`:345`) "valid against the schema" — schema not named (AK-CORE.md:2144 `review-findings.schema.json`), and no DR row for it.
- ACC-10 (`:347`) asserts NFR-05's 60-min bound but does not list NFR-05.
- NFRs with no ACC/explicit test: NFR-01…04, 06, 09, 13 rely on their inline method only (acceptable, but NFR-09 and NFR-13 are high-value).

### 4.3 Priority vs PRD release plan (R1 ~wk 9, R2 ~wk 14, 1.0 ~wk 24; PRD:151, 230–232)
- FR-181 (`:222`) `Must@1.0` traces FEAT-37, which PRD ships in R1 (PRD:164, 230; R1 exit "CI green with signing"). Conflict.
- FR-017 (`:92`) `Should@1.0` but FEAT-11 is R1 "with archetype presets" (PRD:158). Mild conflict.
- FR-040, FR-043 (`:116`, `:119`) `Must@R1` trace FEAT-17/18; FEAT-18 is R2. Works only if read as "core modules at R1"; wording should say so.
- FR-027 (`:106`) `Must@R1` includes bundle-size and Lighthouse budgets, but frontend (CAP-08) is 1.0. Unverifiable at R1.
- FR-055 (`:130`) `Must@R1` includes RLS enforcement "where tenancy.mode = multi (pack)", but packs are out of scope (`:40`).
- FR-169 (`:212`) `Must@1.0` though stage 1 lands at AK3 (pre-R1): fine but the R1 portion is unprioritized.
- FR-183 (`:224`) Must@R2 = FEAT-35 R2: OK. All other FR priorities agree with PRD.

## 5. Findings

| # | Sev | Location | Problem | Proposed fix |
|---|---|---|---|---|
| F1 | major | SRS:210 (FR-167), SRS:269 (IR-03); also AK-CORE.md:3058 (D6) | Optional hosts listed as "Cursor, OpenCode, Kilo". Stale: Cursor was renamed Grok Build (CLI `grok`) on 2026-11-30, before this SRS's date (3 Dec 2026, `:7`). AGENTS.md already uses "Grok Build (formerly Cursor)". Tooling/doctor checks (FR-007) would look for the wrong binary. | CR: replace with "Grok Build (CLI `grok`, formerly Cursor)" in FR-167, IR-03, D6; keep the disabled-until-ADR rule; add `grok` to host registry. Record a CONFLICT against AK-CORE.md D6. |
| F2 | major | SRS:222 (FR-181) vs PRD:164, 230 | Supply-chain signing/provenance is `Must@1.0` in SRS but R1 in PRD (R1 exit requires "CI green with signing"). | Split: SBOM+signing+provenance generation `Must@R1`; deploy-time verification `Must@1.0` (deploy pipelines are 1.0). |
| F3 | major | SRS:179, 273 (FR-120, IR-07) vs AK-CORE.md:3074 (T11), AK-CORE.md:1452 | Design pipeline depends on "Claude Design exports"; AK-CORE T11 records that standalone Claude Design closes 14 Dec 2026 (8 days from today) and moves to artifacts + ZIP export. SRS has no fallback/interface change. | Update IR-07 to the post-closure export path (artifact ZIP + manifest), verify before AK6, add a fallback input route. |
| F4 | major | SRS:61, 62, 292 (NFR-14); AK-CORE.md T1 | Node 24 "LTS" baseline with Node 26 non-blocking matrix. As of Dec 2026 Node 26 is Active LTS and Node 24 is in Maintenance LTS (verify at T1.3). Baseline may already be one LTS behind at R1. | Re-verify per AK-CORE 29.1; record ADR-0003 review outcome; decide whether Node 26 becomes blocking. |
| F5 | minor | SRS:209 (FR-166), :268 (IR-02) | Codex flag facts (`--output-schema`, `--sandbox workspace-write`, `--full-auto` deprecated) are version-dependent and unpinned in SRS. No Codex MCP server requirement exists in SRS (good: `codex mcp-server` was removed in 0.154.0); IR-05 delegates MCP to CATALOG Part 8, which also has no Codex MCP entry. | Add "flags verified against pinned Codex version in `docs/COMPATIBILITY.md`" to FR-166; keep explicit statement that Codex is invoked only via `codex exec`. |
| F6 | minor | SRS:167–168 (FR-101/102); AK-CORE.md T3 | NestJS 12 Standard Schema and `@nestjs/swagger` 12 `standardSchemaConverter` stated as fact; T3 says "to be proven in AK1 POC". | Mark FR-101/102 dependency on POC outcome (ADR-0005) or add fallback (`zod-openapi`). |
| F7 | minor | SRS:126 vs :340 | ACC-03 adds user notification not required by FR-051. | Add "and notify the user" to FR-051, or drop from ACC-03. |
| F8 | minor | SRS:222 vs :346 | FR-181 "before running" vs ACC-09 "before pulling". | Align on "before the container starts" (verification typically needs the manifest). |
| F9 | minor | SRS:224 (FR-183), :225, :289 vs AK-CORE.md:1440, 1873 | Critical modules: SRS names K01, K05, K14, K27; AK-CORE defines them as money, auth, permissions, inventory (inventory is a pack; K14 not listed). "Critical modules" undefined in SRS for FR-184/NFR-11. | Define the critical-module list once (SRS §1.3) and make AK-CORE match. |
| F10 | minor | SRS:106 (FR-027), :130 (FR-055), :92 (FR-017), :116/119 (FR-040/043) | Priority tags inconsistent with release content (see 4.3). | Split or re-tag; scope FR-040/043 to "core modules at R1, gated at R2". |
| F11 | minor | SRS:207 (FR-164) vs CLAUDE.md (repo) | stop-progress hook requires `ai/CURRENT-STATE.md`, while current bootstrap rules resume from `ai/PROGRESS.json` + `ai/HANDOFF.md`. Name drift between bootstrap and target state files. | Confirm canonical state-file set in AK-CORE Part 25.1; record CONFLICT if HANDOFF.md is to persist. |
| F12 | minor | SRS:205 (FR-162) | guard-paths blocks writes to `AGENTS.md`, `CLAUDE.md`, `governance/**` with no owner-approved bypass; plan T3.2 must replace AGENTS.md. | Specify the sanctioned path (owner-run, or approved CR id) for editing guardrail files. |
| F13 | minor | SRS:10 | "Owns" omits AIS-* although §8 defines AIS-01…05; traceability validator (FR-021) may not recognize the prefix. | Add `AIS-*` to Owns. |
| F14 | minor | SRS:197 | SEC-08 used in the upward "Trace" column. | Move to a "Related" note; trace FR-146 to FEAT-24 + BR. |
| F15 | minor | SRS:279–297 | NFR-15, 18, 19 label "Context efficiency", "Reproducibility", "Recoverability" as ISO 25010 characteristics; only Recoverability exists (as a Reliability sub-characteristic). | Map to 25010:2023 terms (e.g., Performance efficiency/Resource utilization, Maintainability, Reliability/Recoverability). |
| F16 | minor | SRS:225 vs :289; :208 vs :293; :224 vs :289 | Duplicate obligations: coverage (FR-184/NFR-11), mutation 70% (FR-183/NFR-11), session-start ≤ 40 lines (FR-165/NFR-15). Not contradictory today; drift risk. | Keep one owner per threshold; reference from the other. |
| F17 | minor | SRS:50, :376 | FR numbering uses blocks with gaps; convention is not stated, yet §13 says "no intentional gaps". | State the block-numbering convention in §1.4. |
| F18 | minor | SRS:173 (FR-107) and list in 4.1 | Untestable/ambiguous FRs (range "24–72 h", "configured triggers", "all states", "every admin feature"). | Add defaults and enumerations, or reference AK-CORE sections that enumerate them. |
| F19 | minor | SRS:58 | PER-04 (client stakeholder) silently omitted; FR-022/023 client documents serve PER-04. | Add PER-04 to user classes or note why excluded. |

Blockers: 0. Major: 4. Minor: 15.
