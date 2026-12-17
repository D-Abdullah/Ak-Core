# Claude Code + Codex setup redesign — Phase 1 inventory (read-only)

Date: 2026-12-17 · Status: PLANNED (nothing changed) · Secrets: none read or printed

## 1. Versions (VERIFIED, local `--version`, 2026-12-17)

| Tool | Version |
|---|---|
| Claude Code | 2.1.346 |
| Codex CLI | 0.177.4 |
| Node | 24.16.0 |
| Grok Build | not installed (disabled until AK3 ADR, D-12) |

## 2. Findings

| ID | Sev | Finding | Evidence |
|---|---|---|---|
| INV-01 | blocker | The main Claude Code session prompt is replaced by a third-party plugin agent ("color system orchestrator", ui-color-palette `uicper`). Every session starts with the wrong role. | Live session system prompt, 2026-12-17 |
| INV-02 | blocker | Model routing is not Anthropic-only: the desktop picker shows "DeepSeek V4.1 Flash"; FIND-PREP-011 records remapped model aliases and `ANTHROPIC_BASE_URL`. Quality and data-handling risk. | Owner screenshot; ai/prep/TOOLING-INVENTORY.md |
| INV-03 | major | About 60 account-level plugins/connectors from claude.ai load into every Code session (SEO, GTM, marketing, Upwork, Freelancer, media generation, Gmail, Drive, Calendar…), plus 22 local plugins enabled. Large prompt, noisy skill routing, more injection surface. | Session tool list; ~/.claude/settings.json `enabledPlugins` |
| INV-04 | major | Three output styles fight each other: `caveman` (always-on SessionStart hook), `explanatory-output-style` plugin, and `outputStyle: Concise`. AK-CORE forbids caveman in phase summaries, security findings and evidence. | settings.json; AK-CORE.md:2565 |
| INV-05 | major | Secrets are exported into every agent shell through the global settings environment block (FIND-PREP-012, decision pending). A PAT leaked this way before (SETUP-AUDIT 2026-07-11 S1). | TOOLING-INVENTORY.md:24-25 |
| INV-06 | major | Global layer is not project-agnostic (D-13): AK-specific guard hook, AK statusline, AK agents/skills live in ~/.claude; `~/.claude.json` holds ~30 old project entries with client folder names. | ls ~/.claude/{hooks,agents,skills}; ~/.claude.json |
| INV-07 | major | Sandbox disabled (bubblewrap blocked by kernel 7.0 userns restriction); safety relies on deny rules + pattern-matching hooks only. | settings.json `sandbox.enabled=false`; BLK-001 |
| INV-08 | minor | Project plugin disabling sits in uncommitted `.claude/settings.local.json`, so template copies won't inherit it. | spec-reader brief §5.2 |
| INV-09 | minor | Project layout still missing items from AK-CORE Part 24: `.claude/agents/`, `.claude/rules/`, `.claude/output-styles/ak-report.md`, `.agents/skills/`. CLAUDE.md line 8 is stale (Codex adapters now exist). | AK-CORE.md:2314-2336 |
| INV-10 | minor | Global agents/skills (spec-reader, independent-reviewer, codex-dispatcher, ds-*, codex-review, codex-task, evidence-capture, change-request, independent-ds-qa) are not in CATALOG. | grep CATALOG |
| INV-11 | minor | Codex: ChatGPT Free plan model `gpt-6-luna` (temporary, PD-004); legacy profiles `review` and `research` coexist with `ak-review`/`ak-task`; no Codex skills. | ~/.codex/*.config.toml |
| INV-12 | minor | Global hooks: daily-report (PostToolUse on commit, SessionEnd) + `remember` plugin + auto-memory = three memory/journal systems. | settings.json hooks |

## 3. Spec conflicts to resolve during design (raise as CONFLICT/CR, not silently)

1. Context7: user-scope MCP (AK-CORE.md:2530) vs plugin (CATALOG:729).
2. User-scope MCP location: `~/.claude/settings.json` (AK-CORE.md:2502) vs `~/.claude.json` (CATALOG Part 12).
3. GitHub: MCP read-only (AK-CORE.md:2357) vs `gh` CLI (project CLAUDE.md).
4. `defaultMode: auto` + sandbox off vs Part 24.8 expectation (accepted PD-002, revisit).
5. Claim label `ASSUMPTION` used in global rules but absent from AK-CORE Part 0.1 (CONFLICT-PREP-024).

## 4. Target design outline (draft, pending owner answers)

| Layer | Holds | Principle |
|---|---|---|
| L0 Global `~/.claude` | Lean CLAUDE.md (language, honesty, safety), settings (model, deny baseline, generic guard hook), user-scope Context7, AK Default design-system skills (D-11), generic reviewer agents | Project-agnostic, no personal data, no AK-specific rules |
| L1 Project (AK-Core template) | AGENTS.md, CLAUDE.md, `.claude/{settings,rules,agents,skills,hooks,output-styles}`, `.mcp.json` per AK-CORE Part 24 | Committed, inherited by every product |
| L2 Codex `~/.codex` | config.toml (safe default), `ak-review` + `ak-task` profiles, short global AGENTS.md (reviewer charter + AK Default line) | Reached only via `tooling/agents/` adapters |
| Source of truth | Canonical copies in repo (`tooling/claude/`, `tooling/codex/`), install script with backup + rollback + SHA256 | Reproducible, reviewed by Codex before install |
