#!/usr/bin/env bash
# AK-PREP rollback: restore ~/.claude, ~/.claude.json and ~/.codex from the PREP-00 backups.
# DO NOT run unless the owner asks. Credential files were excluded from the backups and are
# therefore preserved in place (this script never deletes them).
# Usage: ai/prep/rollback.sh [--dry-run] [TIMESTAMP]   (default TIMESTAMP 20261206T200907Z)
set -euo pipefail

DRY=0
if [[ "${1:-}" == "--dry-run" ]]; then DRY=1; shift; fi
TS="${1:-20261206T200907Z}"
B="${AK_PREP_BACKUP_DIR:-$HOME/backups/ak-prep}"
NOW="$(date -u +%Y%m%dT%H%M%SZ)"
run() { if (( DRY )); then echo "DRY: $*"; else echo "+ $*"; "$@"; fi; }

for f in "claude-home-$TS.tar.gz" "claude-json-$TS.tar.gz" "codex-home-$TS.tar.gz"; do
  [[ -f "$B/$f" ]] || { echo "missing backup: $B/$f" >&2; exit 2; }
done
( cd "$B" && grep -E "(claude-home|claude-json|codex-home)-$TS" "SHA256SUMS-$TS.txt" | sha256sum -c - ) \
  || { echo "checksum verification failed; aborting" >&2; exit 3; }

# Keep the current (post-change) state aside before restoring, so rollback is itself reversible.
run mkdir -p "$B/pre-rollback-$NOW"
run tar -czf "$B/pre-rollback-$NOW/claude-home.tar.gz" -C "$HOME" \
  --exclude='.claude/.credentials.json' --exclude='.claude/daemon/control.key' --exclude='.claude/sessions/*.key' .claude
run tar -czf "$B/pre-rollback-$NOW/claude-json.tar.gz" -C "$HOME" .claude.json
run tar -czf "$B/pre-rollback-$NOW/codex-home.tar.gz" -C "$HOME" \
  --exclude='.codex/auth.json' --exclude='.codex/auth.json.lock' --exclude='.codex/auth.lock' \
  --exclude='.codex/packages' --exclude='.codex/.tmp' --exclude='.codex/tmp' .codex

# Restore by extracting over the current tree. Files added after the backup are listed, not deleted.
for pair in "claude-home:.claude" "codex-home:.codex"; do
  name="${pair%%:*}"; dir="${pair##*:}"
  # Paths excluded from the backup on purpose (credentials, caches) are not reported.
  if (( DRY )); then out="$(mktemp)"; else out="$B/pre-rollback-$NOW.$name.added-since-backup.txt"; fi
  LC_ALL=C comm -13 <(tar -tzf "$B/$name-$TS.tar.gz" | sed 's#/$##' | LC_ALL=C sort) \
    <(cd "$HOME" && find "$dir" \( -path '.codex/packages' -o -path '.codex/.tmp' -o -path '.codex/tmp' \) -prune -o -print \
      | grep -vE '^\.claude/(\.credentials\.json|daemon/control\.key|sessions/.*\.key|daemon-auth-.*)$|^\.codex/auth\.(json|json\.lock|lock)$' \
      | LC_ALL=C sort) > "$out" || true
  echo "files added since backup (review manually): $out ($(wc -l < "$out") paths)"
  run tar -xzf "$B/$name-$TS.tar.gz" -C "$HOME"
done
run tar -xzf "$B/claude-json-$TS.tar.gz" -C "$HOME"
echo "rollback complete (dry-run=$DRY). Restart Claude Code and Codex."
