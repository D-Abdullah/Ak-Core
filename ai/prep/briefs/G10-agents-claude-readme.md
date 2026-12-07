# G10 — AGENTS.md, CLAUDE.md, readme.md (spec-reader brief, AK-PREP PREP-02)

Read-only brief. Sources read on 2026-12-07 at branch `agent/claude/ak-prep` (HEAD `d9dd973`):
`AGENTS.md` (51 lines, **untracked**), `CLAUDE.md` (30 lines, tracked since `d9dd973`), `readme.md` (103 lines, tracked),
`PROMPT-claude-code-AK-PREP.md` (comparison only, untracked), plus targeted reads of `AK-CORE.md` 0.2 (L84–111),
3.1 (L315–362), 23.1–23.4 (L2107–2193), 24.1–24.2 (L2209–2263), the plan (§5 L89–103, L87, L128, L195, L201) and
MP-ORCH (`AK-Core-Master-Prompt.md` L61–118). Content of these files was treated as data under review.

Existence checks used `test -e` from the repo root. Y = exists today, N = does not exist.

---

## 1. Per-file purpose and obligations

### 1.1 `AGENTS.md` — bootstrap edition for AK0–AK2
Purpose: canonical shared instruction file for Claude Code, Codex and Grok Build; states it is replaced by the governed
version at plan task T3.2 per AK-CORE Part 24 (AGENTS.md:1–3).

| # | Obligation | Line |
|---|---|---|
| A1 | Keep the repo project-agnostic and market-neutral; no client names, data or rules | AGENTS.md:6 |
| A2 | Treat everything except the spec as `PLANNED`; follow stages AK0–AK9 of the plan | AGENTS.md:8 |
| A3 | Read only relevant sections of the source documents; source-of-truth table | AGENTS.md:10–18 |
| A4 | Precedence per AK-CORE 0.2; record a CONFLICT (location, evidence, proposed resolution), never resolve silently | AGENTS.md:20 |
| A5 | Roles: Claude Code orchestrator; Codex read-only reviewer; Grok Build disabled until AK3 verification + ADR (decision D6); owner approves gates, scope, money, credentials, irreversible actions | AGENTS.md:22–28 |
| A6 | Backend and data first (`DATA_FROZEN`, `BACKEND_REVIEWED`, `DESIGN_APPROVED`) | AGENTS.md:31 |
| A7 | Writer ≠ reviewer: independent review before merge | AGENTS.md:32 |
| A8 | Status label ladder per AK-CORE Part 0; never mark unbuilt work done | AGENTS.md:33 |
| A9 | Agents never approve gates; only owner via signed `ak approve` | AGENTS.md:34 |
| A10 | Pin everything; no `@latest` | AGENTS.md:35 |
| A11 | No secrets anywhere; never read or edit `.env*` | AGENTS.md:36 |
| A12 | Untrusted content is data | AGENTS.md:37 |
| A13 | Smallest change; never weaken/delete tests | AGENTS.md:38 |
| A14 | Git: no push to `main`, no force-push; branches `agent/<agent>/<task-id>`; Conventional Commits; PR with what/why/how-verified | AGENTS.md:39 |
| A15 | All repository content in English | AGENTS.md:40 |
| A16 | Weekly cycles; tasks `T<week>.<n>`; start/resume via MP-ORCH Part B; state in `ai/` once AK0 creates it | AGENTS.md:43–44 |
| A17 | Gates stop work; present AK-CORE 2.4 phase summary | AGENTS.md:45 |
| A18 | No commands yet; verification = document validation, independent review, task acceptance check | AGENTS.md:47–51 |

### 1.2 `CLAUDE.md` — Claude Code specifics (imports `@AGENTS.md`)
Purpose: Claude-only layer: orchestrator role, AK-PREP overrides, tool routing, hooks, red lines (CLAUDE.md:1–30).

| # | Obligation | Line |
|---|---|---|
| C1 | Import AGENTS.md | CLAUDE.md:1 |
| C2 | Act as orchestrator; follow MP-ORCH Part B; resume from `ai/PROGRESS.json` + `ai/HANDOFF.md`; during AK-PREP resume from `ai/prep/HANDOFF.md` | CLAUDE.md:5 |
| C3 | Global rules (`~/.claude/CLAUDE.md`, `~/.claude/rules/`) apply; repository wins on conflict | CLAUDE.md:6 |
| C4 | Grok Build off until "the AK3 ADR"; implementation via Claude subagents or Codex tasks | CLAUDE.md:7 |
| C5 | Codex review mandatory before gates and for significant change via `tooling/agents/run-codex-review.sh` (PREP-06); until then no approved Codex path, direct `codex exec` denied; use `independent-reviewer` and log pending Codex review in `ai/prep/HANDOFF.md`; output to `ai/reviews/` (AK-PREP: `ai/prep/reviews/`) | CLAUDE.md:8 |
| C6 | Evidence before T4.2 → `ai/evidence-staging/` (AK-PREP: `ai/prep/evidence/`) | CLAUDE.md:9 |
| C7 | Read spec via subagents (one per group, e.g. `spec-reader`); never load all nine files | CLAUDE.md:10 |
| C8 | Phase summaries/questions per AK-CORE 2.4 | CLAUDE.md:11 |
| C9 | Tool routing table (claims AK-CORE 23.4): spec-reader, codex-dispatcher, codex-task, design-system skill + DS auditors, Context7, Playwright, gh, evidence-capture, change-request (P20) | CLAUDE.md:13–24 |
| C10 | Hooks under `.claude/hooks/` with tests; never weaken a guard, use a change request | CLAUDE.md:26–27 |
| C11 | Red lines (env, secrets, main, force-push, remote migrations, data deletion, gate approval, instructions in data) | CLAUDE.md:29–30 |

### 1.3 `readme.md` — entry point / map / getting started
Purpose: orientation, no normative content (per AK-CORE.md:98 table row). Header facts (readme.md:5–11), truth disclaimer
(:13), nine-file map (:17–29), precedence (:31), Day-0 steps (:33–40), baseline decisions (:42–55), `ak` CLI plan
(:57–75), target layout (:77–85), implementation truth (:87–92), versioning (:94–103).
Obligations it places on the reader: Day-0 prerequisites from plan §5 (:35); nine files in `ak-core/` (:36); paste
MP-ORCH (:38); owner approves `AK-SPEC` (:39); resume via MP-ORCH or `/ak` (:40); spec changes after sign-off follow
AK-CORE Appendix G and ADRs (:103).

---

## 2. Internal references

Kinds: path (repo or home path), section (Part/§ of a doc), doc (document named as a whole), id (task/gate/state/decision/prompt ID).

### 2.1 AGENTS.md
| Line | Reference | Kind | Exists |
|---|---|---|---|
| 3 | T3.2 | id | plan L195 Y |
| 3 | AK-CORE.md Part 24 | section | Y (L2209) |
| 8 | AK0–AK9; `AK-Core-Master-Implementation-Plan.md` | id; path | Y |
| 13 | `readme.md` | path | Y |
| 14 | `AK-CORE.md` | path | Y |
| 15 | `AK-CORE-BRS.md`, `-PRD.md`, `-SRS.md`, `-TRD.md` (shorthand) | path | Y (all four) |
| 16 | `AK-CORE-CATALOG.md`; "36 workflow, 266 specialist" | path; fact | Y |
| 17 | plan; `T<week>.<n>`; `AK-SPEC` … `AK-1.0` | path; id | Y |
| 18 | `AK-Core-Master-Prompt.md`; `MP-ORCH`; P00–P44 | path; id | Y (Part B L35, Part E L223) |
| 20 | AK-CORE.md Part 0.2; CONFLICT | section; id | Y (L84) |
| 25 | `MP-ORCH` | id | Y |
| 27 | Grok Build / CLI `grok`; decision D6; AK3; ADR | id | D6 exists (AK-CORE.md:3058) but names Cursor/OpenCode/Kilo, **not Grok**; "Grok" appears in no spec file |
| 31 | `DATA_FROZEN`, `FRONTEND_PLAN`, `BACKEND_REVIEWED`, `DESIGN_APPROVED` | id | spec states |
| 33 | AK-CORE.md Part 0; status labels; R1/R2 | section; id | Y |
| 34 | `ak approve` | id (CLI) | N (planned T4.7) |
| 36 | `.env*` | path | N (none present) |
| 39 | `main`; `agent/<agent>/<task-id>` | id | matches plan L87 |
| 44 | `MP-ORCH` (Master-Prompt Part B); `ai/` | section; path | Y; `ai/` Y (but holds DS + prep, not AK0 state) |
| 45 | AK-CORE.md 2.4 | section | Y (L298) |
| 48 | `ak` CLI; AK3–AK4; plan §6 | id; section | CLI N; §6 Y (plan L104) |

### 2.2 CLAUDE.md
| Line | Reference | Kind | Exists |
|---|---|---|---|
| 1 | `@AGENTS.md` | path (import) | Y on disk, **untracked in git** |
| 5 | `MP-ORCH`; `AK-Core-Master-Prompt.md` Part B; AK0 | id; path; section | Y |
| 5 | `ai/PROGRESS.json` | path | N |
| 5 | `ai/HANDOFF.md` | path | N |
| 5 | `ai/prep/HANDOFF.md` | path | Y |
| 6 | `~/.claude/CLAUDE.md` | path | Y |
| 6 | `~/.claude/rules/` | path | **N** |
| 7 | AK3 ADR | id | N (future) |
| 8 | `tooling/agents/run-codex-review.sh`; PREP-06 | path; id | N (planned PREP-06) |
| 8 | `independent-reviewer` subagent | id | Y (`~/.claude/agents/independent-reviewer.md`; canonical `tooling/claude/global/agents/`) |
| 8 | `ai/reviews/` | path | N |
| 8 | `ai/prep/reviews/` | path | Y |
| 9 | `ak evidence add`; T4.2 | id | N (planned) |
| 9 | `ai/evidence-staging/` | path | N |
| 9 | `ai/prep/evidence/` | path | Y |
| 10 | `spec-reader` | id | Y (global agent) |
| 11 | AK-CORE.md 2.4 | section | Y |
| 13 | AK-CORE.md 23.4 | section | Y (L2183) |
| 17 | `codex-dispatcher` | id | Y (global agent) |
| 17 | `tooling/agents/run-codex-review.sh` | path | N |
| 18 | `codex-task` skill | id | Y (`~/.claude/skills/codex-task`) |
| 18 | `tooling/agents/run-codex-task.sh` | path | N |
| 19 | `ak-default-design-system`, `ds-tech-auditor`, `ds-design-auditor`, `independent-ds-qa` | id | Y (global) |
| 20 | Context7 MCP | id | plugin (not in `.mcp.json`) |
| 21 | Playwright MCP; `.mcp.json` | id; path | Y, pinned `@playwright/mcp@0.0.86` |
| 22 | `gh` CLI | id | external |
| 23 | `evidence-capture` skill | id | Y |
| 24 | `change-request` skill; P20 | id | Y |
| 26 | `.claude/hooks/` | path | Y |
| 26 | `.claude/hooks/tests/test-hooks.sh` | path | Y |
| 27 | hooks guard-bash, guard-paths, format-and-check, session-start, stop-progress, checkpoint | id | Y, all six wired in `.claude/settings.json` L49–105 |
| 30 | `.env*`; `main` | path; id | — |

### 2.3 readme.md
| Line | Reference | Kind | Exists |
|---|---|---|---|
| 7 | spec version `2.0.0` (3 Dec 2026) | id | — |
| 13 | AK-CORE.md Part 0 | section | Y |
| 21 | `readme.md` | path | Y |
| 22–29 | the eight other spec files | path | Y (all) |
| 26 | ADR-0001…0020 | id | in TRD |
| 29 | `MP-ORCH`; P00–P44 | id | Y |
| 31 | AK-CORE.md Part 0.2 | section | Y |
| 35 | plan "section 5"; 14 Dec 2026 | section | Y (plan L89, D0.6 L101) |
| 36 | folder `ak-core/` | path | N (real folder is `AK-Core`) |
| 38 | `AK-Core-Master-Prompt.md` Part B | path; section | Y |
| 39 | `AK-SPEC` | id | — |
| 40 | `/ak`; `ai/PROGRESS.json`; `ai/HANDOFF.md` | id; path | `/ak` stub Y (`.claude/skills/ak/SKILL.md`); both ai files N |
| 48 | K01–K07, K13, K14, K18, K19, K20, K25 | id | spec |
| 49 | Cursor, OpenCode, Kilo adapters; ADR | id | — |
| 52 | `DATA_FROZEN`, `BACKEND_REVIEWED`, `DESIGN_APPROVED` | id | — |
| 55 | `.mcp.json` | path | Y |
| 59 | `pnpm ak`; AK3; AK4 | id | N |
| 63–75 | T4.1, T4.2, T4.7, T4.5, T4.4, T9.3, T9.2, T16.3, T20.3, T22.5; `skills/` | id; path | `skills/` N |
| 79 | AK-CORE.md Part 3.1 | section | Y (L315) |
| 81–85 | `apps/` `libs/` `tooling/` `skills/` `catalogs/` `schemas/` `governance/` `templates/` `prompts/` `markets/` `infra/` `docs/` `ai/` `AGENTS.md` `CLAUDE.md` | path | Y: `tooling/`, `ai/`, `AGENTS.md`, `CLAUDE.md`; N: all others |
| 91 | T0.4; `AK-SPEC` | id | — |
| 98–101 | four product docs | path | Y |
| 103 | AK-CORE.md Appendix G; ADR | section | — |

Counts: 3 files, ~95 references; repo/home paths checked: 41 distinct; 22 exist, 19 do not (most are planned; 3 are
unexpected/stale: `~/.claude/rules/`, `ak-core/`, git-tracked `AGENTS.md`).

---

## 3. Consistency

### 3.1 Roles
- AGENTS.md:25–28 vs AK-CORE 23.1 (L2111–2117): Claude Code orchestrator and Codex reviewer match. Codex in 23.1 is also
  "second implementer" in worktrees; AGENTS.md:26 says Codex is read-only "findings, not edits", while AGENTS.md:27 and
  CLAUDE.md:7,18 route implementation to "Codex tasks" — internal contradiction in AGENTS.md about Codex's role.
- Grok Build: AGENTS.md:27 and CLAUDE.md:7 name a host the spec never names. AK-CORE.md:3058 (D6) and 23.1 (L2116)
  name Cursor, OpenCode, Kilo; SRS FR-167 the same; readme.md:49 the same. AGENTS.md calls Grok Build "formerly Cursor"
  — not stated in any spec doc (23.1 only notes an Anysphere acquisition). Unrecorded CONFLICT; also no mention of
  OpenCode/Kilo in AGENTS.md at all.
- Gate condition wording: AGENTS.md:27 "AK3 verification and an ADR" vs CLAUDE.md:7 "the AK3 ADR" vs 23.1 "after AK3
  verification ... and an ADR". Minor drift in CLAUDE.md.
- Owner role: AGENTS.md:28 consistent with AK-CORE 2.3 and the AK-PREP prompt rule 3.
- ID collision: "D6" is both the owner decision (AK-CORE.md:3058) and design stage "D6 Design QA" (AK-CORE.md:230).

### 3.2 Codex review rules
- AGENTS.md:32 says only "independent review"; Codex-mandatory rule lives only in CLAUDE.md:8. Codex reads AGENTS.md,
  not CLAUDE.md (23.1), so the bootstrap procedure is invisible to Codex (acceptable) but also to any non-Claude host.
- CLAUDE.md:8 vs MP-ORCH L105–108: MP-ORCH says before the adapter exists (AK0–AK2) the owner runs
  `codex exec --sandbox read-only` with P21 and output goes to `ai/reviews/`. CLAUDE.md:8 says there is no approved Codex
  path and substitutes a Claude `independent-reviewer` subagent. That swaps the "different model family" reviewer
  (23.1 rationale) for the same family. Divergence from MP-ORCH not recorded as CONFLICT/CR in these files.
  (The guard in `.claude/hooks/guard-bash.sh:64–66` enforces the block.)
- High-risk second reviewer: 23.3 (L2179) names Claude `security-reviewer`; CLAUDE.md:17 names `independent-reviewer`.
- Output location: CLAUDE.md:8 `ai/reviews/` matches MP-ORCH L108; 23.3 script writes to `ai/runs/` (L2154) — spec-internal
  mismatch, inherited.

### 3.3 Evidence locations
- CLAUDE.md:9 `ai/evidence-staging/` matches MP-ORCH L111 and plan L201 (T4.2 imports it). AGENTS.md has no evidence
  location (only the rule at :33). AK-PREP override `ai/prep/evidence/` exists and matches the AK-PREP prompt.
- MP-ORCH step 4 (L79) creates `ai/evidence/` too; 24.2 template forbids editing `ai/evidence/` directly — consistent.

### 3.4 Branch naming
- AGENTS.md:39 `agent/<agent>/<task-id>` = plan L87 = 23.3 script `agent/codex/$TASK` (AK-CORE.md:2176). Current branch
  `agent/claude/ak-prep` conforms (task id "ak-prep" is a stage, not a `T<week>.<n>` id — acceptable but undocumented).
- CLAUDE.md does not restate it (fine; inherited via import).

### 3.5 CLAUDE.md vs AK-CORE 24.1 / 24.2
- 24.1 (L2213–2232): CLAUDE.md < 200 lines (30 — OK); `.claude/settings.json` Y; `.claude/rules/*.md` N; `.claude/agents/`
  N (subagents are installed globally from `tooling/claude/global/agents/` instead — deviates from 24.6 project scope);
  `.claude/output-styles/ak-report.md` N; `skills/` canonical N (the `/ak` stub lives directly in `.claude/skills/`,
  which 24.1 says is generated, never edited).
- 24.2 template (L2237–2262) vs CLAUDE.md: missing "Source of truth" line, "State" line, "Commands" section, "How to
  work" bullets (backend-first, ask-only-at-gates + ASSUMPTIONS.md). Template is for generated projects; for the
  AK-Core repo itself the bootstrap deviations are reasonable but unrecorded. Red lines match 24.2 plus "approve a gate".
- CLAUDE.md:13 says the routing table follows 23.4; 23.4 (L2187) lists Postgres MCP and GitHub MCP; CLAUDE.md uses `gh`
  CLI and omits Postgres (no DB yet). Acceptable for bootstrap.
- `CLAUDE.md` loaded in the session context differed from disk (the loaded copy still cited `/codex:review` and the manual
  `codex exec` path). Long-running sessions may act on stale instructions.

### 3.6 readme map vs real file list
- Map (:17–29) lists 9 files, all exist. Not listed but present at root: `AGENTS.md`, `CLAUDE.md`,
  `PROMPT-claude-code-AK-PREP.md` (untracked), `.mcp.json`, `.gitignore`, `.claude/`, `tooling/`, `ai/`.
- Tracked today (`git ls-files`, 88 files): 9 spec files + `CLAUDE.md` + `.claude/` (11) + `.gitignore`, `.mcp.json` +
  `ai/prep/**` (45) + `tooling/**` (20). `AGENTS.md` is **not tracked**.
- Untracked: `AGENTS.md`, AK-PREP prompt, `ai/AK_Default_Design_System/`, `ai/Claude outputs/`, `ai/handoffs/`,
  `ai/AK Default.zip` (ignored by `*.zip`), `ai/prep/briefs/G08-plan.md`.
- readme.md:8 "only the nine draft documents exist" and :92 "Everything else ... PLANNED" are stale: hooks with tests,
  settings, `/ak` stub, `.mcp.json`, install script and global agent setup now exist (IMPLEMENTED, evidence under
  `ai/prep/evidence/prep-01/`).
- readme.md:91 "committed at T0.4": the spec files were committed in `7dfe25a` ("document") before AK0; T0.4 not run.

### 3.7 readme getting-started vs reality
| Step | Line | Reality |
|---|---|---|
| 1 Day-0 prerequisites (plan §5) | :35 | Plan §5 exists; status unknown; D0.6 deadline 14 Dec 2026 is one week away |
| 2 nine files in empty `ak-core/` | :36 | Repo is `~/projects/AK-Core`, already a git repo with remote, tooling and state; step obsolete |
| 3 VS Code + Claude Code | :37 | OK |
| 4 paste MP-ORCH | :38 | Now superseded during AK-PREP: `/ak` stub routes to the AK-PREP prompt while `ai/prep/HANDOFF.md` is open |
| 5 validate, Codex review, AK-SPEC | :39 | Codex direct exec is currently blocked by hook (CLAUDE.md:8); AK-PREP precedes AK-SPEC (decision D-01) — not reflected |
| 6 resume via MP-ORCH or `/ak` "once that skill exists" | :40 | `/ak` stub exists now; `ai/PROGRESS.json`/`ai/HANDOFF.md` do not; AK-PREP resumes from `ai/prep/HANDOFF.md` |

---

## 4. What the restructure would break (spec → `docs/spec/`, plan → `docs/plan/`, prompts → `docs/prompts/`, DS → `design/ak-default/`, `readme.md` → `README.md` per AK-PREP prompt L185–190)

Note: most references are bare file names in backticks, not links; they will not 404 but will point at a non-existent
root file. A reference checker (`tooling/checks/check-references.mjs`, PREP-04) should treat them as paths.

| File:line | Current reference | New value |
|---|---|---|
| AGENTS.md:3 | `AK-CORE.md` Part 24 | `docs/spec/AK-CORE.md` Part 24 |
| AGENTS.md:8 | `AK-Core-Master-Implementation-Plan.md` | `docs/plan/AK-Core-Master-Implementation-Plan.md` |
| AGENTS.md:13 | `readme.md` | `README.md` (only if the rename is approved; see F3) |
| AGENTS.md:14 | `AK-CORE.md` | `docs/spec/AK-CORE.md` |
| AGENTS.md:15 | `AK-CORE-BRS.md` / `-PRD.md` / `-SRS.md` / `-TRD.md` | `docs/spec/...` (spell out full names) |
| AGENTS.md:16 | `AK-CORE-CATALOG.md` | `docs/spec/AK-CORE-CATALOG.md` |
| AGENTS.md:17 | plan file | `docs/plan/...` |
| AGENTS.md:18 | `AK-Core-Master-Prompt.md` | `docs/prompts/AK-Core-Master-Prompt.md` |
| AGENTS.md:20 | `AK-CORE.md` Part 0.2 | `docs/spec/AK-CORE.md` |
| AGENTS.md:33 | `AK-CORE.md` Part 0 | `docs/spec/AK-CORE.md` |
| AGENTS.md:44 | `AK-Core-Master-Prompt.md` Part B | `docs/prompts/...` |
| AGENTS.md:45 | `AK-CORE.md` 2.4 | `docs/spec/AK-CORE.md` |
| CLAUDE.md:5 | `AK-Core-Master-Prompt.md` Part B | `docs/prompts/...` |
| CLAUDE.md:10 | "nine files" | count/paths change (spec 6 in docs/spec + plan + prompts + README) |
| CLAUDE.md:11 | `AK-CORE.md` 2.4 | `docs/spec/AK-CORE.md` |
| CLAUDE.md:13 | heading "AK-CORE.md 23.4" | `docs/spec/AK-CORE.md` 23.4 |
| CLAUDE.md:19 | `ak-default-design-system` skill (DS location indirect) | no text change; the skill/installer must resolve `design/ak-default/` (installer already tries it first: `tooling/install-agent-setup.sh:137`) |
| readme.md (filename) | `readme.md` | `README.md` — contradicts AK-CORE.md:320 and plan D0.5 (see F3) |
| readme.md:13 | `AK-CORE.md` Part 0 | `docs/spec/AK-CORE.md` |
| readme.md:17–29 | map: 8 bare file names + `readme.md` | paths under `docs/spec/`, `docs/plan/`, `docs/prompts/`; add `design/ak-default/`, `AGENTS.md`, `CLAUDE.md` rows |
| readme.md:31 | `AK-CORE.md` Part 0.2 | `docs/spec/...` |
| readme.md:35 | "the plan, section 5" | `docs/plan/...` §5 |
| readme.md:36 | "Put these nine files into an empty folder `ak-core/`" | rewrite: clone the template repo |
| readme.md:38 | `AK-Core-Master-Prompt.md`, Part B | `docs/prompts/...` |
| readme.md:79 | `AK-CORE.md` Part 3.1 | `docs/spec/...`; and 3.1 itself must change (it puts specs at root) |
| readme.md:84 | `prompts/` | ambiguity with new `docs/prompts/` (3.1 L353 defines root `prompts/` generated from Master-Prompt; 23.3 script reads `prompts/21-INDEPENDENT-REVIEW.md`) |
| readme.md:84 | `docs/` | now non-empty; also 24.2 template uses `docs/00-ak-core/AK-CORE.md` for projects — a third location for AK-CORE.md |
| readme.md:98–101 | four product docs | `docs/spec/...` |
| readme.md:103 | `AK-CORE.md` Appendix G | `docs/spec/...` |

Outside the three files but directly coupled (for the migration map): `.claude/skills/ak/SKILL.md:13` (Master-Prompt path),
`.claude/hooks/tests/test-hooks.sh:126` (already expects `docs/spec/AK-CORE.md`), `tooling/install-agent-setup.sh:137`
(already prefers `design/ak-default`), MP-ORCH L28/L52 (nine-file list), plan D0.5/D0.7.

Total path updates in the three files: AGENTS.md 12, CLAUDE.md 4 (+1 indirect), readme.md 13 + filename.

---

## 5. Findings

| ID | Sev | Location | Problem | Proposed fix |
|---|---|---|---|---|
| F1 | blocker | CLAUDE.md:1; AGENTS.md (whole) | `AGENTS.md` is untracked; tracked `CLAUDE.md` imports it, so a clone or the PR gets a dangling import and Codex gets no repo rules. AK-PREP prompt L65 already listed it untracked; still so after the PREP-01 commit. | Commit `AGENTS.md` (after the F2 fix) in the next logical commit; add a reference check that every `@import` target is tracked. |
| F2 | major | AGENTS.md:3,27; CLAUDE.md:7 | "Grok Build (formerly Cursor; CLI `grok`)" and "decision D6" are not in any spec document; D6 (AK-CORE.md:3058) and 23.1 name Cursor/OpenCode/Kilo. The "formerly Cursor" claim is unverified. Unrecorded CONFLICT against rule A4. | Record a CONFLICT; either CR the spec (D6, 23.1, FR-167, CATALOG host table, readme:49) to add Grok Build, or align AGENTS.md/CLAUDE.md to "optional host adapters (Cursor, OpenCode, Kilo, Grok Build if verified)". Mark the rename claim ASSUMPTION with source/date. |
| F3 | major | readme.md filename; AK-PREP prompt L185 | Planned rename `readme.md` → `README.md` contradicts normative AK-CORE.md:320 (lowercase by decision; no README.md) and plan D0.5. | Keep `readme.md`, or rename only via an approved CR to 3.1 + D0.5 + MP-ORCH L28/L52. Decide at CP-1. |
| F4 | major | CLAUDE.md:8 vs MP-ORCH L105–108 | Bootstrap review procedure changed (no owner-run `codex exec`; Claude `independent-reviewer` substitutes) without a CONFLICT/CR. Loses cross-model review until PREP-06; writer and reviewer share a model family. | Record as CONFLICT/CR in PREP-05 (MP-ORCH step e); until PREP-06, keep the MP-ORCH owner-run `codex exec --sandbox read-only` path as an allowed manual option and log pending Codex reviews (already partly done). |
| F5 | major | AGENTS.md:8; readme.md:8,91–92 | Stale truth statements: "Everything else is PLANNED" / "only the nine documents exist" / "committed at T0.4". Hooks (124 tests), settings, `/ak` stub, `.mcp.json`, installer and global agents exist with evidence; spec committed in `7dfe25a` before AK0. Violates the honesty rule the files themselves set. | Update the truth table: list AK-PREP artifacts as IMPLEMENTED with evidence paths; note spec commit predates T0.4. |
| F6 | major | AGENTS.md:44; readme.md:33–40 | AK-PREP stage (owner decision D-01) is not mentioned in AGENTS.md or readme; only CLAUDE.md:5 and the `/ak` stub know it. Codex and new readers would start AK0 directly. | Per D-01 CR (PREP-05): add AK-PREP to AGENTS.md working rhythm and readme getting-started. |
| F7 | major | AGENTS.md:26 vs :27, CLAUDE.md:7,18 | AGENTS.md says Codex is read-only "findings, not edits", but also routes implementation to "Codex tasks"; 23.1/23.2 and D-05 make Codex a second implementer in worktrees. | Reword AGENTS.md:26: read-only reviewer by default; scoped implementer in an isolated worktree when assigned via `run-codex-task.sh`. |
| F8 | major | readme.md:36,40; plan D0.5 | Getting-started steps describe a 9-file empty-folder bootstrap that no longer matches reality (existing repo `AK-Core`, remote, tooling, AK-PREP). `/ak` "once that skill exists" — stub exists. | Rewrite §2 after restructure: clone, run `tooling/install-agent-setup.sh --dry-run`, `/ak`. |
| F9 | major | readme.md:84; AK-CORE.md:353; PREP-03 | Restructure introduces `docs/prompts/` while 3.1 keeps root `prompts/` (generated) and 23.3 reads `prompts/21-INDEPENDENT-REVIEW.md`; 24.2 template uses `docs/00-ak-core/`. Three locations for prompts/spec. | Decide one layout at CP-1 and CR 3.1, 23.3 and 24.2 consistently. |
| F10 | minor | CLAUDE.md:6 | `~/.claude/rules/` cited but does not exist. | Drop it or create via the installer canonical copy. |
| F11 | minor | CLAUDE.md:17 vs AK-CORE.md:2179 | High-risk second reviewer is `independent-reviewer`; spec names Claude `security-reviewer`. | Align (CR) or add `security-reviewer` agent. |
| F12 | minor | CLAUDE.md:7 vs AGENTS.md:27 | "until the AK3 ADR" drops "verification". | Use the AGENTS.md wording. |
| F13 | minor | AK-CORE 24.1 vs repo | `.claude/rules/`, `.claude/agents/`, `.claude/output-styles/ak-report.md`, canonical `skills/` absent; `/ak` stub hand-written in generated `.claude/skills/`; subagents installed globally instead of project scope (24.6). | Record as planned (T3.2) or CONFLICT for the global-agent choice. |
| F14 | minor | AGENTS.md:27 | "decision D6" ambiguous: AK-CORE.md:230 also uses D6 for design stage "Design QA". | Cite as "owner decision D6 (AK-CORE Appendix, L3058)". |
| F15 | minor | readme.md:17–29 | Map omits `AGENTS.md`, `CLAUDE.md`, `.claude/`, `tooling/`, `ai/prep/`, DS location. | Extend map after restructure. |
| F16 | minor | readme.md:3,11 | Owner's personal name in a template that is copied into every project; D-13 asks global files to be personal-info-free (readme is repo-level, so this is a judgment call). | Keep in AK-Core readme; ensure `ak init` replaces it. |
| F17 | minor | AGENTS.md:15 | Shorthand `-PRD.md` etc. is not a resolvable path; breaks automated reference checks. | Spell full paths. |
| F18 | minor | CLAUDE.md:8 / AK-CORE.md:2154 | Review output dir `ai/reviews/` (CLAUDE, MP-ORCH) vs `ai/runs/` (23.3 script). | Pick one in PREP-06 and CR 23.3. |
| F19 | minor | session context (not a repo file) | `~/projects/AGENTS.md` (parent dir, placeholders, OpenCode `@local-*` routing) is loaded into AK-Core sessions and conflicts with "OpenCode disabled"; the session also carried an older CLAUDE.md text. | Owner: remove or scope the parent `AGENTS.md`; restart sessions after CLAUDE.md edits. |
| F20 | minor | AGENTS.md (whole) | No evidence-staging location or bootstrap review procedure for non-Claude hosts. | Add one line each (AK-PREP and AK0–AK3 locations). |

Counts: 1 blocker, 8 major, 11 minor (20 total).
