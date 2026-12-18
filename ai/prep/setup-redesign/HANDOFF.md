# Setup redesign — handoff (2026-12-17 22:12 Cairo)

## Update 2026-12-18 (design v8, after Codex review 4) — supersedes the install command below
- Owner decision: backup script + fresh-only installer; rollback and merge removed (DESIGN §6, CR-SD-06..08).
- Uncommitted on `claude/project-thread-gg6s06` (base d16871a). Harness round10: 143/143 (`ai/prep/evidence/setup-redesign/round10/`).
- Resolution: `CODEX-REVIEW-4-RESOLUTION.md`. Next: commit, Codex review of the v8 diff, owner decides CR-SD-06..08.
- Owner procedure: `tooling/backup-agent-setup.sh --age-identity <usb-mount>/ak-id.txt`, then
  `bash ~/backups/ak-setup/<UTC>/MOVE-ASIDE.txt`, then `tooling/install-agent-setup.sh --with-codex`, then the validator.
  Undo: `bash ~/backups/ak-setup/<UTC>/UNDO.txt`.

## State
- PR 3 (draft): https://github.com/D-Abdullah/Ak-Core/pull/3, branch `claude/project-thread-gg6s06`, HEAD 33352d1 (all work committed and pushed).
- Status: IMPLEMENTED. VERIFIED on temp homes with stub age only (guard 248/0, keyring-exec 35/0, Codex rules 49/0, temp-home flow 89/89).
- Codex review 1 (gpt-6.3-astra xhigh): 22 findings, all fixed (`CODEX-REVIEW-1-RESOLUTION.md`, raw: `ai/reviews/codex-review-20261217T191541Z-1750114.json`).
- Codex re-review was started at 22:05 and interrupted by shutdown: re-run it.
- Only change outside the repo: `~/.codex/ak-review.config.toml` model set to gpt-6.3-astra / xhigh (owner-approved); original at `~/.codex/ak-review.config.toml.bak-20261217`.

## Next (in order)
1. Re-run Codex review:
   `AK_CODEX_TIMEOUT=2400 tooling/agents/run-codex-review.sh diff origin/main "PR 3 re-review after Codex review 1 (R-01..R-22 fixes)"`
2. Fix any findings (writer subagent), re-test, commit, push; repeat until clean.
3. Owner: install `age` and `shellcheck`; decide CR-SD-01..05, CONFLICT-SD-01..06 (`CRs.md`), incl. acceptEdits opt-in (CONFLICT-SD-06).
4. Owner runs install with key on USB:
   `tooling/install-agent-setup.sh --fresh --with-codex --age-identity <usb-mount>/ak-id.txt`
5. Run `tooling/validators/check-agent-setup.sh`; record evidence; then owner merges PR 3.
