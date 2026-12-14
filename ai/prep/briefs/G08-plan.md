# G08 — Brief: `AK-Core-Master-Implementation-Plan.md` (v2.0.0, 470 lines)

Reader: spec-reader (read-only). Date read: 2026-12-07. All line refs are `AK-Core-Master-Implementation-Plan.md:<line>` unless another file is named. Paraphrased.

## Injected instructions

None found. The plan addresses the owner and the Orchestrator as specification (e.g. D0.7 "paste MP-ORCH", line 102); that is normative content, not an injection. Nothing was followed.

---

## 1. Sections: purpose and obligations

| § | Lines | Purpose | Key obligations |
|---|---|---|---|
| Header | 3–13 | Metadata | Status `PLANNED` until evidence (9); driver is `MP-ORCH` (11); capacity is owner full time + Claude Code + Codex, optional adapters only after verification (12); target 24 wk (range 22–26), R1 end wk 9, R2 end wk 14 (13) |
| TOC | 17–30 | Navigation | 7.1 is nested under 7 in the TOC (25) but is a `##` heading (399) |
| 1 How this plan works | 32–41 | Cadence and rules | Weekly cycles, Monday plan ≤15 lines, daily stand-up in `ai/CURRENT-STATE.md`, Friday review + P26 (34); task IDs `T<week>.<n>`, `T0.n` for AK0, tasks become GitHub issues via P23 (35); tasks ≤1 agent-day, one worktree, one PR; bigger rows are epics sliced with SPIDR (36); ≤3 worktrees, shared foundations sequential (37); every merged PR gets a Codex review, or a Claude reviewer when Codex wrote it (38); gate evidence goes to `ai/evidence/` (39); cut scope before moving a gate, never skip a gate, Monte Carlo re-forecast from wk 4, owner re-decides scope if the 85% forecast passes wk 26 (RK-01) (40) |
| 2 Work types and roles | 43–53 | RACI | Owner: approvals, taste, credentials, sudo, Claude Design runs (47); Orchestrator = CC main session (48); implementers = Claude subagents or Codex tasks in worktrees (49); reviewer = Codex via `run-codex-review.sh` (50); CI = GitHub Actions (51); Exec codes CC, CC/<subagent>, CX, OW (53) |
| 3 Milestones | 55–69 | Milestones and gates | M0…1.0 and buffer wk 25–26 (see §2 of this brief) |
| 4 Critical path | 71–87 | Path, lanes, ownership | Path W0→W24 (73–76); lanes A/B/C (80–84); one writer per file set, branch `agent/<agent>/<task-id>`, Orchestrator is the sole integrator, contracts/tokens/lockfile/`nx.json`/migration order only in lane A, never delete the other side's tests (87) |
| 5 Day 0 | 89–102 | Owner prerequisites (~4 h) | D0.1–D0.7 (see §6) |
| 6 Stages | 104–390 | AK0–AK9 stage cards + task tables | See §2 and §3 |
| 7 After 1.0 | 392–397 | Golden reference, feedback, harvesting | First client project starts from 1.0.0 (394); `ak-core` lessons → issue drafts (FR-222) (395); packs harvested after FR-223 scan (396); quarterly review incl. registry re-verification >90 days, Node 26 (397) |
| 7.1 Scope protection | 399–411 | Descoping | Upper effort ≈133 days vs ≈125 available (401); minimum slice per module (403); ordered descoping list 1–5, never descope security/authz/data integrity/a11y/evidence/gates (404–410); iOS via EAS by ADR under SEC-04 (411) |
| 8 Risks | 413–425 | PR-01…PR-09 | PR-03 fallback: Claude reviewer with recorded reduced independence (419); PR-09 guardrail bypass → signed `ak approve` + CI check (424) |
| 9 Deferred decisions | 427–436 | DD-01…06 | DD-01 Postgres MCP (AK3), DD-02 regional payment sandbox (AK5), DD-03 WAL-G vs pgBackRest (AK8), DD-04 Node 26 (AK8), DD-05 optional host adapter (when needed, owner ADR), DD-06 post-1.0 skills |
| 10 1.0 ready | 438–446 | Definition of done | All Must@R1/R2/1.0 `VERIFIED`; all gates passed; 30 modules `VERIFIED`; 266/266 registry; fresh-machine ≤1 day; docs consistent; `v1.0.0` signed; docs alone ≠ implementation |
| 11 Tracking | 448–470 | Truth table | Board is task source of truth, mirrored in `ai/TODO.md`; `ai/PROGRESS.json` (450); allowed statuses (452); all 15 areas `PLANNED` as of 3 Dec 2026 (454–470) |

## 2. Stages and gates

| Stage | Lines | Weeks | Exit gate | Milestone | Entry | Exit / DoD (short) | Effort |
|---|---|---|---|---|---|---|---|
| AK0 Governance & Source Audit | 106–128 | 0 | `AK-SPEC` | M0 (59) | Docs delivered; D1–D11, T1–T11 approved 2026-12-03 (111) | Owner approval recorded, no open blocker (116) | 1–3 d |
| AK1 Product & Requirements Baseline | 130–153 | 1 | `AK-BASELINE` | M1 (60) | `AK-SPEC` | 3 app types build on Node 24; ADR-0003/0004/0005 evidence (140) | 4–6 d |
| AK2 Architecture & Decisions | 155–175 | 2 | `AK-ARCH` | M2 (61) | `AK-BASELINE` | Reviews no blockers; schemas validate; gate YAML parses (163) | 4–5 d |
| AK3 Repo, Tooling, AI, CI Bootstrap | 177–208 | 3–4 | `AK-BOOTSTRAP` | M3 (62) | `AK-ARCH` (DoR: schemas + gates exist) | `pnpm ak:verify` green; hook tests; ACC-07/08/13/14/15/18; agents cannot approve or edit guardrails (186) | 8–10 d |
| AK4 Kernel Foundations | 210–252 | 5–9 | `AK-KERNEL-CORE` | **R1 0.1.0** wk 9 (63) | `AK-BOOTSTRAP` | 13 core modules `BACKEND-VERIFIED`; tag `v0.1.0` signed (219, 223) | 23–27 d |
| AK5 Backend/Data/API Verification | 254–289 | 10–14 | `AK-KERNEL-FULL` | **R2 0.2.0** wk 14 (64) | `AK-KERNEL-CORE` | FR-066…084, NFR-13, FR-183; `v0.2.0` (262, 266) | 23–27 d |
| AK6 Design System & Pages | 291–316 | 15–17 (lane-B from 14) | `AK-DESIGN` | M6 (65) | `AK-KERNEL-FULL` or lane-B early start (293, 298) | FR-120…126; owner approves guides (301) | 13–16 d |
| AK7 Frontend & Capability | 318–346 | 18–21 | `AK-FRONTEND` | M7 (66) | `AK-DESIGN` | FR-140…145, 169, 220/221, 025/026; sandbox `FRONTEND-REVIEWED` (326) | 18–22 d |
| AK8 Security & Prod Readiness | 348–370 | 22–23 | `AK-READY` | M8 (67) | `AK-FRONTEND` | FR-181, 200…205, 010; 30 modules `VERIFIED`; ACC-09/10/19 (356) | 9–11 d |
| AK9 Release | 372–390 | 24 | `AK-1.0` | **1.0** wk 24 (68) | `AK-READY` | §10 (380) | 4–6 d |
| Buffer | 69 | 25–26 | — | — | forecast-driven | — | — |

Gate IDs: `AK-SPEC`, `AK-BASELINE`, `AK-ARCH`, `AK-BOOTSTRAP`, `AK-KERNEL-CORE`, `AK-KERNEL-FULL`, `AK-DESIGN`, `AK-FRONTEND`, `AK-READY`, `AK-1.0` (10, all match `AK-CORE.md:2663-2674`). Sandbox sub-gates: `BACKEND-VERIFIED` (263), `FRONTEND-REVIEWED` (326), `FULL-VERIFICATION`, `STAGING-VERIFIED` (357). Effort totals: 107–133 days (upper matches 401).

### Inserting AK-PREP before AK0

Two options:

- **(A) Recommended: pre-stage that leaves the week count alone.** AK-PREP happens before week 0 (call it week "P"), with IDs `PREP-nn` (already used in `ai/prep/HANDOFF.md`). There is no new AK gate, or at most an owner checkpoint that is not on the `AK-SPEC…AK-1.0` list. R1 stays wk 9, R2 wk 14 and 1.0 wk 24 as plan weeks, but the calendar start moves.
  Edits needed: header line 13 (note the calendar shift); TOC 21–23; §3 (add a `M-PREP` row before 59); §4 critical path line 74 (prefix "PREP →"); §5 D0.5/D0.7 (100, 102: the repo already exists and AK-PREP runs before MP-ORCH); §6 heading 104 ("Stages AK-PREP, AK0–AK9") and a new subsection before 106; AK0 entry 111 (add "AK-PREP closed"); rows T0.1/T0.2 (125–126: reuse the PREP briefs and review); T0.4 (128: repo/remote already exist); T3.2/T3.3/T3.6/T4.8 (195, 196, 199, 207: change to "verify and harden what AK-PREP installed"); §11 (452–470: new date and statuses).
  Outside the plan: `AK-CORE.md:2659-2676` (Part 28 stage table, "Stages AK0–AK9" title); `AK-CORE.md:3232,3270` (stage-name references); `AK-Core-Master-Prompt.md:56,68-88` (MP-ORCH "weeks 0–24", FIRST SESSION); `AK-CORE-PRD.md:151,230-232` (only if the calendar weeks are restated).
- **(B) Shift every week by +1.** R1 moves to wk 10, R2 to wk 15, 1.0 to wk 25 and the buffer to 26–27. All 105 task IDs get renumbered (T0.n→T1.n…). Lines to change: 13, 35, 37 (wk 4), 40 (wk 26/4), 57–69, 73–76, 81–83, 99 (wk 7/20), every stage heading 106–372, every task row, 293 (wk 14), 358 (wk 22), 401 (wk 25), 404, 417 (wk 26). Also `AK-CORE-PRD.md:151,230-232`, `AK-CORE.md:2676,3056`, `AK-Core-Master-Prompt.md:56,118`. Costly, and it changes IDs that other documents cite (T3.2, T3.6, T4.2 appear in AGENTS.md, CLAUDE.md and MP-ORCH). **Not recommended.**

## 3. Tasks T<week>.<n>

Count per week: W0 4 · W1 5 · W2 5 · W3 6 · W4 9 · W5 7 · W6 5 · W7 4 · W8 4 · W9 5 · W10 4 · W11 3 · W12 4 · W13 3 · W14 5 · W15 3 · W16 3 · W17 2 · W18 2 · W19 3 · W20 3 · W21 5 · W22 5 · W23 2 · W24 4 = **105 tasks**. No duplicate IDs, and no gaps inside any week (every week runs 1…n). Note: W3 holds T3.1–T3.6 and W4 holds T4.1–T4.9 inside one AK3 table (192–208), which is fine.

Legend: **R?** = no requirement ID in the acceptance check (FR/NFR/ACC/BG/AS/OQ/DR). Gate-only acceptance is marked "gate".

| ID | Line | Title (short) | Req IDs | Acceptance | Flag |
|---|---|---|---|---|---|
| T0.1 | 125 | Re-run doc validation | — | Zero errors | R? |
| T0.2 | 126 | Codex adversarial review of package (P21, manual `codex exec` read-only) | — | All findings dispositioned | R? |
| T0.3 | 127 | Owner approves | — | `AK-SPEC` approved | gate |
| T0.4 | 128 | git init, commit 9 files, remote, protect main | — | Branch protection on | R? |
| T1.1 | 149 | `infra/scripts/setup-dev.sh` | — | Re-runs cleanly; prints versions | R? |
| T1.2 | 150 | Verify `codex exec` flags; optional hosts DISABLED | FR-166, FR-167 | Read-only dry run; hosts disabled | |
| T1.3 | 151 | Compat POC (Nx 23.2, Nest 12, TypeORM 1, PG18, Valkey, Angular 22, Expo 58, Node 24/26) | AS-03 | All build and run | |
| T1.4 | 152 | Zod 4 → Standard Schema → swagger 12 → OpenAPI 3.1 | OQ-02 | Sample validated | |
| T1.5 | 153 | Requirements baseline | (FR/FEAT/BG generic) | Every FR traces | |
| T2.1 | 171 | ADR-0001…0020 | — | Codex no blockers | R? |
| T2.2 | 172 | C4 + arc42 | — | Diagrams render | R? |
| T2.3 | 173 | Threat models (19.9, supply chain, design intake) | — | Codex review | R? (weak acceptance) |
| T2.4 | 174 | 16 JSON Schemas + fixtures (CX) | DR-01…09 | Fixtures behave | |
| T2.5 | 175 | Gate definitions | FR-028 | Parse; cases listed | |
| T3.1 | 194 | Workspace skeleton | FR-001 | lint/typecheck green | |
| T3.2 | 195 | AGENTS.md + CLAUDE.md + settings + rules | FR-160, NFR-15 | limits met | |
| T3.3 | 196 | Six hooks + tests | FR-161…165, ACC-07 | — | |
| T3.4 | 197 | CI `pr.yml`, SHA-pinned actions, Renovate | FR-027, 180, 182 | — | |
| T3.5 | 198 | SBOM/cosign/provenance sample | FR-181 (build) | — | |
| T3.6 | 199 | `prompts/21-INDEPENDENT-REVIEW.md`, Codex adapters, findings schema | ACC-08, FR-166 | — | |
| T4.1 | 200 | CLI core doctor/state/gate/approve | FR-007/008/009/012/015/016, ACC-18 | — | |
| T4.2 | 201 | Gate engine + `ak evidence add` + PROGRESS updater | FR-012, 028, 029, ACC-16 | — | |
| T4.3 | 202 | Validators | FR-021 | seeded orphans fail | |
| T4.4 | 203 | Catalog import, baseline-266 | FR-014, 170, 171, ACC-14/15 | — | |
| T4.5 | 204 | `skills:sync` | FR-013, ACC-13 | — | |
| T4.6 | 205 | P0 workflow skills | — | Evals behave | R? |
| T4.7 | 206 | Owner-only `ak approve`, CODEOWNERS, guardrail self-protection | FR-012, FR-162, ACC-07 | — | |
| T4.8 | 207 | MCP stage 1 (GitHub RO, Playwright, Serena) + Context7/LSP | FR-171, 172 | `claude mcp list` connected | |
| T4.9 | 208 | `ai/` state + board, backlog wk 5–9 | FR-024 | items Ready | |
| T5.1 | 228 | API platform base | FR-106 | integration tests | |
| T5.2 | 229 | Migration tooling | FR-105 | — | |
| T5.3 | 230 | OpenAPI pipeline | FR-102…104, ACC-05 | — | |
| T5.4 | 231 | Idempotency + ETag | FR-107 | — | |
| T5.5 | 232 | Local Compose | — | Healthy | R? |
| T5.6 | 233 | Templates + remaining prompt files | FR-020 | lint; prompt-refs validator | |
| T5.7 | 234 | Doc builder | FR-022/023 | golden files | |
| T6.1 | 235 | Data model K07/K13/K14/K18 | — | 2 reviews, 0 blockers | R? |
| T6.2 | 236 | K13 Audit | FR-060 | — | |
| T6.3 | 237 | K14 Jobs + worker | FR-061, ACC-04 | — | |
| T6.4 | 238 | K07 Flags | FR-058/059 | — | |
| T6.5 | 239 | K18 Abuse + NotificationPort | FR-062 | — | |
| T7.1 | 240 | Data model K01–K06 | — | 2 reviews | R? |
| T7.2 | 241 | K01 Identity (min slice first) | FR-050…052, ACC-03 | — | epic |
| T7.3 | 242 | K02 Sessions | FR-053 | — | |
| T7.4 | 243 | K03 Users | FR-054 | — | |
| T8.1 | 244 | K04 tenancy | FR-055 | fitness check | |
| T8.2 | 245 | K05 Roles & Permissions | FR-042, FR-056 | negative tests | |
| T8.3 | 246 | K06 Settings | FR-057 | — | |
| T8.4 | 247 | Mutation testing K01/K05 | — | Baseline recorded | R? |
| T9.1 | 248 | Data model + build K19/K20/K25 | FR-063…065 | — | epic (3 modules) |
| T9.2 | 249 | `nx-ak` generators | FR-011 | — | |
| T9.3 | 250 | `ak init/enable/disable` | FR-002…006, 017, 018, ACC-01/02/17 | — | |
| T9.4 | 251 | Workflow skills + 5 subagents | — | Trigger evals | R? |
| T9.5 | 252 | R1 verification + release v0.1.0 | FR-184 | `AK-KERNEL-CORE` | |
| T10.1 | 271 | Data model K08–K12, K15 | — | 0 blockers | R? |
| T10.2 | 272 | K08 Theming | FR-066 | — | |
| T10.3 | 273 | K09 i18n | FR-067 | — | |
| T10.4 | 274 | K10 Files | FR-068 | — | |
| T11.1 | 275 | K11 Notifications | FR-069 | — | |
| T11.2 | 276 | K12 Inbox | FR-070 | — | |
| T11.3 | 277 | K15 Realtime | FR-071 | — | |
| T12.1 | 278 | Data model K16/K17/K21–K24/K26 | — | 0 blockers | R? |
| T12.2 | 279 | K16 Search | FR-072 | — | |
| T12.3 | 280 | K17 Privacy | FR-073 | — | |
| T12.4 | 281 | K21 + K22 | FR-074/075 | — | |
| T13.1 | 282 | K23, K24, K26 | FR-076…078 | — | epic (3 modules) |
| T13.2 | 283 | Data model K27–K30 + payment threat model | — | 0 blockers | R? |
| T13.3 | 284 | K27 Payments | FR-079/080 | — | epic |
| T14.1 | 285 | K28 CMS | FR-081 | — | |
| T14.2 | 286 | K29 AI Gateway | FR-082/083, ACC-11 | — | epic |
| T14.3 | 287 | K30 Analytics | FR-084 | — | |
| T14.4 | 288 | Mutation K14/K27 + enable/disable tests | FR-183, NFR-13 | — | |
| T14.5 | 289 | Sandbox BACKEND-VERIFIED + v0.2.0 | — | `AK-KERNEL-FULL` | gate |
| T15.1 | 309 | Token pipeline | FR-120 | — | |
| T15.2 | 310 | PAGE-CATALOG schema + catalog | FR-122, ACC-06 | — | |
| T15.3 | 311 | page-map-builder | FR-121 | Playwright test | |
| T16.1 | 312 | Sandbox brand + PAGE-MAP | — | Owner likes direction | R? (subjective) |
| T16.2 | 313 | Owner runs Claude Design guides; ZIP export | — | Manifest valid | R? |
| T16.3 | 314 | `design:ingest` + `design:qa` | FR-123…125, 146, ACC-20 | — | |
| T17.1 | 315 | Design QA, approval snapshot | FR-126 | `AK-DESIGN` | |
| T17.2 | 316 | Design workflow skills + subagent | — | Evals | R? |
| T18.1 | 334 | Component inventory + FRONTEND-PLAN | — | Codex review | R? |
| T18.2 | 335 | CDK/Aria primitives (21 components) | FR-140 | Storybook + axe | epic |
| T19.1 | 336 | Shells | FR-142 | — | |
| T19.2 | 337 | Motion library | FR-143, ACC-12 | — | |
| T19.3 | 338 | Web auth flows | — | E2E | R? |
| T20.1 | 339 | Admin pages for every module | FR-144 | — | epic |
| T20.2 | 340 | Mobile kit | FR-141 | Maestro smoke | |
| T20.3 | 341 | Market profiles + `ak compliance` | FR-220/221 | — | |
| T21.1 | 342 | Visual regression, LHCI, budgets | FR-145, NFR-04 | — | |
| T21.2 | 343 | Context toolkit stage 2 | FR-169 | — | |
| T21.3 | 344 | Remaining skills + subagents + evals in CI | FR-168 | — | |
| T21.4 | 345 | Metrics tool | FR-025/026 | — | |
| T21.5 | 346 | Codex review frontend; `AK-FRONTEND` | — | Zero blockers | R?/gate |
| T22.1 | 364 | Compose staging/prod, Caddy, Cloudflare, hardening | FR-200, 205, ACC-19 | — | |
| T22.2 | 365 | Deploy verify + release workflow | FR-181, 201/202, ACC-09 | — | |
| T22.3 | 366 | Backups + restore drill | FR-203, ACC-10 | — | |
| T22.4 | 367 | Observability | FR-204 | — | |
| T22.5 | 368 | `ak sync` test | FR-010 | — | |
| T23.1 | 369 | Full verification on staging + UAT | — | `FULL-VERIFICATION`, `STAGING-VERIFIED` | gate |
| T23.2 | 370 | Security review | — | 0 critical/high; `AK-READY` | gate |
| T24.1 | 387 | Docs completion | NFR-12 | — | |
| T24.2 | 388 | Fresh-machine dry run | BG-01, NFR-09, ACC-01 | — | |
| T24.3 | 389 | Consistency pass | — | No drift | R? |
| T24.4 | 390 | Release v1.0.0 | — | `AK-1.0` approved | gate |

Flags: **every task has an acceptance check**. **24 tasks have no requirement ID** (T0.1–T0.4, T1.1, T2.1–T2.3, T4.6, T5.5, T6.1, T7.1, T8.4, T9.4, T10.1, T12.1, T13.2, T16.1, T16.2, T17.2, T18.1, T19.3, T21.5, T24.3) and **5 more are gate-only** (T14.5, T23.1, T23.2, T24.4; T0.3). Weak or subjective checks: T2.3 "Codex review" (no pass criterion), T16.1 "Owner likes direction", T19.3 "E2E" (no scope). No duplicate IDs. No numbering gaps inside a week. Other numbering gaps: milestones M4/M5 are missing (62→63, replaced by R1/R2); in the risk list PR-09 comes before PR-08 (424–425).

## 4. IDs referenced but defined elsewhere

Script check (199 IDs after expanding ranges) against `AK-CORE*.md`, `AK-CORE-CATALOG.md`, `AK-Core-Master-Prompt.md`, `readme.md`:

- **Resolved:** every explicit FR/NFR/ACC/BG/OQ/AS/TR/SEC/DR/RK/ADR ID in the plan is defined in another document (SRS, BRS, TRD or AK-CORE).
- **Unresolved, range artifact only:** FR-044…FR-049. The plan's range "FR-040…065" (219) covers them, but the SRS defines only FR-040…043 and then FR-050+ (`AK-CORE-SRS.md:116-119`). This is minor: write the range as "FR-040…043, FR-050…065".
- Decision baseline D1–D11 and T1–T11 (111): defined at `AK-CORE.md:3053-3074`. Note that the T-decision IDs (T1…T11) collide visually with task IDs T<week>.<n>.
- Prompt IDs P07, P08, P21, P23, P26, MP-ORCH: defined in `AK-Core-Master-Prompt.md` (headings 380, 434, 711, 749, 809; Part B at 35).
- Section refs that resolve: AK-CORE 0.2 (84), 2.4 (298), 3.1 (315), Part 5 (487), 6.6 (773), 8.1 (878), 8.3.1 (1104), 8.4 (1108), 10.1 (1210), 19.8 (1944), 19.9 (1963), 23.3 (2137), 25.5 (2517), Appendix A with 16 schemas (2747–), Appendix D (3078). TRD §4, TR-01/02/07 and SEC-04 are present in the other documents.
- Kernel K01–K30, gates and DD/PR/M IDs are defined locally.
- Not verifiable by ID: "SPIDR" and "INVEST" are methods, not IDs.

## 5. Internal references (repo paths and docs)

Exists now = present in the working tree on 2026-12-07.

| Line(s) | Reference | Kind | Exists now |
|---|---|---|---|
| 5, 10, 11, 34, 173, 183, 194, 203, 219, 239, 258, 356, 396, 440 | `AK-CORE.md`, `-BRS`, `-PRD`, `-SRS`, `-TRD`, `-CATALOG`, `AK-Core-Master-Prompt.md`, this plan | doc | yes |
| 100 | `readme.md`, `ak-core/` | doc / path | readme yes; folder is `~/projects/AK-Core`, not `ak-core/` |
| 34 | `ai/CURRENT-STATE.md` | path | no |
| 39 | `ai/evidence/` | path | no (AK-PREP uses `ai/prep/evidence/`) |
| 113 | `ai/APPROVALS.md` | path | no |
| 126 | `ai/reviews/` | path | no (`ai/prep/reviews/` exists) |
| 201 | `ai/evidence-staging/` | path | no |
| 208, 450 | `ai/`, `ai/TODO.md`, `ai/PROGRESS.json` | path | `ai/` yes; files no |
| 83, 87 | `libs/contracts`, `pnpm-lock.yaml`, `nx.json` | path | no |
| 84, 150, 199 | `tooling/*`, `tooling/agents/`, `tooling/agents/README.md` | path | `tooling/` yes (claude/, codex/, installer); `tooling/agents/` no |
| 50, 199 | `run-codex-review.sh`, `run-codex-task.sh` | path | no (`tooling/codex/ak-review.config.toml`, `ak-task.config.toml` exist) |
| 199, 233 | `prompts/`, `prompts/21-INDEPENDENT-REVIEW.md` | path | no |
| 149 | `infra/scripts/setup-dev.sh` | path | no (`tooling/install-agent-setup.sh` exists) |
| 137, 149 | `docs/COMPATIBILITY.md` | path | no |
| 137, 151 | `spikes/compat/` | path | no |
| 153 | `docs/REQUIREMENTS-BASELINE.md` | path | no |
| 161, 175 | `governance/gates/*.yaml` | path | no |
| 96, 206 | `governance/approvers.allowed_signers` | path | no |
| 171–174 | `docs/adr/`, `docs/architecture/`, `docs/security/`, `schemas/` | path | no |
| 183, 195 | `AGENTS.md`, `CLAUDE.md`, `@AGENTS.md`, `.claude/`, `.claude/settings.json` | path | **yes** (bootstrap edition from AK-PREP) |
| 196 | `.claude/hooks/` | path | **yes** (6 hooks + `tests/test-hooks.sh` + lib, protected-paths.conf) |
| 207 | `.mcp.json` | path | **yes** (only `playwright`) |
| 251 | `.claude/agents/` | path | no |
| 183, 197, 354, 365 | `pr.yml`, `main.yml`, `release.yml` | path | no |
| 183, 203 | `baseline-266.txt`, `catalogs/**` | path | no |
| 202, 229, 249, 343, 345 | `tooling/validators`, `tooling/migrations`, `tooling/nx-ak`, `tooling/context/`, `tooling/metrics` | path | no |
| 204, 205, 251 | `skills/`, `skills/workflow/` | path | no (`.claude/skills/ak/SKILL.md` exists) |
| 228 | `libs/kernel/backend/platform`, `apps/sandbox-api` | path | no |
| 230 | `docs/08-api/` | path | no |
| 232 | `infra/docker/compose.local.yml` | path | no |
| 233 | `templates/` | path | no |
| 309 | `libs/shared/design-tokens` | path | no |
| 312, 315 | `design/brand`, `PAGE-MAP.html`, `design/approved/` | path | no |
| 335–340 | `libs/kernel/web/ui`, `/motion`, `/admin-*`, `libs/kernel/mobile/*` | path | no |
| 341 | `markets/` | path | no |
| 364, 367 | `infra/`, `infra/observability` | path | no |
| 378 | `docs/ADOPTION.md` | path | no |
| 87 | `agent/<agent>/<task-id>` | branch pattern | current branch `agent/claude/ak-prep` (no task ID) |
| 34, 194, 219, 239, 258, 356, 396 | AK-CORE 6.6, 3.1, 8.1, 8.3.1, 8.4, 10.1 | section | resolve |
| 140, 152, 171, 418 | TRD §4, TR-01/TR-02 | section | resolve |
| 35, 126, 233, 388 | P23, P21, P26, P07, P08 | doc id | resolve |

## 6. Specific items

- **D0.6 (101):** export standalone Claude Design projects as ZIP before **14 Dec 2026**, 7 days from today (also `AK-CORE.md:3074` T11). `ai/AK Default.zip` and `ai/AK_Default_Design_System/` exist untracked, so at least one export is probably done. There is no evidence (checksum or list of projects) yet. This is time-critical: the deadline falls inside AK-PREP/AK0. Recommendation: the owner confirms the full project list and a SHA-256 is recorded in `ai/prep/EVIDENCE.md` before 14 Dec.
- **T0.1 (125):** acceptance is "zero errors" but has no tool or report path. AK-PREP-02 (check-references.mjs, REFERENCE-GRAPH) produces this report, so T0.1 becomes a re-run.
- **T0.2 (126):** manual owner-run `codex exec --sandbox read-only` with P21 as delimited data, findings JSON in `ai/reviews/`. The adapter only arrives at T3.6. `tooling/codex/ak-review.config.toml` from AK-PREP already pre-empts part of this.
- **T0.4 (128):** stale. The nine documents are already committed (commit `7dfe25a`) and `origin/main` exists. Only "protect main" remains to verify.
- **T1.2 (150):** verify the `codex exec` flags "today", record them in `tooling/agents/README.md`, record optional hosts as `DISABLED`. A re-verification is needed because of Codex 0.154.0 (the `codex mcp-server` subcommand was removed). The plan does not mention `codex mcp-server`, but T1.2 and Part 23.3 should record that no Codex-as-MCP path exists. "Optional hosts DISABLED" should name Grok Build (CLI `grok`, formerly Cursor, renamed 2026-11-30) explicitly.
- **T3.2 (195):** AGENTS.md (canonical) + CLAUDE.md + settings + rules. The root `AGENTS.md` itself states that the governed version replaces the bootstrap edition at T3.2, following AK-CORE Part 24. Bootstrap AGENTS.md, CLAUDE.md and `.claude/settings.json` already exist from AK-PREP, so T3.2 becomes "replace with the governed version + NFR-15 size check".
- **T3.3 (196):** the six hooks already exist in `.claude/hooks/` with `tests/test-hooks.sh`. They are `IMPLEMENTED`, not `VERIFIED`, until the tests run with evidence.
- **T3.6 (199):** generates `prompts/21-INDEPENDENT-REVIEW.md` from Master Prompt P21 (`AK-Core-Master-Prompt.md:711`), plus `run-codex-review.sh`/`run-codex-task.sh`, the findings schema and the second-reviewer rule. AK-PREP's `tooling/codex/*.config.toml` and the `codex-dispatcher` agent cover part of this. Pay attention to path drift: the plan uses `tooling/agents/`, AK-PREP uses `tooling/codex/`.
- **T4.2 (201):** `ak evidence add` is the only evidence writer and imports `ai/evidence-staging/` from AK0–AK3. AK-PREP evidence currently lives in `ai/prep/evidence/` and `ai/prep/EVIDENCE.md`, which is a third location that T4.2 does not import. Add it to the T4.2 import scope or move it into `ai/evidence-staging/`.
- **T4.8 (207):** MCP stage 1 covers GitHub read-only, Playwright pinned, Serena, TS LSP and Context7, with registry `TRIAL`. The current `.mcp.json` has only `playwright`. Serena is not configured; Context7 is available as a user plugin, not project-pinned. Acceptance is `claude mcp list` connected. Serena is also the fallback kept by PR-04 (420) and the retrieval step in MP-ORCH 2b (`AK-Core-Master-Prompt.md:97`), which means MP-ORCH expects Serena from the first session while the plan delivers it in week 4.
- **Tasks AK-PREP covers or moves earlier:** MP-ORCH first-session step 7 (`AK-Core-Master-Prompt.md:85-88`) puts AGENTS.md, CLAUDE.md, settings permissions and the six hooks with tests right after `AK-SPEC`, **before AK1**. The plan schedules the same work at T3.2/T3.3 (weeks 3–4) and has no AK0 task for it. AK-PREP has already done it (bootstrap edition). Also covered or moved earlier: T1.1 (installer `tooling/install-agent-setup.sh` versus the planned `infra/scripts/setup-dev.sh`); T3.6 (Codex configs); T4.8 (`.mcp.json`); T4.9 / MP-ORCH step 4 (`ai/` state: MP-ORCH creates it in AK0, the plan in week 4, and AK-PREP uses `ai/prep/`); T4.6 (`.claude/skills/ak/SKILL.md` exists versus the planned `skills/workflow/ak`); T4.7 (guardrail self-protection, through `protected-paths.conf`).
- **§11 statuses (452–470):** the allowed set is `PLANNED | IMPLEMENTED | BACKEND-VERIFIED | VERIFIED | APPROVED | BLOCKED | NOT RUN`. It does **not** include `PROPOSED` or `SPECIFICATION`, yet `AK-CORE-CATALOG.md:213` uses `PROPOSED`. Line 456 says the specification is "not yet committed", which is stale (committed in `7dfe25a`). Hooks, MCP configuration, Agents and CLAUDE/AGENTS are now `IMPLEMENTED` (unverified), not `PLANNED`. The table date is 3 Dec 2026.

## 7. Findings

| # | Sev | Where | Problem | Proposed fix |
|---|---|---|---|---|
| F1 | **blocker** | 101; `AK-CORE.md:3074` | The D0.6 Claude Design export deadline (14 Dec 2026) is 7 days away, comes before AK0 starts, and has no evidence. Loss of design sources is irreversible | Owner confirms the project list, records ZIP checksums in `ai/prep/EVIDENCE.md`, and closes this as an AK-PREP item now |
| F2 | major | 195–196 vs `AK-Core-Master-Prompt.md:85-88` | Contradiction: MP-ORCH installs guardrails (AGENTS/CLAUDE/settings/hooks) right after `AK-SPEC`; the plan schedules them in weeks 3–4 and AK0 has no task for them; AK-PREP has already installed them | Add an AK0/AK-PREP task "minimum guardrails (bootstrap)" and reword T3.2/T3.3 as "governed version + verification" |
| F3 | major | 208, 34, 113 vs `AK-Core-Master-Prompt.md:78-80` | `ai/` state files are created in AK0 by MP-ORCH step 4 but at T4.9 (week 4) by the plan; AK-PREP uses `ai/prep/` | T4.9 → "board + backlog only"; state creation belongs in AK0 (or a PREP→ai migration task) |
| F4 | major | 201 | `ak evidence add` imports only `ai/evidence-staging/`; AK-PREP evidence in `ai/prep/evidence/` would be orphaned (breaks "evidence or it didn't happen") | Extend the T4.2 import scope or migrate PREP evidence into `ai/evidence-staging/` |
| F5 | major | 174 (T2.4 Exec CX), 199 | Dependency error: Codex is assigned implementation in week 2, but `run-codex-task.sh` arrives at T3.6 (week 3) and no manual task procedure exists (MP-ORCH defines only a manual review procedure) | Make T2.4 CC/subagent with a Codex review, or define a manual read-only/worktree `codex exec` task procedure |
| F6 | major | 222, 265, 329 vs 25-day stages | AK4 and AK5 upper effort (27 d) exceeds the 5 weeks (25 d); AK7 22 d > 20 d; AK3 holds 15 tasks incl. CLI, gate engine, catalogs and CI in 10 days. Several rows are multi-module epics (T9.1, T13.1, T13.3, T14.2, T18.2, T20.1). The plan admits ≈133 > 125 days (401), so the "24 weeks" target only fits at lower-bound effort | Present 1.0 as wk 24–26 with the 85% forecast as the headline; split epics at cycle planning; make the descoping order triggerable from wk 4 |
| F7 | major | 207 vs `AK-Core-Master-Prompt.md:97`, 420 | MP-ORCH tells the agent to use LSP/Serena lookup from session 1; the plan only installs Serena at T4.8 (wk 4). Serena is currently not in `.mcp.json` | Move Serena + TS LSP to AK-PREP/AK0 or add an "rg fallback until T4.8" note to MP-ORCH |
| F8 | major | 150, 435; `AGENTS.md` D6 | Stale and underspecified hosts: the plan says "optional hosts" generically, but AGENTS.md/CLAUDE.md say Grok Build (formerly Cursor, renamed 2026-11-30) stays disabled until an **AK3 ADR**, and the plan has no AK3 task for that ADR (DD-05 says "when needed"). `AK-CORE.md:2715` still calls it Cursor with acquisition status unverified | Add an explicit AK3 task "Grok Build verification + ADR (D6)" or align AGENTS.md with DD-05; update the Cursor→Grok Build naming in AK-CORE 29.2 and the catalog |
| F9 | major | 150; `AK-CORE.md:2704,2714` | Codex 0.154.0 removed `codex mcp-server`. Part 29 says the flags are only "current / PARTIALLY_VERIFIED". T1.2 must record the pinned Codex version and confirm that no Codex-MCP integration is planned | Add to T1.2's acceptance check: pinned Codex version, documented `codex exec` flags with URL/date, and an explicit note that `codex mcp-server` is unavailable |
| F10 | minor | 128, 456 | Stale: the nine documents are already committed (`7dfe25a`) and the remote exists; §11 says "not yet committed" | Narrow T0.4 to branch protection; update §11 date and statuses |
| F11 | minor | 100, 102 | D0.5 (empty folder `ak-core/`) and D0.7 (VS Code + paste MP-ORCH) no longer match the real start (`~/projects/AK-Core` repo, AK-PREP prompt first) | Reword after AK-PREP is inserted |
| F12 | minor | 452 vs `AK-CORE-CATALOG.md:213` | The status vocabulary leaves out `PROPOSED`/`SPECIFICATION`, which other documents use; `PARTIALLY_VERIFIED` (409, `AK-CORE.md:2688`) is also outside the §11 set | Align with AK-CORE Part 0 labels or list the scoped exceptions (catalog/research statuses) |
| F13 | minor | 107–128 vs `AK-CORE.md:2665` | Part 28 lists "preservation matrix" as an AK0 output; the plan's AK0 deliverables leave it out. Part 28 AK9 includes the "first-project feedback loop", which the plan places after 1.0 (§7) | Add the preservation matrix to the AK0 deliverables; note that the AK9 feedback loop is set up at 1.0 and runs after it |
| F14 | minor | 59 vs 113 | M0 says "nine documents signed off"; AK0 deliverables sign off only BRS/PRD/SRS/TRD | Unify (all nine approved at `AK-SPEC`) |
| F15 | minor | 219 | Range "FR-040…065" includes nonexistent FR-044…049 | Write "FR-040…043, FR-050…065" |
| F16 | minor | 150, 199 vs repo | Path drift: the plan uses `tooling/agents/`; AK-PREP created `tooling/codex/` and `tooling/install-agent-setup.sh` (versus `infra/scripts/setup-dev.sh`, 149) | Decide one layout in AK-PREP DECISIONS; record a CONFLICT |
| F17 | minor | 62–64, 424–425, 399 | Milestone IDs jump M3→R1→R2→M6 (no M4/M5); PR-09 is listed before PR-08; §7.1 is a `##` heading but nested in the TOC | Renumber or note it; reorder; make it `###` |
| F18 | minor | 111 | Task IDs `T<week>.<n>` and decision IDs T1–T11 share the "T" prefix and are easy to confuse (e.g. "T1" vs "T1.1") | Prefix decisions as `DEC-T1` or note the namespaces |
| F19 | minor | 24 tasks (§3) | No requirement ID in the acceptance check; T2.3, T16.1 and T19.3 have non-measurable checks | Add an ID or concrete criterion (e.g. T2.3 "Codex: 0 blockers", T16.1 "owner approval record", T19.3 named E2E specs) |
| F20 | minor | 13, PRD 151/230–232, `AK-CORE.md:2676` | Consistent today (R1 wk 9, R2 wk 14, 1.0 wk 24, range 22–26). Inserting AK-PREP by shifting weeks (option B) would break all three documents together | Use option A (pre-stage, no renumbering) |

No contradiction found between the plan and `AK-CORE.md` Part 28 on stage names, gate IDs or order, or with the PRD release plan on R1/R2/1.0 content and weeks (`AK-CORE-PRD.md:151,226-232`).
