# AK-PREP Decisions

Owner decisions made 2026-12-05/06 (source: owner AK-PREP prompt, `PROMPT-claude-code-AK-PREP.md`). Cite as D-xx.
Status of each is a requirement for this stage; agents never mark them APPROVED.

| ID | Decision |
|---|---|
| D-01 | AK-PREP is its own stage before AK0; added to the plan and MP-ORCH via change request (PREP-05). |
| D-02 | AK Default design system lives inside AK-Core only; repo copy is the single source of truth; the claude.ai artifact is a downstream copy synced from the release tag by Claude Cowork. |
| D-03 | Full repository restructure + reference updates + spec content improvement (content via CRs approved at CP-2). |
| D-04 | Audit and apply global Claude Code (~/.claude, ~/.claude.json) and ~/.codex improvements with timestamped backup and rollback script. |
| D-05 | Codex: read-only reviews, scoped tasks in isolated worktrees, Codex MCP server registered in Claude Code; dispatched automatically. |
| D-06 | Final pre- and post-publish reviews by fresh-context Claude reviewer subagents. |
| D-07 | Publish = push branch + PR; owner merges and creates the signed tag; GitHub Release with tarball + SHA256SUMS + notes; Cowork syncs the artifact. |
| D-08 | DS first stable public version is 1.0.0; former 1.0.0…1.4.0 and rcs become 0.x with a mapping table; history kept. |
| D-09 | Codex DS findings fixed in DS source only, rebuilt, re-QA'd, re-reviewed, inside 1.0.0. |
| D-10 | 1.0.0 release bar: zero open findings of any severity from final Codex + Claude reviews, every check green; cap 5 rounds then CP-3. |
| D-11 | AK Default is the default DS everywhere: global Claude Code skill, claude.ai artifact, global Codex AGENTS.md line, generated 00_Guide for Web/APP/Admin. |
| D-12 | Grok Build stays disabled (spec D6) until AK3 + ADR. |
| D-13 | Global instruction files free of personal info and project rules; global AK Default skill locates the DS via configurable path. |

## Stage decisions (agent-recorded, pending owner confirmation where noted)

| ID | Date | Decision | Basis |
|---|---|---|---|
| PD-001 | 2026-12-06 | Codex binary cache `~/.codex/packages` excluded from backup (size, not configuration). | PREP-00 |
| PD-002 | 2026-12-06 | PREP-01 options applied per owner "continue with your best" (2026-12-06T20:09Z): 1a defaultMode `auto` + strong deny rules; 2a replace global CLAUDE.md with ≤60-line project-agnostic version (old copy in backup); 3a disable unrelated plugins for AK-Core at project scope; 5a default model `opusplan`; 6a sandbox stays off, protection via deny rules + guard hooks. 4 (signing) deferred to before CP-4. All reversible via `ai/prep/rollback.sh`. | owner message, thread 2026-12-06 |
| PD-003 | 2026-12-06 | Guardrail self-protection (deny + guard-paths on AGENTS.md, CLAUDE.md, .claude/settings*.json, .claude/hooks/**, governance/**) is staged and activated at the end of PREP-05, after approved CRs are applied; secrets/approvals/evidence protection is active from PREP-01. Recorded as CONFLICT-PREP-002 (AK-CORE.md 24.3 protects these paths from the start, but AK-PREP itself must edit them under owner-approved CRs). | AK-CORE.md 24.3, PREP-04/05 |
| PD-004 | 2026-12-06 | Codex model TEMPORARY: `gpt-6-luna` for ak-review (effort high) and ak-task (effort medium). Owner is on ChatGPT Free; Luna is the only current model the Free plan lists and the cheapest per message (Plus estimate 350–3,000 local messages/5 h vs 6–50 for GPT-6.2 Astra). `gpt-6.2-astra` is not in this account's catalog. Revisit trigger: owner subscribes to a paid plan. | owner via coordinator relay 2026-12-06T20:21Z; learn.chatgpt.com/docs/pricing (2026-12-06, VERIFIED); `codex debug models`; smoke test evidence/prep-01/codex-free-plan-smoke.txt |
| PD-005 | 2026-12-06 | D-05 MCP part dropped: `codex mcp-server` removed in Codex 0.154.0 (absent in 0.173.0/0.174.0); Codex is reached only through tooling/agents adapters using `codex exec`. CONFLICT-PREP-003 + CR in PREP-05. | evidence/prep-01/codex-cli-checks.txt; research/codex-docs-2026-12-06.md |
| PD-006 | 2026-12-06 | Codex CLI upgraded 0.173.0 → 0.174.0 (latest stable) via official `codex update`; old release kept for rollback. | OP-005; evidence/prep-01/codex-upgrade-0.174.0.txt |
| PD-007 | 2026-12-07 | CP-1 APPROVED by the owner (questions window, 2026-12-07 ~01:00Z): layout follows AK-CORE 3.1 (Option A); `ai/AK Default/` rename was intentional and is the migration source (BLK-003 closed); `api/` + `manifest.json` excluded from the source of truth, kept in backup; `.nvmrc` 24.23.0 + CR to evaluate Node 26; LICENSE = MIT. | owner answers (AskUserQuestion) |
| PD-008 | 2026-12-07 | Design workflow after the standalone Claude Design closure (2026-12-14): HYBRID — Claude Code generates pages from AK Default (tokens only, four modes, RTL, automated QA) and publishes them as Claude artifacts for owner review/comments; Claude (artifacts) is used for exploration; approved designs are archived in `design/approved/<date>/` with manifest + sha256. Source: support.claude.com/en/articles/17440474 (fetched 2026-12-07, VERIFIED: designs, design systems and decks are now artifacts in Claude; standalone site closes 2026-12-14). | owner answer; `ai/prep/research/source-claude-design-move-2026-12-07.txt` |
| PD-009 | 2026-12-07 | AK Default design system already moved to Claude by the owner; no other standalone Claude Design projects need export (GAP-001 resolved by owner statement). The claude.ai design system is synced by Cowork from the signed release tag (D-02/D-07 unchanged). | owner answers |
| PD-010 | 2026-12-07 | Signing: SSH signing with the owner's `id_rsa` key (owner's choice over id_ed25519); the owner runs the git/gh signing commands. | owner answer |
| PD-011 | 2026-12-07 | Branch protection on `main` enabled by Claude Code with owner approval: PR required (0 approvals — single owner), no force push, no deletion, conversation resolution, enforced for admins; CODEOWNERS added on the branch (effective once merged). Repository is PUBLIC (not private as assumed in CP-1 Q5). | `ai/prep/evidence/branch-protection.txt`; owner answer |
| PD-012 | 2026-12-08 | CP-2: owner approved all 27 change requests with the recommended options (CR-017 a, CR-024 A, CR-025 S01/S05/S07 a, CR-026 A, CR-027 a). Applied in canonical order with `tooling/validators/apply-crs.sh --in-place`; CR headers set to IMPLEMENTED (APPROVED is the owner's label). | owner answer (questions window); `ai/prep/evidence/cp2-apply.txt` |
| PD-013 | 2026-12-08 | Residual risk ACCEPTED by the owner (questions window): Codex reviews run with the read-only sandbox, which limits writes but not reads elsewhere on disk; real filesystem isolation needs bubblewrap, blocked on this kernel (BLK-001). Mitigations in place: empty temp workspace, only tracked non-ignored repo files sent, secret-path refusal, untrusted markers, ephemeral sessions. Revisit trigger: an AppArmor profile for bwrap, or a Codex release that documents read confinement. | Codex re-review R-03 (2026-12-08); `ai/prep/reviews/` |
| PD-014 | 2026-12-08 | Scope narrowed by the owner for this run: finish the file structure, close AK Default 1.0.0 and make it active in Claude, then stop. No 00_Guide / web guides now (D-11d deferred; generator stays PLANNED; CONFLICT-PREP-009 and CR-007 text unchanged). The guide generator work was stopped before it wrote any file. | owner message via coordinator relay 2026-12-08T19:18Z |
| PD-015 | 2026-12-08 | Closing AK Default 1.0.0 follows the full D-10 loop (zero findings of any severity from Codex + two fresh Claude auditors, ≤ 5 rounds, CP-3 otherwise). After the checks, Claude Code publishes AK Default 1.0.0 to the owner's Claude account as a private design-system artifact and proves it matches the repository by sha256 (changes D-02/D-07: the first sync is done by Claude Code, not Cowork). | owner answers (questions window) 2026-12-08 |
