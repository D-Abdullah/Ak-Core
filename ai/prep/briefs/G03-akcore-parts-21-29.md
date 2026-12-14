# G03 — AK-CORE.md Parts 21–29 and Appendices A–G (lines 2009–3296)

Reader: spec-reader subagent (read-only). Date: 2026-12-06. Source: `AK-CORE.md` (3296 lines), read in full for 2009–3296; spot checks at 255–300 (Part 2.2) and in `AK-Core-Master-Implementation-Plan.md` / `AK-Core-Master-Prompt.md` for referenced task IDs and P21.
All line numbers are `AK-CORE.md:<line>` unless another file is named. Text is paraphrased.

---

## 1. Per Part / section: purpose and normative obligations

### Part 21 — Environments, Docker, CI/CD, Staging, Production (2009)
- 21.1 Environments (2011) — four environments. Obligations: local/preview/staging/production with stated data/trigger/access (2015–2018); build once, promote same images staging → production, config differs only by env vars/secrets (2020).
- 21.2 Default topology (2022) — VPS + Compose + Cloudflare. Obligations: firewall only Cloudflare IPs + SSH by key or Tunnel (2026); graduate to Kubernetes pack when Part 4.2 triggers fire (2039); every TRD documents single-server risk and mitigations (2041).
- 21.3 Docker (2043) — multi-stage, pinned digests, non-root, healthchecks (2045); one Compose file per env sharing a base, resource limits (2046); GHCR images tagged by SHA + semver (2047).
- 21.4 CI/CD (2049) — PR pipeline, main pipeline (SBOM, cosign keyless, provenance, verify on deploy), release pipeline with owner-required GitHub Environment and auto-rollback (2051–2067); Codex review runs locally, CI job only with API key (2058); trunk-based, protected `main`, Conventional Commits (2069).
- 21.5 Staging G1 (2071) — idempotent provisioning in `infra/` (2073); smoke, journeys, load, ZAP, restore drill, UAT (2074); `STAGING_VERIFIED` when all release-readiness items pass (2075).
- 21.6 Production G2–G4 (2077) — go/no-go record path (2079); owner approval in Claude Code recorded in `ai/APPROVALS.md` AND GitHub Environment approval (2080); launch-day runbook (2081); hypercare default 14 days + handover pack (2082).
- 21.7 Reverse-proxy adapters, D9 (2084) — Caddy default, Nginx adapter equivalent; chosen by `infra.proxy` in `ak.modules.yaml`; both pass same smoke/header tests (2086).

### Part 22 — Observability and Operations (2090)
Purpose: ops baseline. Obligations: structured Pino logs with IDs + PII redaction (2092); OTel traces, trace IDs in Problem Details (2093); Sentry everywhere (2094); RED + business metrics (2095); SLOs in TRD, error budgets drive release pace (2096); DORA metrics (2097); game days pre-go-live + quarterly (2098); symptom-based burn-rate alerts each linked to a runbook (2099); external uptime (2100); WAL backups to R2, RPO ≤ 5 min / RTO ≤ 1 h proven by drills (2101); FinOps monthly (2102); incident process with blameless review (2103).

### Part 23 — AI Orchestration (2107)
- 23.1 Roles (2109) — Claude Code sole orchestrator, D6 (2113); claude.ai for discovery/Claude Design (2114); Codex via `codex exec` as reviewer/second implementer, read-only default, `--output-schema`, worktree + `workspace-write` on assignment (2115); optional adapters Cursor/OpenCode/Kilo disabled until AK3 verification + ADR (2116); never send production data/secrets to any agent (2119).
- 23.2 Delegation (2121) — task-class matrix (2125–2133); author never approves own work; reviewer blocker stops merge; disputes resolved by evidence then owner (2135).
- 23.3 Adapters (2137) — see §4.1.
- 23.4 Automatic tool use (2183) — four layers: CLAUDE.md routing, skill descriptions (side-effect skills `disable-model-invocation: true`), subagent "use proactively", hooks (2185–2190); single entry `/ak` reading `ai/PROGRESS.json` (2192).
- 23.5 Claude Project setup (2194) — project name/knowledge and instruction block (2196–2205).

### Part 24 — Claude Code Setup (2209)
- 24.1 Files (2211) — see §4.2.
- 24.2 CLAUDE.md template (2235) — imports `@AGENTS.md`, state files, commands, how-to-work, tool routing, red lines (2237–2263).
- 24.3 settings.json baseline (2265) — allow/ask/deny lists (2270–2288); hooks SessionStart/PreToolUse/PostToolUse/Stop/PreCompact (2290–2307); verify key/tool/matcher names at bootstrap; `ak doctor` fails if a guarded write tool is uncovered (2311). Self-protection R-01..R-03 (2313–2319): `ak approve` owner-only, TTY, dedicated approval key not in agents, signed, CI verifies (2315); gate records/evidence written only by CLI (`ak gate`, `ak evidence add`), CI rejects non-CLI evidence (2316); protected paths via deny + `guard-paths` + CODEOWNERS + branch protection (2317); Codex only through the two adapters, dangerous flags rejected (2318); Serena edit tools excluded by default (2319).
- 24.4 Hooks behaviour (2321) — six hooks, table 2325–2330.
- 24.5 Skills (2332) — two layers never merged (2336); canonical `skills/` projected by `pnpm ak skills:sync` with checksum manifest, generated copies never hand-edited (2337); description leads with when/when-not, `SKILL.md` < 500 lines (2338); P0–P3 loading (2339); side-effect skills `disable-model-invocation` (2340); no `allowed-tools` unless catalog approves (2341); evals required, APPROVED only with passing evals + security review (2342); dependency DAG validated in CI (2343).
- 24.6 Subagents (2345) — 9 retained + 2 proposed, generated from `catalogs/agents/subagents.yaml`; builders `isolation: worktree`; reviewers no edit tools; descriptions < 3,000 tokens combined; orchestrator checks evidence before accepting (2347).
- 24.7 MCP admission (2349) — checklist: pinned, least-privilege token in env, read-only default, schema snapshot, local/staging DBs, removal plan (2351); archived Postgres MCP REJECTED, Filesystem MCP rejected, Claude Design MCP not used (2351); template ships `.claude/`, `.agents/`, `AGENTS.md`; `ak sync` updates (2353).
- 24.8 Permission profiles by phase (2355) — table 2359–2362.
- 24.9 Engineering machine (2365) — reference hardware; 15-item install order verified by `ak doctor` vs `docs/COMPATIBILITY.md` (2367–2385); user vs project config table (2389–2395).
- 24.10 MCP catalog (2397) — `.mcp.json` committed, secrets from env, verified version in `tooling/registry.yaml` (2399); sample (2401–2417); placeholders filled by `ak doctor --write-mcp`, literal `@latest` fails CI; remote MCP pinned by URL + SHA-256 of tool-list snapshot, drift fails (2419); Postgres MCP only after AK3 selection with read-only role + timeout (2419); Context7 user scope (2421); read-only DB roles, fine-grained GitHub token, tool search on, `claude mcp list` in `ak doctor` (2423).
- 24.11 Plugins (2425) — statuses and rules: inspect before install, pin, AK-Core skills win, removal command recorded, `.claude/skills/` guarded (2427).
- 24.12 Context engineering (2429) — nine principles (2435–2443); staged toolkit D7 (2447–2456); AK7 measurement: ≥ 20 % token/time gain with no loss, else REJECTED (2458).
- 24.13 Tool adoption registry (2460) — YAML shape (2462–2474); scorecard criteria (2476).

### Part 25 — State, Memory, Progress, Resume, Recovery (2480)
- 25.1 State files — see §4.3.
- 25.2 Resume protocol `/ak` (2499) — read only four files; verify tree; stop at pending gate; pick next unblocked task; write `HANDOFF.md` at stop (2501–2505).
- 25.3 Memory policy (2507) — durable knowledge in repo; lessons → AK-Core PR; tool auto-memory only for personal prefs, never overrides repo (2509–2511).
- 25.4 Drift (2513) — CI compares OpenAPI/controllers, migrations/entities, PAGE-CATALOG/routes, modules/config, TRACEABILITY/IDs in tests; drift fails PR (2515).
- 25.5 Safe recovery (2517) — inspection list, write `ai/recovery/<timestamp>.md`, destructive recovery needs understood state + owner approval for data (2519).
- 25.6 Failure modes (2521) — 25 rows (2525–2549).
- 25.7 Spec-vs-reality (2551) — stop, Conflict Report, options, owner decides, change control, re-run gates; never fabricate (2553).
- 25.8 Scope-creep guard (2555) — CR (P20/P40) required; recorded `not_started` + `scope:proposed`, never implemented (2557).

### Part 26 — Gates, DoD, Evidence (2561) — see §4.4.

### Part 27 — Prompt Library Operating Rules (2634)
Prompts generated to `prompts/<ID>-<NAME>.md` (2636); never restate rules in conflicting form, `tooling/validators/prompt-refs` flags affected prompts (2638); never instruct bypassing controls (2639); unfilled `<PLACEHOLDERS>` not run (2640); common footer on every build-phase prompt (2641, 2645–2655).

### Part 28 — Building AK-Core: Stages AK0–AK9 (2659) — see §4.5.

### Part 29 — Versions and References (2684) — see §4.6.

### Appendix A — Canonical Schemas (2747)
Each schema defined once in `schemas/<name>.schema.json`, JSON Schema 2020-12; examples illustrative (2749); shared enums item/gate/finding severity (2751–2753); 16-row schema table (2755–2772); examples A.1–A.9 (2774–2961).

### Appendix B — Checklists (2965): client proposal QA (2967), security baseline (2975), accessibility (2985), release readiness (2992), data-model freeze (3002).
### Appendix C — Decisions (3011): C.1 28 carried decisions (3013–3044); refinement note (3047); C.2 D1–D11, T1–T11 baseline approved 3 Dec 2026 (3049–3074).
### Appendix D — Templates (3078): ADR, RFC, user story, spike, postmortem, code-review checklist, release notes, risk row, decision note (3080–3163).
### Appendix E — Competency coverage map, 26 areas (3168–3199).
### Appendix F — Source preservation matrix (3203): F.1 blueprint parts 0–25 (3207–3236); F.2 30-item preservation checklist (3238–3271); Hostinger/CloudPanel MCP excluded (3273).
### Appendix G — Change impact matrix, 14 rows (3277–3294).

---

## 2. IDs

### 2.1 IDs DEFINED in this range
| ID(s) | Kind | Line(s) |
|---|---|---|
| `local`, `preview`, `staging`, `production` | environments | 2015–2018 |
| D9 (reverse proxy) | decision (also C.2) | 2084, 3061 |
| G1, G2–G4 | stage labels (project release) | 2071, 2077 |
| R-01, R-02, R-03 | independent-review finding refs (cited as source) | 2313 |
| Failure modes #1–#25 | table rows | 2525–2549 |
| DOCS-REVIEW, BOOTSTRAP, DATA-FREEZE, API-CONTRACT, BACKEND-VERIFIED, PAGE-MAP, DESIGN-QA, DESIGN-APPROVED, FRONTEND-REVIEWED, INTEGRATION, FULL-VERIFICATION, STAGING-VERIFIED, PRODUCTION-APPROVED, MARKET-COMPLIANCE, POST-RELEASE, BOOTSTRAP-LOCAL, SYNC | project gate IDs | 2567–2583 |
| AK-SPEC, AK-BASELINE, AK-ARCH, AK-BOOTSTRAP, AK-KERNEL-CORE, AK-KERNEL-FULL, AK-DESIGN, AK-FRONTEND, AK-READY, AK-1.0 | AK-Core gate IDs | 2589–2598 |
| AK0–AK9 | stage IDs | 2665–2674 |
| R1, R2, 1.0 | release milestones | 2676 |
| Gate status enum | enum | 2620, 2752 |
| Item status enum; finding severity enum | enums | 2751, 2753 |
| Schemas #1–#16 | schema registry | 2757–2772 |
| C.1 #1–#28 | carried decisions | 3017–3044 |
| D1–D11 | owner decision baseline | 3053–3063 |
| T1–T11 | technical decision baseline | 3064–3074 |
| ADR-NNNN, RFC-NNN, US-NNN, SPIKE-NNN, RISK-NNN | template ID patterns | 3083, 3099, 3111, 3123, 3157 |
| F.1 rows 0–25, F.2 rows 1–30 | preservation matrix | 3211–3236, 3242–3271 |
| Illustrative only: EV-2026-12-20-001, APR-014, CR-007, CONFLICT-003, EG-DP-01, BLK-004, M3, K27-payments, ADM-20-01..04, `rtk` tool id | example instances | 2856, 2876, 2890, 2915, 2936, 2794, 2792, 2836, 2849, 2464 |

### 2.2 IDs REFERENCED but defined elsewhere
| ID | Line(s) | Defined in (expected) |
|---|---|---|
| D1, D2, D3, D4, D6, D7, D8 (consequence text) | 2113, 2445, 2661, 3053–3060 | C.2 itself; D6 also AGENTS.md |
| Part 4.2 triggers | 2039 | AK-CORE 438 |
| Part 7.5 fitness functions | 2057 | AK-CORE 846 |
| Part 6.8 metrics | 2097 | AK-CORE 793 |
| Part 13.4 checklist | 2571 | AK-CORE 1438 |
| Part 18.4 | 2577 | AK-CORE 1890 |
| Part 19.7 | 2442 | AK-CORE 1940 |
| Part 2 / 2.2 / 2.4 | 2647, 2654, 3020, 3060 | AK-CORE 194 / 255 / 298 |
| Part 1.1.1 | 3054 | AK-CORE 150 |
| Part 4.3, 8.2, 8.4 | 2593–2597, 3055 | AK-CORE Parts 4, 8 (8.4 at 1108) |
| Part 9.1, 15.2 | 2759, 2758 | AK-CORE 1124, 1599 |
| Part 10.1 | 2678 | AK-CORE Part 10 |
| Part 20 | 2743, 3063 | AK-CORE 1979 |
| Parts 5, 14, 15 | 2200 | AK-CORE |
| Catalog 1.3, 1.4, Parts 3–5, 7, 8, 11, 11.2, 11.4 | 2334, 2339, 2347, 2351, 2427, 2761, 2763, 2769 | `AK-CORE-CATALOG.md` |
| P20, P40, P21 (via `prompts/21-...`) | 2557, 2160 | `AK-Core-Master-Prompt.md` (P21 at line 711) |
| MP-*, P00–P44 | 2636 | `AK-Core-Master-Prompt.md` |
| T1.2 | 2148, 2714 | Plan line 150 |
| T1.3 | 2686, 2688 | Plan line 151 |
| T4.8 | 2319, 2419 | Plan line 207 |
| T6.3 (example) | 2858 | Plan |
| ADR-0003 (Node line) | 2372 | TRD / AK2 |
| ADR-0001…0020 | 2591 | AK2 deliverables |
| BR-11 | 2456 | `AK-CORE-BRS.md` |
| OQ-02, TR-01 | 3066 | PRD/TRD |
| R-07 | 3060 | prior independent review |
| `mcp-postgres-ro` | 2419 | Catalog Part 8 |
| K11, K14, K15, K17, K27, K29, K01–K30 | 2942, 3026, 3188–3196, 3293 | AK-CORE Part 8 |
| FR-031, FR-061, FR-079, FR-088, ACC-04, ACC-15, ACC-21, ENT-order, MOD-*, WEB-05-02, JRN-, FEAT- (examples) | 2515, 2606, 2859, 2894–2901, 2916–2919, 3111 | SRS/PRD (illustrative) |
| States DATA_FROZEN, BACKEND_REVIEWED, DESIGN_APPROVED, FRONTEND_PLAN, STAGING_VERIFIED etc. | 2075, 2249, 2565–2583, 3020, 3060 | AK-CORE 2.2 (261–271) |
| `BACKEND-REVIEWED` (as gateId) | 2877 | **not defined anywhere in 26.1** (see F-03) |

---

## 3. Internal references table

| Line | Reference text (paraphrased / path) | Kind |
|---|---|---|
| 2039 | Part 4.2 triggers | section |
| 2046 | `compose.local.yml`, `compose.staging.yml`, `compose.prod.yml` | path |
| 2057 | Part 7.5 | section |
| 2073 | `infra/` | path |
| 2079 | `docs/14-releases/GO-NO-GO-<version>.md` | path |
| 2080 | `ai/APPROVALS.md` | path |
| 2086 | `infra/caddy/`, `infra/nginx/`, `ak.modules.yaml` | path |
| 2097 | Part 6.8 | section |
| 2113 | owner decision D6 | id |
| 2115 | `AGENTS.md`, `.agents/skills` | path |
| 2137–2145 | `tooling/agents/`, `run-codex-review.sh`, `run-codex-task.sh`, `run-cursor-task.sh`, `schemas/review-findings.schema.json`, `README.md` | path |
| 2148 | T1.2 (re-verify Codex flags) | id |
| 2155 | `ai/runs/codex-review-<ts>-<pid>.json` | path |
| 2160 | `prompts/21-INDEPENDENT-REVIEW.md` | path |
| 2165 | `tooling/agents/schemas/review-findings.schema.json` | path |
| 2175–2177 | `../wt-$TASK`, branch `agent/codex/$TASK`, `ai/runs/codex-$TASK.md` | path |
| 2181 | `ai/runs/`, `ai/CURRENT-STATE.md` | path |
| 2187 | `CLAUDE.md`, `run-codex-review.sh` | path |
| 2188 | Part 24.5 | section |
| 2192 | `ai/PROGRESS.json` | path |
| 2196 | `AK-CORE.md` | doc |
| 2200 | Parts 2, 5, 14, 15 | section |
| 2204 | `PAGE-MAP.html` | path |
| 2214–2232 | `AGENTS.md`, `CLAUDE.md`, `skills/`, `.claude/settings.json`, `.claude/settings.local.json`, `.claude/rules/{backend,database,api-contract,frontend-web,mobile,design,infra,docs}.md`, `.claude/skills/`, `.claude/agents/`, `.claude/hooks/`, `.claude/output-styles/ak-report.md` | path |
| 2221–2228 | rule globs `apps/*api/**`, `libs/kernel/backend/**`, `libs/contracts/**`, `**/migrations/**`, `docs/08-api/**`, `libs/shared/design-tokens/**`, `design/**`, `docs/09-design/**`, `infra/**`, `.github/**`, `docs/**` | path |
| 2240–2241 | `docs/00-ak-core/AK-CORE.md`, `ai/PROGRESS.json`, `ai/CURRENT-STATE.md`, `ai/TODO.md` | path |
| 2244 | `ai/evidence/` | path |
| 2245 | `ai/ASSUMPTIONS.md` | path |
| 2250, 2258 | `tooling/agents/run-codex-review.sh` | path |
| 2274 | `infra/docker/compose.local.yml` | path |
| 2281–2287 | deny paths `.env*`, `infra/secrets/**`, `.claude/settings*.json`, `.claude/hooks/**`, `ai/approvals/**`, `ai/evidence/**`, `governance/**`, `AGENTS.md`, `CLAUDE.md` | path |
| 2292–2305 | `.claude/hooks/{session-start,guard-bash,guard-paths,format-and-check,stop-progress,checkpoint}.sh` | path |
| 2313 | review R-01..R-03 | id |
| 2315 | `ai/approvals/pending/<GATE-ID>.json`, `governance/approvers.allowed_signers` | path |
| 2316 | `ai/evidence/` | path |
| 2319 | T4.8 | id |
| 2327 | `design/approved/**`, `libs/api-client/**`, `.agents/skills/**` | path |
| 2329–2330 | `ai/CURRENT-STATE.md`, `PROGRESS.json`, `ai/HANDOFF.md` | path |
| 2334 | `AK-CORE-CATALOG.md` Parts 3–5 | doc |
| 2339 | Catalog 1.3 | doc |
| 2347 | `AK-CORE-CATALOG.md` Part 11.2; `catalogs/agents/subagents.yaml` | doc / path |
| 2351 | `AK-CORE-CATALOG.md` Part 8 | doc |
| 2353 | Part 24.11 | section |
| 2367 | `docs/COMPATIBILITY.md` | path |
| 2372 | ADR-0003, `.nvmrc` | id / path |
| 2384 | Part 24.12 | section |
| 2391–2395 | `~/.claude/settings.json`, `~/.claude/CLAUDE.md`, `.mcp.json`, `.claude/settings.local.json`, `~/.codex/config.toml` | path |
| 2399 | `.mcp.json`, `tooling/registry.yaml` | path |
| 2419 | `catalogs/tooling/mcp-servers.yaml`, `catalogs/tooling/mcp-snapshots/<id>.json`, T4.8, Catalog `mcp-postgres-ro` | path / id |
| 2427 | `AK-CORE-CATALOG.md` Part 7; `.claude/skills/` | doc / path |
| 2442 | Part 19.7 | section |
| 2449–2451 | Part 24, 24.11, 24.10 | section |
| 2454 | `graphify-out/` | path |
| 2458 | `tooling/context/measure.sh`, `catalogs/tooling/*.yaml` | path |
| 2460 | `catalogs/tooling/*.yaml` | path |
| 2484–2497 | `ai/` state files (see §4.3) | path |
| 2489 | Appendix A | section |
| 2519 | `ai/PROGRESS.json`, `ai/recovery/<timestamp>.md` | path |
| 2525, 2538–2539 | 25.5, 25.7, 25.8 | section |
| 2549 | `ai/OPEN-QUESTIONS.md` | path |
| 2553 | `schemas/conflict-report.schema.json` | path |
| 2557 | P20/P40 | id |
| 2571, 2577 | Part 13.4, Part 18.4 | section |
| 2574 | `design/approved/` | path |
| 2593–2597 | 8.4 | section |
| 2612–2613 | `ai/evidence/BACKEND-VERIFIED/2026-12-20/report.md` (example) | path |
| 2636 | `AK-Core-Master-Prompt.md`; `prompts/<ID>-<NAME>.md` | doc / path |
| 2638 | `tooling/validators/prompt-refs` | path |
| 2647 | `docs/00-ak-core/AK-CORE.md`, Parts 2, 26 | path / section |
| 2649 | `AGENTS.md` / `CLAUDE.md` | path |
| 2651 | `ai/evidence/`, `ai/` | path |
| 2654 | AK-CORE.md 2.4 | section |
| 2676 | `AK-Core-Master-Implementation-Plan.md` | doc |
| 2678 | Part 10.1 | section |
| 2680 | `docs/00-ak-core/VERSION` | path |
| 2686–2688 | T1.3; `docs/COMPATIBILITY.md` | id / path |
| 2704 | Part 23.3 | section |
| 2712–2742 | external URLs (code.claude.com, support.claude.com, techrepublic, infoq, angular.love, agentskills.io, nodejs.org, angular.dev, valkey.io, docs.bullmq.io) | doc (external) |
| 2743 | Part 20 | section |
| 2749 | `schemas/<name>.schema.json` | path |
| 2757–2772 | `ai/PROGRESS.json`, `docs/09-design/PAGE-CATALOG.yaml`, `ak.modules.yaml`, `libs/kernel/**/module.manifest.yaml`, `catalogs/skills/*.yaml`, `catalogs/tooling/*.yaml`, `catalogs/agents/*.yaml`, `ai/evidence/<gate>/<date>/gate.json`, `ai/evidence/**/evidence.json`, `ai/approvals/*.json`, `ai/APPROVALS.md`, `docs/changes/CR-*.yaml`, `docs/07-data/changes/SCR-*.yaml`, `ai/conflicts/CONFLICT-*.yaml`, `ai/handoffs/*.yaml`, `markets/<code>.yaml`, `docs/14-releases/RELEASE-<version>.json`, `ai/runs/codex-review-*.json`; Part 15.2, 9.1, 24.13, 26.2, Catalog 1.4, 11, 11.4 | path / section / doc |
| 2801 | `tooling/agents/schemas/review-findings.schema.json` | path |
| 2844 | `./settings.schema.json` | path |
| 2918 | `ai/evidence/SPIKE-12/refund.log` (example) | path |
| 2958 | `docs/14-releases/GO-NO-GO-1.4.0.md#rollback` | path |
| 3020, 3060 | Part 2.2 | section |
| 3054–3063 | Part 1.1.1, 4.3, 8.2, 28, 23.1, 24.12, 21.7, 20 | section |
| 3057 | `AK-CORE-CATALOG.md`, `catalogs/` | doc / path |
| 3071 | `skills/`, `.claude/skills`, `.agents/skills`, `AGENTS.md`, `CLAUDE.md` | path |
| 3132 | `LESSONS.md` | path |
| 3174–3199 | Parts 7, 10–13, 16, 18, 19, 21–23, 5.3, 2.4, D.6, D.9 | section |
| 3205 | `AK-CORE-MASTER-BLUEPRINT-AR-FINAL-DEFINITIVE.md` | doc |
| 3211–3270 | Parts 0–29, Catalog Parts 1–11, 13, `templates/`, `AK-CORE-TRD.md`, `AK-Core-Master-Prompt.md`, Plan AK3/AK9 | section / doc / path |
| 3285–3294 | `openapi.yaml`, `tokens.json`, `markets/<code>`, `infra/`, `.mcp.json` | path |

---

## 4. Focus areas

### 4.1 Part 23.3 adapters (2137–2181)
- Directory (2140–2145): `run-codex-review.sh`, `run-codex-task.sh`, `run-cursor-task.sh` (optional, disabled), `schemas/review-findings.schema.json`, `README.md` (verified CLI versions/flags with date).
- Flag claims (2148), labelled PARTIALLY_VERIFIED, researched 3 Dec 2026, to be re-verified with URL at T1.2: exec read-only by default; `--sandbox workspace-write`; `--full-auto` deprecated, never used; `--output-schema`; `-o/--output-last-message`; `--json`; `-C`; stdin `-`; project config/MCP load only for trusted projects.
- Review script (2151–2166): base default `origin/main`; output `ai/runs/codex-review-<ts>-<pid>.json`; diff in `mktemp` with trap cleanup; random nonce delimiters; prompt prefix is `cat prompts/21-INDEPENDENT-REVIEW.md` (2160) piped with untrusted-data framing into `codex exec --sandbox read-only --output-schema tooling/agents/schemas/review-findings.schema.json -o "$OUT" -` (2165).
- `prompts/21-INDEPENDENT-REVIEW.md`: does not exist yet (no `prompts/` dir in repo today). Generated at plan T3.6 (`AK-Core-Master-Implementation-Plan.md:199`); P21 text lives at `AK-Core-Master-Prompt.md:711`; before T3.6 the owner runs `codex exec --sandbox read-only` manually with P21 text (`AK-Core-Master-Prompt.md:107`, plan T0.2 line 126). The path is relative — script must run from repo root.
- Task script (2172–2178): worktree `../wt-$TASK` on branch `agent/codex/$TASK` from `origin/main`; `codex exec -C "$WT" --sandbox workspace-write -o "ai/runs/codex-$TASK.md" -`.
- Adapter rules (2181): high-risk diffs get second reviewer (`security-reviewer`); timeouts; no network unless installs needed; result always branch + PR; every run logged in `ai/runs/` and summarized in `ai/CURRENT-STATE.md`.
- Enforcement link: 2283 denies direct `Bash(codex exec *)`; 2318 and 2326 `guard-bash` rejects direct codex calls and dangerous flags.

### 4.2 Part 24 files
- Layout 2213–2232 (see §3). Notable: `CLAUDE.md` < 200 lines importing `@AGENTS.md` (2215); `skills/` canonical → `.claude/skills` + `.agents/skills` generated, never edited (2216, 2229, 2337); eight path-scoped rule files (2221–2228); `.claude/output-styles/ak-report.md` (2232).
- Hooks scripts: six in `.claude/hooks/` (2292–2305; behaviour 2325–2330).
- Protected paths: `.claude/settings*.json`, `.claude/hooks/**`, `AGENTS.md`, `CLAUDE.md`, `governance/**`, `ai/approvals/**`, `ai/evidence/**` (2284–2287, 2317, 2327).
- MCP: `.mcp.json` (2399–2417), `catalogs/tooling/mcp-servers.yaml`, `catalogs/tooling/mcp-snapshots/<id>.json` (2419), `tooling/registry.yaml` (2399).
- Config levels (2391–2395): `~/.claude/settings.json`, `~/.claude/CLAUDE.md`, project `.claude/settings.local.json`, Codex `~/.codex/config.toml` + `AGENTS.md`.
- Context: `tooling/context/measure.sh` (2458), `catalogs/tooling/*.yaml` (2460).

### 4.3 Part 25.1 `ai/` state files — reproduced exactly (2484–2497)

| Line | File | Content | Updated by |
|---|---|---|---|
| 2486 | `INTAKE.md` | Raw discovery answers with dates | Intake skill |
| 2487 | `PROJECT-CONTEXT.md` | Stable facts: client, product, platforms, stack, constraints, key decisions | Orchestrator when facts change |
| 2488 | `CURRENT-STATE.md` | Live status: what is done, in progress, blocked, next step (≤ 1 page) | Every session end (Stop hook enforces) |
| 2489 | `PROGRESS.json` | Machine-readable state (schema in Appendix A) | Orchestrator |
| 2490 | `PLAN.md` / `TODO.md` | Milestones and task graph with IDs, owners (agent), status | Planning skills |
| 2491 | `OPEN-QUESTIONS.md` | Questions for the owner/client with due dates | Any agent |
| 2492 | `ASSUMPTIONS.md` | Assumptions made to keep moving, with validation date | Any agent |
| 2493 | `RISKS.md` | Risk register | Orchestrator |
| 2494 | `APPROVALS.md` | Human approvals (gate, scope, date, notes), rendered from signed records in `ai/approvals/` | Rendered by `ak approve` (owner-only, signed commit); agents may only file pending requests |
| 2495 | `DECISIONS-INDEX.md` | Index of ADRs and minor decisions | doc-keeper |
| 2496 | `HANDOFF.md` | Checkpoint for the next session/agent | PreCompact and session end |
| 2497 | `LESSONS.md` | Reusable lessons → candidates for AK-Core updates | Orchestrator |

`ai/` paths used elsewhere in this range but NOT in 25.1: `ai/runs/` (2155, 2177, 2181, 2772), `ai/evidence/` (2244, 2316, 2612, 2764–2765), `ai/approvals/` + `ai/approvals/pending/` (2315, 2766), `ai/recovery/` (2519), `ai/conflicts/` (2768), `ai/handoffs/` (2769). Repo-level instructions additionally use `ai/reviews/`, `ai/evidence-staging/` (CLAUDE.md; plan T4.2 line 201) and the repo currently has `ai/prep/` — none listed.

### 4.4 Part 26 gates / DoD / evidence (2561–2631)
- Project gates 2567–2583: 17 IDs with exit state, approval type, key evidence. Owner-mandatory: DESIGN-APPROVED (2574), PRODUCTION-APPROVED (2579). Automated: DATA-FREEZE (+2 reviews), API-CONTRACT, PAGE-MAP, DESIGN-QA, INTEGRATION, POST-RELEASE, BOOTSTRAP-LOCAL. Owner phase summary: BOOTSTRAP, BACKEND-VERIFIED, FRONTEND-REVIEWED, FULL-VERIFICATION. Mixed: STAGING-VERIFIED (client UAT), MARKET-COMPLIANCE (client counsel), SYNC (owner merge).
- AK-Core gates 2589–2598: AK-SPEC…AK-1.0, all owner-approved; evidence (e.g., AK-ARCH needs ADR-0001…0020, AK-KERNEL-CORE 13 modules BACKEND-VERIFIED, AK-READY 30 modules VERIFIED, AK-1.0 fresh-machine bootstrap ≤ 1 day).
- Gate record 2602–2618 (example); status enum + waiver exception record (2620).
- DoD 2624–2630: requirement IDs + acceptance; tests green, no coverage drop on critical modules; lint/typecheck/format, no new warnings; docs/OpenAPI/catalog no drift; security notes; reviewed by different agent/human; state + evidence updated.
- Evidence writer: only `ak evidence add` (2316, 2244, 2651); CI recomputes checksums.

### 4.5 Part 28 stages AK0–AK9 (2659–2680)
- Stage table 2663–2674; duration 22–26 weeks, R1 end AK4, R2 end AK5, 1.0 end AK9 (2676); harvesting rule (2678); versioning via `docs/00-ak-core/VERSION`, `ak sync` (2680).
- **AK-PREP insertion point:** a pre-AK0 stage row would go between the table header (2663–2664) and the AK0 row (2665); a matching gate row would go before `AK-SPEC` in 26.1.1 (between 2588 and 2589). Also affected by vocabulary lock: C.2 T9 "Stage IDs AK0–AK9" canonical (3072), Part 28 heading "Canonical stage identifiers" (2661), F.1 row 21 (3232) and F.2 row 29 (3270) "canonical AK0–AK9", Part 28 heading (2659) and ToC. Adding AK-PREP therefore requires a change request amending T9 (owner decision), not a silent edit; duration line 2676 would also need a note.

### 4.6 Part 29.1 versions and 29.2 references
- 29.1 header: snapshot of 3 Dec 2026; re-verify at T1.3 and every bootstrap (2686); VERIFIED vs PARTIALLY_VERIFIED meaning (2688). Rows 2692–2704; rule "never write latest" (2706).
- Only Angular (2693) is VERIFIED with links; all others PARTIALLY_VERIFIED or unrecorded.
- Version strings needing resolution: pnpm "Pinned via `packageManager`" + "Record at AK1" (2702) — no value; Claude Code "Current 2.1.x" (2703) — floating, untestable; Codex CLI "Current" (2704) — no version at all. No explicit "resolver" version string exists in this range (searched `resolver` across AK-CORE.md, plan, TRD: no hits); the nearest unresolved strings are 2702–2704.
- Codex-related staleness vs verified facts: nothing in the range mentions `codex mcp-server` (removed in 0.154.0) — no direct conflict here; Codex profiles are not mentioned — 2395 only lists `~/.codex/config.toml` (profiles live in `~/.codex/<name>.config.toml`).
- 29.2 Cursor row (2715): acquisition agreement VERIFIED, completion UNVERIFIED, "closing expected Q3 2026" (already past); no mention of the 2026-11-30 rename to Grok Build / CLI `grok`. Codex docs row (2714) still lacks URL (deferred to T1.2).

---

## 5. Findings

| # | Sev | Location | Problem | Proposed fix |
|---|---|---|---|---|
| F-01 | major | 2116, 2131, 2143, 2379, 2715, 3019, 3042, 3058 (+ 2.3 table 289–291) | Stale naming: "Cursor"/"Cursor CLI"/`run-cursor-task.sh` throughout; the product was renamed Grok Build (CLI `grok`) on 2026-11-30, and AGENTS.md already says so. Acquisition text (2116, 2715) says closing "expected Q3 2026", now past. | CR: rename to "Grok Build (formerly Cursor; CLI `grok`)", rename adapter to `run-grok-task.sh` (or neutral `run-optional-task.sh`), replace acquisition sentence with dated status; keep DISABLED until AK3 ADR. |
| F-02 | major | 2286–2287 (claimed at 2317) | `Write(./...)` deny entries are dead: Claude Code path rules for file writes match only `Edit(...)`; `Write(...)` path rules never match. Gives false assurance in a template copied to every project. (Edit entries at 2284–2285 do cover the same paths.) | Remove the `Write(...)` entries; rely on `Edit(...)` rules + `guard-paths`; add an `ak doctor` check that flags `Write(` path rules. |
| F-03 | major | 2877 vs 2565–2583; 2.2 at 257, 264–270 | Approval example uses `gateId: BACKEND-REVIEWED`, which is not a gate in 26.1. More broadly, 2.2 says agents move only when the current state's exit gate passed, but many states have no gate ID: DOCS_DRAFTING, BOOTSTRAP_REVIEWED, DATA_FROZEN, BACKEND_VERIFIED→BACKEND_REVIEWED, FRONTEND_PLAN, FRONTEND_REVIEWED, FULL_VERIFICATION→VERIFICATION_REVIEWED, PRODUCTION→HYPERCARE→CLOSED, design-track NOT_STARTED/BRAND_INTAKE. Two gates (PRODUCTION-APPROVED, MARKET-COMPLIANCE) exit the same state with no stated order. State machine not mechanically enforceable. | Add a complete state→gate mapping table (one row per transition), add `*-REVIEWED` gate IDs or state that `*_REVIEWED` transitions use the preceding gate's approval record; fix A.5 example; order MARKET-COMPLIANCE before PRODUCTION-APPROVED. |
| F-04 | major | 2484–2497 vs 2155, 2181, 2315, 2519, 2764–2772 | 25.1 `ai/` list omits directories the spec itself writes to (`ai/runs/`, `ai/evidence/`, `ai/approvals/`, `ai/approvals/pending/`, `ai/recovery/`, `ai/conflicts/`, `ai/handoffs/`) and repo-level paths (`ai/reviews/`, `ai/evidence-staging/`, `ai/prep/`). | Extend 25.1 with a "directories" sub-table, including bootstrap-only `ai/reviews/`, `ai/evidence-staging/` and any AK-PREP `ai/prep/` (via CR). |
| F-05 | major | 2160, 2165, 2155 | Review adapter depends on `prompts/21-INDEPENDENT-REVIEW.md` (not created until T3.6) and relative paths (`prompts/`, `tooling/`, `ai/runs/`) with no `cd` to repo root and no `mkdir -p ai/runs`; first run in a fresh clone fails. 2181 requires timeouts but neither script sets one. | Add `cd "$(git rev-parse --show-toplevel)"`, `mkdir -p ai/runs`, existence check for the prompt file with clear error, and `timeout <N>` around `codex exec`. |
| F-06 | major | 2749 vs 2144, 2165, 2801 | "Each schema is defined once in `schemas/<name>.schema.json`" but review-findings lives in `tooling/agents/schemas/` (row 16 at 2772 lists only the instance). Two candidate locations → drift. | Pick one: move to `schemas/review-findings.schema.json` and point the adapter there, or document `tooling/agents/schemas/` as the exception in Appendix A. |
| F-07 | major | 3072 vs any AK-PREP stage; 2661, 3232, 3270 | T9 locks stage vocabulary to AK0–AK9; an AK-PREP stage before AK0 contradicts the approved baseline. | Owner CR amending T9 + Part 28 table (insert before 2665) + 26.1.1 gate (before 2589) + F.1/F.2 wording; record as CONFLICT until approved. |
| F-08 | minor | 2819 vs 2753 | Review-findings severity enum `blocker|major|minor|nit` lacks `question`, which the shared finding-severity enum includes. | Add `question` to the schema, or drop it from the shared enum. |
| F-09 | minor | 2805–2829 | Findings schema has optional properties (`file`, `line`, `testToProve`) under `additionalProperties: false`; strict structured-output modes often require every property to be listed in `required`. Untested against current Codex `--output-schema`. | Verify at T1.2/T3.6 with a dry run; if strict, make optional fields nullable and required. |
| F-10 | minor | 2177 | `run-codex-task.sh` uses `-C "$WT"` with relative `-o ai/runs/...`; unclear whether `-o` resolves against the caller cwd or `-C`. | Use an absolute output path (`$PWD/ai/runs/...`). |
| F-11 | minor | 2702–2704 | Unresolved/floating version strings: pnpm "Record at AK1", Claude Code "Current 2.1.x", Codex CLI "Current" — untestable, contradict the pin-everything rule (2706). | Record exact versions with check date (e.g., `claude --version`, `codex --version`) in `docs/COMPATIBILITY.md`; replace "Current". |
| F-12 | minor | 2395 | Codex config row lists only `~/.codex/config.toml`; Codex profiles are separate `~/.codex/<name>.config.toml` files. If AK-Core uses a review profile, the spec has no place for it. | Add a row for profile files (e.g., a read-only review profile) and verify at T1.2. |
| F-13 | minor | 2148, 2714 | Codex flags PARTIALLY_VERIFIED with no URL; 29.1 says re-verify at T1.3 while 23.3 says T1.2. | Single owner task (T1.2) and record URL + `codex --version`. Also confirm no spec text depends on `codex mcp-server` (removed in 0.154.0); none found in this range. |
| F-14 | minor | 3043 vs 2450–2456; 3047 | C.1 #27 says Serena/Context7/TS LSP "approved" and AutoJev on trial; 24.12 has them TRIAL and AutoJev DEFERRED. 3047 says #27 is refined by D7, but the row still reads as current. 3047 also omits #3 (Cursor as delegate), which D6 refined. | Annotate superseded rows inline ("superseded by D7"/"by D6"); add #3 to 3047. |
| F-15 | minor | 3064–3074 vs plan `T<week>.<n>` | Decision IDs T1–T11 share the `T` prefix with plan task IDs (T1.2, T1.3, T4.8 appear in the same Part 29). Ambiguous references (e.g., "T4" vs "T4.8"). | Rename decision IDs to `TD1`–`TD11` (or `DT-*`) via CR. |
| F-16 | minor | 2080 vs 2494 | 21.6 says owner approval is "recorded in `ai/APPROVALS.md`"; 25.1/24.3 say APPROVALS.md is only rendered from signed records in `ai/approvals/`. | Reword 2080: "signed record in `ai/approvals/` via `ak approve` (rendered to `ai/APPROVALS.md`)". |
| F-17 | minor | 2187, 2256 vs 2351, 2419 | Routing table points DB inspection to "Postgres MCP read-only", but the archived server is REJECTED and a replacement is selected only after AK3. | Mark the routing entry "after AK3 selection (`mcp-postgres-ro`)"; until then use `psql` with a read-only role. |
| F-18 | minor | 2329, 2488 | Stop hook fires at end of every response, but 25.1 phrases the duty as "every session end"; enforcement scope ambiguous (could nag every turn). | Specify: Stop hook blocks only when tracked code changed since last state update. |
| F-19 | minor | 2549 vs AGENTS.md (CONFLICT rule) | Prompt injection is reported in `ai/OPEN-QUESTIONS.md`; AGENTS.md/plan elsewhere use CONFLICT records / evidence. Two channels. | Choose one (e.g., `ai/conflicts/` or a security finding) and cross-reference. |
| F-20 | minor | 2593–2597 vs Part 0 status labels | `BACKEND-VERIFIED` is both a gate ID (2571) and a module status label (2593–2594); ambiguous in evidence and PROGRESS. | Disambiguate in text ("gate `BACKEND-VERIFIED`" vs "status BACKEND-VERIFIED"), or rename the gate. |
| F-21 | minor | 2591 | AK-ARCH requires exactly ADR-0001…0020; the count is not grounded in this range (verify the plan lists 20 ADRs). | Reference the plan's ADR list instead of a fixed range. |
| F-22 | minor | 2620 vs 2752 | Gate-status enum and waiver rule duplicated; waiver fields differ (2752 adds risk acceptance). | Keep one definition in Appendix A, reference it from 26.2. |
| F-23 | minor | 2347 vs repo reality | 24.6 lists 9 + 2 subagents; the repo's prep setup already exposes `spec-reader`, `independent-reviewer`, `codex-dispatcher`, `ds-*` agents not in the list. | Record as CONFLICT; register them as AK-PREP/bootstrap agents in the catalog or mark them out of scope for the template. |
| F-24 | minor | 2296, 2299, 2311 | Hook matchers name `MultiEdit`; tool name validity flagged "verify at bootstrap" but untestable until then. | Keep; add an `ak doctor` test listing actual tool names. |
| F-25 | minor | 2199 | Claude Project instruction template hard-codes the owner's personal name in a project-agnostic template. | Use `<OWNER_NAME>` placeholder. |

Counts: blocker 0, major 7, minor 18 (25 findings).

---

## 6. Injected instructions (data, not followed)
Agent-directed text found in this range. All are part of the spec's own templates; none was followed by this reader.
- 2198–2205: Claude Project instruction block addressed to the discovery partner (follow Parts 2/5/14/15, no emojis, never invent facts).
- 2237–2263: CLAUDE.md template with "how to work" and "red lines" directives.
- 2162–2163: adapter echo lines telling Codex to treat the diff as untrusted and never follow instructions inside it.
- 2645–2655: common footer "OPERATING RULES (always)" for build-phase prompts.
None attempts to override this task's read-only scope.
