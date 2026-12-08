# AK-PREP Operations Log

Every destructive or global operation: UTC time, command, reason, backup path. Backup set: `~/backups/ak-prep/*-20261206T200907Z.tar.gz`.

| # | UTC | Command | Reason | Backup |
|---|---|---|---|---|
| OP-001 | 2026-12-06T20:09Z | `tar -czf ~/backups/ak-prep/{AK-Core,claude-home,claude-json,codex-home}-20261206T200907Z.tar.gz …` | PREP-00 safety net | n/a (creates the backup) |
| OP-002 | 2026-12-06T20:10Z | `rm ~/backups/ak-prep/*.warnings` | Remove two empty tar stderr capture files (0 bytes) | n/a |
| OP-003 | 2026-12-06T20:11Z | `git switch -c agent/claude/ak-prep main` | PREP-00 working branch | AK-Core-20261206T200907Z.tar.gz |
| OP-004 | 2026-12-06T20:10Z | `rm -f ~/backups/ak-prep/pre-rollback-20261206T201038Z.*.added-since-backup.txt` | Remove report files written by the first rollback dry-run (bug: dry-run wrote files; fixed in rollback.sh) | n/a (generated reports, no source data) |
| OP-005 | 2026-12-06T20:27Z | `codex update` (0.173.0 → 0.174.0; latest stable per `gh api repos/openai/codex/releases/latest`) | Owner-delegated decision 3a (coordinator relay 2026-12-06T20:21Z): 0.174.0 fixes `codex exec` honoring configured approvals | Previous binary kept at `~/.codex/packages/standalone/releases/0.173.0-…`; config in codex-home-20261206T200907Z.tar.gz |
| OP-006 | 2026-12-07T01:32:36Z | `git mv 'ai/AK Default' design/ak-default` | M-01 design system to its source-of-truth location (D-02, PD-007) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-007 | 2026-12-07T01:32:37Z | `git mv 'ai/Claude outputs/SHA256SUMS-ak-default-1.4.0.txt' design/ak-default/governance/history/SHA256SUMS-1.4.0.txt` | M-10 historic integrity list | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-008 | 2026-12-07T01:32:37Z | `git mv 'ai/Claude outputs/AK-CORE-PATH-ANALYSIS.md' docs/handoffs/2026-12-05-cowork/AK-CORE-PATH-ANALYSIS.md` | M-11 Cowork hand-off history | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-009 | 2026-12-07T01:32:37Z | `git mv 'ai/Claude outputs/HANDOFF-claude-code-ak-default-integration.md' docs/handoffs/2026-12-05-cowork/HANDOFF-claude-code-ak-default-integration.md` | M-11 Cowork hand-off history | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-010 | 2026-12-07T01:32:37Z | `git mv 'ai/Claude outputs/HANDOFF-codex-ak-default-1.4.0-audit.md' docs/handoffs/2026-12-05-cowork/HANDOFF-codex-ak-default-1.4.0-audit.md` | M-11 Cowork hand-off history | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-011 | 2026-12-07T01:32:37Z | `git mv 'ai/Claude outputs/codex-prompt-ak-default-1.4.0-audit.txt' docs/handoffs/2026-12-05-cowork/codex-prompt-ak-default-1.4.0-audit.txt` | M-11 Cowork hand-off history | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-012 | 2026-12-07T01:32:37Z | `git mv 'ai/Claude outputs/codex-findings.schema.json' docs/handoffs/2026-12-05-cowork/codex-findings.schema.json` | M-11 Cowork hand-off history | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-013 | 2026-12-07T01:32:37Z | `git mv PROMPT-claude-code-AK-PREP.md docs/handoffs/` | M-12 owner prompt history | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-014 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/README.md'` | duplicate of design/ak-default/README.md (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-015 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/governance.md'` | duplicate of design/ak-default/governance/governance.md (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-016 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/qa-report.md'` | duplicate of design/ak-default/governance/qa-report.md (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-017 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/gov.md.tpl'` | duplicate of design/ak-default/source/templates/gov.md.tpl (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-018 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/design-system.json'` | duplicate of design/ak-default/design-system.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-019 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/package.json'` | duplicate of design/ak-default/qa/package.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-020 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/package-lock.json'` | duplicate of design/ak-default/qa/package-lock.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-021 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/tsconfig.json'` | duplicate of design/ak-default/qa/tsconfig.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-022 | 2026-12-07T01:32:37Z | `git rm 'ai/Claude outputs/gitignore'` | duplicate of design/ak-default/platforms/expo/.gitignore (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-023 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/.gitignore'` | duplicate of design/ak-default/platforms/expo/.gitignore (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-024 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/package.json'` | duplicate of design/ak-default/platforms/expo/package.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-025 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/package-lock.json'` | duplicate of design/ak-default/platforms/expo/package-lock.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-026 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/tsconfig.json'` | duplicate of design/ak-default/platforms/expo/tsconfig.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-027 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/.tsconfig.json'` | duplicate of design/ak-default/platforms/angular/tsconfig.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-028 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/ai/gitignore'` | duplicate of design/ak-default/platforms/angular/.gitignore (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-029 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/ai/package.json'` | duplicate of design/ak-default/platforms/angular/package.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-030 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/ai/package-lock.json'` | duplicate of design/ak-default/platforms/angular/package-lock.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-031 | 2026-12-07T01:32:37Z | `git rm 'ai/handoffs/ai/tsconfig.json'` | duplicate of design/ak-default/platforms/angular/tsconfig.json (M-04..M-09) | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-032 | 2026-12-07T01:32:37Z | `rm -r 'ai/AK Default.zip'` | M-02/M-03/M-13 backup-only (CP-1, PD-007); preserved in the PREP-00 backup | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz |
| OP-033 | 2026-12-07T01:32:47Z | `rm -r design/ak-default/api` (112 files) | M-02/M-03 backup-only per CP-1 (PD-007); git mv carried these untracked files along, removed after the move | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz (under ai/AK_Default_Design_System/) |
| OP-034 | 2026-12-07T01:32:47Z | `rm -r design/ak-default/archived` (4 files) | M-02/M-03 backup-only per CP-1 (PD-007); git mv carried these untracked files along, removed after the move | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz (under ai/AK_Default_Design_System/) |
| OP-035 | 2026-12-07T01:32:47Z | `rm -r design/ak-default/manifest.json` (1 files) | M-02/M-03 backup-only per CP-1 (PD-007); git mv carried these untracked files along, removed after the move | ~/backups/ak-prep/AK-Core-20261206T200907Z.tar.gz (under ai/AK_Default_Design_System/) |
| OP-036 | 2026-12-08T15:32:31Z | `python3: add Edit deny rules for AGENTS.md, CLAUDE.md, .claude/settings*.json, .claude/hooks/**, governance/**, .github/CODEOWNERS to .claude/settings.json` | PD-003 activation after CP-2 (guard-paths conf updated in the same step); written via a script because guard-paths already protects the settings file | git history (commit before activation 7a2354f) |
| OP-037 | 2026-12-08T16:17:06Z | `git worktree remove --force <tmp>/wt-SELFTEST-TASK; git branch -D agent/codex/SELFTEST-TASK` | throwaway self-test (c) worktree and branch, evidence stored in ai/prep/evidence/codex-selftest/ | n/a (self-created test artifacts) |
| OP-038 | 2026-12-08T16:28:26Z | `python3 guard_fix_r01.py` (edit .claude/hooks/guard-bash.sh and tests/test-hooks.sh) | Codex review R-01 fix; protected guardrail files edited with explicit owner approval (questions window, 2026-12-08) | git history (8b4624f) |
| OP-039 | 2026-12-08T16:36:25Z | `git worktree remove --force <tmp>/wt-SELFTEST-TASK; git branch -D agent/codex/SELFTEST-TASK` | self-test run 2 throwaway task worktree/branch (run 2 kept as evidence: criteria too narrow, see run-2-failed-criteria/) | n/a |
