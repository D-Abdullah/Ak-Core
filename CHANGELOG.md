# Changelog

All notable changes to AK-Core. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow SemVer.
Statuses follow AK-CORE.md Part 0 (PLANNED → IMPLEMENTED → VERIFIED → APPROVED by the owner).

## [Unreleased] — stage AK-PREP (before AK0)

### Added

- Guarded agent setup: project hooks (`.claude/hooks/`, with tests), project settings, `/ak` entry stub, pinned Playwright MCP
  (`.mcp.json`), canonical global Claude Code and Codex configuration under `tooling/claude/` and `tooling/codex/` with an
  idempotent, backup-first installer (`tooling/install-agent-setup.sh`).
- Validators: `tooling/validators/check-references.mjs`, `tooling/validators/inventory.mjs`.
- AK-PREP state and evidence under `ai/prep/` (setup audit, inventory, gaps, conflicts, migration map, reviews).
- Repository files: `LICENSE` (MIT), `.nvmrc` (24.23.0), `.editorconfig`, `.gitattributes`, `.gitignore`, `.github/CODEOWNERS`.

### Changed

- AK Default design system moved to `design/ak-default/` (source of truth, D-02); the 12 files missing from the 1.4.0
  checksum list were restored from byte-identical copies; the 1.4.0 list is kept in `design/ak-default/governance/history/`.
- Cowork hand-offs and the AK-PREP prompt moved to `docs/handoffs/`.

### Removed

- From the tree (kept in the PREP-00 backup): the design system's `api/` (Claude Design artifacts), `archived/` (superseded
  Python generator), `manifest.json` (Claude Design export manifest), and the incomplete export ZIP.
- Hash-proven duplicate copies under `ai/Claude outputs/` and `ai/handoffs/`.
