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
