# `tooling/claude/project/` — canonical L1 files for AK-Core's own `.claude/`

Status: PLANNED. These files are the canonical source for project-scope (L1) agent configuration that is specific to
AK-Core: they need the repository's Codex adapters (`tooling/agents/`) or its design-system QA method, so they do not
belong in the project-agnostic global layer (`tooling/claude/global/`, D-13).

They are **not installed by `tooling/install-agent-setup.sh`**. `.claude/` is a protected path
(`.claude/hooks/protected-paths.conf`); the owner copies them in through the approved change request CR-SD-05
(`ai/prep/setup-redesign/CRs.md`).

| Path | Target |
|---|---|
| `agents/codex-dispatcher.md`, `agents/ds-tech-auditor.md`, `agents/ds-design-auditor.md` | `.claude/agents/` |
| `skills/codex-review/`, `skills/codex-task/`, `skills/independent-ds-qa/` | `.claude/skills/` |
| `output-styles/ak-report.md` | `.claude/output-styles/ak-report.md` (project copy wins over the global one) |
| `settings.delta.json` | keys to add to `.claude/settings.json` |
