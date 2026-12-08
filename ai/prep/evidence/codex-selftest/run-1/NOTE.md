# Self-test run 1 (2026-12-08T15:35Z, head e6fd43b with uncommitted adapters)

Superseded by run 2 (adapters hardened after the Codex and Claude reviews of 2026-12-08). Kept as history.

Redaction: after the run, the home-directory prefix was replaced with `~` in the stored logs by
`sed -i 's#<home>#~#g'` (at 2026-12-08T16:17Z, before commit 8b4624f); no other content was changed. Hashes before the
redaction were not recorded (review finding EV-1). Since run 2 the adapters redact the home path themselves when writing.
The run-1 test task worktree and branch were removed afterwards (OPERATIONS-LOG).
