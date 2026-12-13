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
  Version mapping (D-08, 2026-12-08): the internal numbers 1.0.0-rc.1…1.4.0 were renumbered 0.1.0…0.15.0, so "1.4.0" above
  is 0.15.0 (APPROVED by the owner 2026-12-05); full table in `design/ak-default/governance/governance.md`.
- AK Default 1.0.0 (IMPLEMENTED, pending owner approval D-07): first stable public version; 0.15.0 plus the AK-PREP changes
  and the D-10 fixes of rounds 0–5 (component CSS, tokens, QA runner, build gates, platform kits, some cards). Changelog in
  `design/ak-default/governance/governance.md`; consumer changes in `design/ak-default/governance/migration.md`.
- Cowork hand-offs and the AK-PREP prompt moved to `docs/handoffs/`.

### Removed

- From the tree (kept in the PREP-00 backup): the design system's `api/` (Claude Design artifacts), `archived/` (superseded
  Python generator), `manifest.json` (Claude Design export manifest), and the incomplete export ZIP.
- Hash-proven duplicate copies under `ai/Claude outputs/` and `ai/handoffs/`.
