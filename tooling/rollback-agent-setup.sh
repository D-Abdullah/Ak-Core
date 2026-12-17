#!/usr/bin/env bash
# Restore an encrypted backup written by `tooling/install-agent-setup.sh --fresh` (DESIGN section 6 step 10).
# Usage: tooling/rollback-agent-setup.sh [--dry-run] [--home <dir>] --age-identity <file> [--with-rc] <UTC-timestamp>
# Steps: verify SHA256SUMS → decrypt into a 700 work dir under the home (never /tmp) → compare every file hash with the
# encrypted file list → move the current ~/.claude, ~/.claude.json, ~/.codex and every other restored path aside to
# ~/backups/ak-setup/rollback-<now>/ (nothing is deleted) → copy the restored files into place.
# Shell rc files (.bashrc, .zshrc, ...) are restored only with --with-rc (review m-08): they may hold exports the owner
# removed on purpose (remap variables, secrets). Without it they are listed and left as they are.
# Never prints secret values. Test seam: AGE_BIN overrides the age binary.
set -euo pipefail
umask 077
DRY=0; H="$HOME"; AGE_ID=""; TS=""; WITH_RC=0
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-rc) WITH_RC=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; H="$2"; shift;;
    --age-identity) [[ $# -ge 2 && -n "$2" ]] || { echo "--age-identity needs a file" >&2; exit 64; }; AGE_ID="$2"; shift;;
    -h|--help) sed -n '2,10p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) [[ -z "$TS" ]] || { echo "only one timestamp" >&2; exit 64; }; TS="$1";;
  esac; shift
done
[[ -n "$TS" && "$TS" =~ ^[0-9]{8}T[0-9]{6}Z$ ]] || { echo "usage: rollback-agent-setup.sh [--dry-run] [--home <dir>] --age-identity <file> [--with-rc] <YYYYMMDDTHHMMSSZ>" >&2; exit 64; }
[[ "$H" == /* && "$H" != / && -d "$H" ]] || { echo "home must be an existing absolute directory other than /: $H" >&2; exit 64; }
H="$(realpath "$H")"
AGE="${AGE_BIN:-age}"
[[ -n "$AGE_ID" ]] || { echo "--age-identity is required (the identity is kept outside the home; see the backup README.txt)" >&2; exit 64; }
BK="$H/backups/ak-setup/$TS"
for bin in tar zstd sha256sum "$AGE"; do command -v "$bin" >/dev/null 2>&1 || { echo "missing prerequisite: $bin" >&2; exit 69; }; done
[[ -f "$BK/backup.tar.zst.age" && -f "$BK/SHA256SUMS" && -f "$BK/files.sha256.age" ]] || { echo "not a --fresh backup: $BK" >&2; exit 66; }
[[ -f "$AGE_ID" ]] || { echo "age identity not found: $AGE_ID" >&2; exit 66; }

tmp="$(mktemp -d "$H/.ak-setup-rollback.XXXXXX")"; trap 'rm -rf "$tmp"' EXIT
(cd "$BK" && sha256sum -c --quiet SHA256SUMS) || { echo "SHA256SUMS mismatch in $BK; nothing changed" >&2; exit 1; }
"$AGE" -d -i "$AGE_ID" -o "$tmp/files.sha256" "$BK/files.sha256.age"
mkdir "$tmp/r"
"$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | zstd -dq | tar -C "$tmp/r" -xf -
(cd "$tmp/r" && sha256sum -c --quiet "$tmp/files.sha256") >/dev/null 2>&1 || { echo "restored files do not match the recorded hashes; nothing changed" >&2; exit 1; }
RC_RE='^\.(bashrc|bash_profile|bash_login|profile|zshrc|zshenv|zprofile|zlogin)$'
mapfile -t TOP < <(cd "$tmp/r" && find . -mindepth 1 -maxdepth 1 -printf '%P\n' | LC_ALL=C sort)
# ~/.config/Claude/*.json entries are restored file by file; everything else as a whole top-level entry.
ENTRIES=(); SKIPPED_RC=()
for t in "${TOP[@]}"; do
  if [[ "$t" == .config ]]; then
    while IFS= read -r f; do ENTRIES+=("$f"); done < <(cd "$tmp/r" && find .config -type f -printf '%p\n' | sed 's#^\./##' | LC_ALL=C sort)
  elif [[ "$t" =~ $RC_RE ]] && (( ! WITH_RC )); then
    SKIPPED_RC+=("$t")
  else
    ENTRIES+=("$t")
  fi
done
for t in .claude .claude.json .codex .config/ak-setup .config/ak-default; do
  [[ " ${ENTRIES[*]} " == *" $t "* ]] || ENTRIES+=("$t")   # also move aside entries the installer created after the backup
done
# The post-restore hash check covers only the restored entries.
grep -vE "  ($(IFS='|'; echo "${SKIPPED_RC[*]:-__none__}" | sed 's/\./\\./g'))$" "$tmp/files.sha256" > "$tmp/check.sha256" || true
# Fresh, unique aside dir (review N-03): never reuse or merge into an existing directory.
if (( DRY )); then ASIDE="$H/backups/ak-setup/rollback-<UTC>.XXXXXX"
else mkdir -p "$H/backups/ak-setup"; ASIDE="$(mktemp -d "$H/backups/ak-setup/rollback-$(date -u +%Y%m%dT%H%M%SZ).XXXXXX")"; fi
echo "restore $TS into $H (${#ENTRIES[@]} entries); current copies move to $ASIDE"
if (( ${#SKIPPED_RC[@]} )); then
  echo "WARNING: shell rc files in the backup are NOT restored: ${SKIPPED_RC[*]} (use --with-rc to restore them; they may re-add removed exports)"
fi
for e in "${ENTRIES[@]}"; do
  if (( DRY )); then echo "DRY: restore $e"; continue; fi
  if [[ -e "$H/$e" || -L "$H/$e" ]]; then mkdir -p "$ASIDE/$(dirname "$e")"; mv -- "$H/$e" "$ASIDE/$e"; fi
  if [[ -e "$tmp/r/$e" ]]; then mkdir -p "$H/$(dirname "$e")"; cp -a -- "$tmp/r/$e" "$H/$e"; fi
done
(( DRY )) || (cd "$H" && sha256sum -c --quiet "$tmp/check.sha256") || { echo "post-restore hash check failed; previous copies are in $ASIDE" >&2; exit 1; }
echo "done: dry-run=$DRY with-rc=$WITH_RC; restored $TS; previous copies: $( (( DRY )) && echo none || echo "$ASIDE")"
