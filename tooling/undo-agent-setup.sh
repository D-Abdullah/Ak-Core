#!/usr/bin/env bash
# undo-agent-setup.sh — reverse one run of tooling/update-agent-setup.sh, file by file, without losing later changes
# (Codex re-review F-11).
# Usage (owner): tooling/undo-agent-setup.sh [--dry-run] [--home <dir>] <backup-timestamp>
#   <backup-timestamp> is the <UTC> of ~/.config/ak-setup/backups/<UTC>/ that the update printed.
# The update writes ~/.config/ak-setup/backups/<UTC>.journal with one line per operation that succeeded:
#   "<create|replace>\t<sha256 of the file after the update>\t<path relative to the home>".
# For each entry, newest first:
#   - the live file still has the digest the update wrote -> restore it: "replace" copies the backup (bytes and mode)
#     back atomically; "create" removes the file the update created;
#   - anything else (the file changed or disappeared since the update) -> CONFLICT: left untouched and reported.
# Paths are taken from the journal as data and checked with the same containment rules as the installer (no absolute
# paths, no "..", no symlinks). Exit: 0 everything restored; 1 failure; 64 usage; 65 refused; 66 conflicts (the other
# entries were restored).
set -uo pipefail
umask 077
export LC_ALL=C
DRY=0; HOME_ARG="$HOME"; TS=""
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    -h|--help) sed -n '2,15p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) [[ -z "$TS" ]] || { echo "one backup timestamp only" >&2; exit 64; }; TS="$1";;
  esac; shift
done
[[ "$TS" =~ ^[0-9]{8}T[0-9]{6}Z$ ]] || { echo "usage: undo-agent-setup.sh [--dry-run] [--home <dir>] <backup-timestamp, e.g. 20261219T002041Z>" >&2; exit 64; }
REPO="$(cd "$(dirname "$0")/.." && pwd)"
aks_die() { printf 'undo-agent-setup: %s\n' "$1" >&2; exit "${2:-1}"; }
# shellcheck source=tooling/lib/ak-setup-lib.sh
. "$REPO/tooling/lib/ak-setup-lib.sh"
for bin in sha256sum cmp stat mktemp flock tac; do command -v "$bin" >/dev/null 2>&1 || aks_die "missing prerequisite: $bin" 69; done
cd /
aks_canon_home "$HOME_ARG"
B_REL=".config/ak-setup/backups/$TS"; J_REL="$B_REL.journal"
aks_require_contained "$B_REL" "$J_REL"
[[ -d "$H/$B_REL" && -f "$H/$J_REL" && ! -L "$H/$J_REL" ]] || aks_die "no backup with a journal for $TS in $H (updates before CR-SD-09 rev 3 have none)" 65
aks_lock
trap 'aks_unlock' EXIT
sha() { sha256sum < "$1" | cut -d' ' -f1; }
ok=0; conflicts=0; bad=0
while IFS=$'\t' read -r op after rel; do
  [[ -n "$op" ]] || continue
  if [[ ! "$op" =~ ^(create|replace)$ || ! "$after" =~ ^[0-9a-f]{64}$ ]] || ! aks_contained "$rel"; then
    echo "REFUSED  malformed or unsafe journal entry: $op $rel"; bad=$((bad+1)); continue
  fi
  if [[ ! -f "$H/$rel" || -L "$H/$rel" || "$(sha "$H/$rel")" != "$after" ]]; then
    echo "CONFLICT ~/$rel changed after the update; left as it is"; conflicts=$((conflicts+1)); continue
  fi
  if [[ "$op" == create ]]; then
    if (( DRY )); then echo "remove   ~/$rel (created by the update)"; ok=$((ok+1)); continue; fi
    rm -f -- "$H/$rel" && echo "removed  ~/$rel" && ok=$((ok+1)) || { echo "FAILED   ~/$rel"; bad=$((bad+1)); }
    continue
  fi
  src="$H/$B_REL/$rel"
  [[ -f "$src" && ! -L "$src" ]] || { echo "FAILED   ~/$rel: no backup copy"; bad=$((bad+1)); continue; }
  if (( DRY )); then echo "restore  ~/$rel"; ok=$((ok+1)); continue; fi
  t="$(mktemp "$H/$(dirname "$rel")/.ak-setup-undo.XXXXXX")" || { echo "FAILED   ~/$rel"; bad=$((bad+1)); continue; }
  if cp -p -- "$src" "$t" && [[ "$(sha "$H/$rel")" == "$after" ]] && mv -fT -- "$t" "$H/$rel" && cmp -s -- "$src" "$H/$rel"; then
    echo "restored ~/$rel"; ok=$((ok+1))
  else rm -f -- "$t"; echo "FAILED   ~/$rel"; bad=$((bad+1)); fi
done < <(tac -- "$H/$J_REL")
echo "undo-agent-setup: $ok restored, $conflicts conflict(s), $bad failure(s)$( (( DRY )) && echo ' (dry run: nothing was changed)')"
(( bad )) && exit 1
(( conflicts )) && exit 66
exit 0
