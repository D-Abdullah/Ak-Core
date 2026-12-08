# CR-026 — Plan sequencing: Codex work after the adapters, Grok Build ADR task, Serena timing

| Field | Value |
|---|---|
| ID | CR-026 |
| Title | T2.4 executor uses the AK-PREP Codex adapters; new AK3 task T3.7 for the Grok Build enablement ADR; MP-ORCH falls back to `rg` until Serena is installed at T4.8 |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR writer, AK-PREP PREP-05 fix round) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | process |
| Sources | GAP-025; brief G08 F5, F7, F8 (`ai/prep/briefs/G08-plan.md:256–259`); D-12 (owner AK-PREP prompt); decision D6; CR-010 (T3.6 text), CR-014 (Grok Build rename) |
| Impacted IDs | Plan T2.4, T3.6 (read only), T3.7 (new), T4.8 (read only), DD-05; MP-ORCH execution loop step 2b |

## 1. Reason

- G08 F5 (`ai/prep/briefs/G08-plan.md:256`): plan T2.4 (`AK-Core-Master-Implementation-Plan.md:174` at base `c5b76a4`) assigns JSON Schemas + fixtures to `CX` (Codex) in week 2, but the Codex task adapter `run-codex-task.sh` only arrives at T3.6 (week 3, `:199`), and MP-ORCH defines no manual Codex task procedure. Since AK-PREP PREP-06 builds `tooling/agents/run-codex-review.sh` and `run-codex-task.sh` before AK0, the dependency is now met. CR-010 C13 already rewrites T3.6 to "verify and harden the Codex adapters built in AK-PREP"; this CR does not touch T3.6 again and only updates T2.4 so that the executor names the adapter (or a Claude subagent) and the review path.
- G08 F8 (`:259`): `AGENTS.md` and `CLAUDE.md` keep Grok Build (formerly Cursor) disabled "until the AK3 ADR" (D-12, decision D6), but the plan has no AK3 task for that ADR; DD-05 says only "When needed" (`:435` at base). Without a task the ADR has no owner, week or acceptance.
- G08 F7 (`:258`): MP-ORCH tells every session to retrieve with "LSP/Serena symbol lookup → rg" (`AK-Core-Master-Prompt.md:105`), but Serena is installed only at plan T4.8 (week 4, `:207`) and is absent from `.mcp.json` today (only Playwright). Sessions before T4.8 cannot follow the instruction literally.
- No external facts are used. The Grok Build facts (rename PARTIALLY_VERIFIED; date and CLI ASSUMPTION) are carried by CR-014 and only referenced here.

## 2. Changes

The diff is written against the tree after CR-001…CR-022, CR-024 and CR-025 (canonical order, `INDEX.md`; line numbers in the prose refer to base `c5b76a4`) and applies with plain `git apply`.

| # | File | What changes |
|---|---|---|
| 1 | Plan T2.4 | Executor: Claude subagent, or Codex through `tooling/agents/run-codex-task.sh`; acceptance adds the independent review through `run-codex-review.sh` |
| 2 | Plan AK3 table, after T3.6 | New task T3.7: Grok Build enablement ADR (D-12, D6) with source verification of the CLI and terms |
| 3 | Plan §11 DD-05 | Grok Build is decided in AK3 (T3.7); other optional hosts stay "when needed" |
| 4 | MP-ORCH execution loop 2b | Serena timing: option A (below) — keep T4.8 and state the `rg` fallback until then |

```diff
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -206,5 +206,5 @@ AK-PREP is a pre-stage (owner decision D-01). It takes no plan week, so R1 (week
 | T2.2 | C4 diagrams (Mermaid) and arc42 skeleton for AK-Core | CC/architect | `docs/architecture/` | Diagrams render |
 | T2.3 | Threat models: engineering agents & MCP (`AK-CORE.md` 19.9), supply chain, design-export intake | CC/security-reviewer | `docs/security/` | Codex review |
-| T2.4 | JSON Schemas (Appendix A list, 16) + fixtures | CX | `schemas/` | Valid/invalid fixtures behave (DR-01…09) |
+| T2.4 | JSON Schemas (Appendix A list, 16) + fixtures | CC/subagent, or CX through `tooling/agents/run-codex-task.sh` (built in AK-PREP PREP-06; worktree, never merges) | `schemas/` | Valid/invalid fixtures behave (DR-01…09); independent review through `tooling/agents/run-codex-review.sh` |
 | T2.5 | Gate definitions incl. two-track rules | CC | `governance/gates/` | Parse; FR-028 cases listed |
 
@@ -232,4 +232,5 @@ AK-PREP is a pre-stage (owner decision D-01). It takes no plan week, so R1 (week
 | T3.5 | Supply chain on a sample image: Syft SBOM, cosign keyless signature, provenance attestation (deploy-time verification follows in T22.2) | CC | Workflow jobs | FR-181 |
 | T3.6 | Generate `prompts/21-INDEPENDENT-REVIEW.md` from the Master Prompt; verify and harden the Codex adapters built in AK-PREP (`run-codex-review.sh` diff and path modes, mktemp, delimited data, read-only sandbox; `run-codex-task.sh`; findings schema; profiles in `tooling/codex/`); second-reviewer rule for high-risk diffs | CC | `tooling/agents/`, `prompts/` | ACC-08; FR-166 |
+| T3.7 | Grok Build enablement ADR (owner decision D-12; decision D6): verify CLI name, flags, plan and data policy from official sources (the rename date and the CLI `grok` are ASSUMPTIONS until then, CR-014); the ADR enables the adapter or keeps it disabled; `run-grok-task.sh` stays disabled until the ADR is accepted | CC/architect + OW | ADR in `docs/adr/`; `tooling/agents/README.md` | Owner decision recorded; Codex review without blockers |
 | T4.1 | CLI core: `doctor` (+ `--write-mcp`), `state` (+ `--recover`), `gate`, `approve` | CC/backend-builder | `tooling/ak-cli` | FR-007, 008, 009, 012, 015, 016; ACC-18 |
 | T4.2 | Gate engine + `ak evidence add` (sole evidence writer; imports `ai/evidence-staging/` from AK0–AK3 and `ai/prep/evidence/` with `ai/prep/EVIDENCE.md` from AK-PREP, keeping original timestamps and checksums) + PROGRESS updater with two-track rules | CC/backend-builder | Gate engine, CLI | FR-012, FR-028, FR-029; ACC-16 |
@@ -467,5 +468,5 @@ The 24-week target is aggressive: the upper effort ranges (≈ 133 working days)
 | DD-03 | WAL-G vs pgBackRest | AK8 | Orchestrator (ADR) |
 | DD-04 | Node 26 adoption (ADR-0003 review) | AK8 | Orchestrator (ADR) |
-| DD-05 | Enabling any optional host adapter | When needed | Owner (ADR) |
+| DD-05 | Enabling any optional host adapter | Grok Build: AK3 (T3.7); others: when needed | Owner (ADR) |
 | DD-06 | Which P2/P3 specialist skills to author after 1.0 | Post-1.0 | Owner |
 
diff --git a/AK-Core-Master-Prompt.md b/AK-Core-Master-Prompt.md
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -103,5 +103,5 @@ EXECUTION LOOP (every session, every week)
 2. For each task in dependency order:
    a. Load only the relevant spec sections (skills/rules once they exist; otherwise targeted reads).
-   b. Retrieve precisely: LSP/Serena symbol lookup → rg → read the exact region. Library APIs from
+   b. Retrieve precisely: LSP/Serena symbol lookup (installed at plan task T4.8; until then rg) → rg → read the exact region. Library APIs from
       Context7 or official docs when versions matter. Re-verify any version, CLI flag, price or provider
       behavior on the web and record the date.
```

## 3. Impact

- Plan: T2.4 (executor, acceptance), T3.7 (new; AK3 week 3 gains one task, about half a day), DD-05. Week numbers, gates and milestones are unchanged. T3.6 keeps the CR-010 wording.
- Prompts: MP-ORCH execution loop only.
- Requirements: none.
- Not in this CR (rest of GAP-025): the AK4/AK5/AK7 upper effort estimates that exceed their weeks need a re-baseline of the plan; that is a separate owner decision (deferred, see `INDEX.md`).
- Effort: 15 minutes.

## 4. Risk and rollback

- Risk: T3.7 adds work to week 3. Mitigation: the ADR may conclude "keep disabled"; no adapter work is done unless it is accepted.
- Risk: a session before T4.8 skips precise lookup. Mitigation: `rg` plus reading the exact region is the stated fallback.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Serena stays at T4.8; MP-ORCH states the `rg` fallback until then (this diff) — recommended** | One line; no new dependency before the registry exists (T4.4) to pin Serena |
| B. Install Serena (and the TS LSP plugin) in AK-PREP or AK0 | MP-ORCH works literally from session 1; needs a pinned Serena version and a `.mcp.json` change before the registry and `ak doctor --write-mcp` exist (more unpinned surface early) |

For T2.4: **Claude subagent or Codex through the adapter (this diff, recommended)** vs. keeping `CX` only (works now that PREP-06 delivers the adapter, but leaves no fallback if Codex is unavailable).

## 6. Verification (after applying)

```bash
tooling/validators/apply-crs.sh                                     # all CRs in canonical order, temp copy
grep -n '^| T3.7 ' AK-Core-Master-Implementation-Plan.md            # one row
grep -n 'run-codex-task.sh' AK-Core-Master-Implementation-Plan.md   # T2.4 and T3.6
grep -n 'until then rg' AK-Core-Master-Prompt.md                    # MP-ORCH 2b
node tooling/validators/check-references.mjs --strict-ids           # T3.7 defined; no new unresolved IDs
```
