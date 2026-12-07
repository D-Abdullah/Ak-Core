# AK-PREP Operations Log

Every destructive or global operation: UTC time, command, reason, backup path. Backup set: `~/backups/ak-prep/*-20261206T200907Z.tar.gz`.

| # | UTC | Command | Reason | Backup |
|---|---|---|---|---|
| OP-001 | 2026-12-06T20:09Z | `tar -czf ~/backups/ak-prep/{AK-Core,claude-home,claude-json,codex-home}-20261206T200907Z.tar.gz …` | PREP-00 safety net | n/a (creates the backup) |
| OP-002 | 2026-12-06T20:10Z | `rm ~/backups/ak-prep/*.warnings` | Remove two empty tar stderr capture files (0 bytes) | n/a |
| OP-003 | 2026-12-06T20:11Z | `git switch -c agent/claude/ak-prep main` | PREP-00 working branch | AK-Core-20261206T200907Z.tar.gz |
| OP-004 | 2026-12-06T20:10Z | `rm -f ~/backups/ak-prep/pre-rollback-20261206T201038Z.*.added-since-backup.txt` | Remove report files written by the first rollback dry-run (bug: dry-run wrote files; fixed in rollback.sh) | n/a (generated reports, no source data) |
| OP-005 | 2026-12-06T20:27Z | `codex update` (0.173.0 → 0.174.0; latest stable per `gh api repos/openai/codex/releases/latest`) | Owner-delegated decision 3a (coordinator relay 2026-12-06T20:21Z): 0.174.0 fixes `codex exec` honoring configured approvals | Previous binary kept at `~/.codex/packages/standalone/releases/0.173.0-…`; config in codex-home-20261206T200907Z.tar.gz |
