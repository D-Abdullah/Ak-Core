#!/usr/bin/env bash
# undo-agent-setup.sh — reverse one run of tooling/update-agent-setup.sh, file by file, without losing later changes
# (Codex re-review F-11, round 3 F-03/F-08).
# Usage (owner): tooling/undo-agent-setup.sh [--dry-run] [--home <dir>] <backup-timestamp>
#   <backup-timestamp> is the <UTC> of ~/.config/ak-setup/backups/<UTC>/ that the update printed.
# The update writes ~/.config/ak-setup/backups/<UTC>.journal BEFORE each write, one line per planned operation:
#   "<create|replace>\t<sha256 of the bytes the update wrote>\t<mode>\t<path relative to the home>", and "end" last.
# The whole journal is read and validated before anything changes; a malformed or unsafe entry stops the undo.
# Then, for each entry, newest first:
#   - the live file has exactly the bytes and mode the update wrote -> restore it: "replace" copies the backup (bytes
#     and mode) back atomically; "create" removes the file the update created;
#   - "replace" and the live file already equals the backup -> the write never happened; nothing to do;
#   - anything else (changed, re-moded or missing since the update) -> CONFLICT: left untouched and reported.
# Exit: 0 everything restored or already original; 1 failure; 64 usage; 65 refused; 66 conflicts (the other entries
# were restored).
set -uo pipefail
umask 077
export LC_ALL=C
DRY=0; HOME_ARG="$HOME"; TS=""
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    -h|--help) sed -n '2,16p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) [[ -z "$TS" ]] || { echo "one backup timestamp only" >&2; exit 64; }; TS="$1";;
  esac; shift
done
[[ "$TS" =~ ^[0-9]{8}T[0-9]{6}Z$ ]] || { echo "usage: undo-agent-setup.sh [--dry-run] [--home <dir>] <backup-timestamp, e.g. 20261219T002041Z>" >&2; exit 64; }
REPO="$(cd "$(dirname "$0")/.." && pwd)"
aks_die() { printf 'undo-agent-setup: %s\n' "$1" >&2; exit "${2:-1}"; }
# shellcheck source=tooling/lib/ak-setup-lib.sh
. "$REPO/tooling/lib/ak-setup-lib.sh"
for bin in sha256sum cmp stat mktemp flock; do command -v "$bin" >/dev/null 2>&1 || aks_die "missing prerequisite: $bin" 69; done
cd /
aks_canon_home "$HOME_ARG"
B_REL=".config/ak-setup/backups/$TS"; J_REL="$B_REL.journal"
aks_require_contained "$B_REL" "$J_REL"
[[ -d "$H/$B_REL" && -f "$H/$J_REL" && ! -L "$H/$J_REL" ]] || aks_die "no backup with a journal for $TS in $H (updates before CR-SD-09 rev 3 have none)" 65
aks_lock
trap 'aks_unlock' EXIT
sha() { sha256sum < "$1" | cut -d' ' -f1; }
# 1. Read and validate the complete journal first (round 3 F-08).
mapfile -t lines < "$H/$J_REL" || aks_die "cannot read the journal" 1
(( ${#lines[@]} > 0 )) || aks_die "the journal is empty; nothing to undo" 65
complete=0; entries=()
for idx in "${!lines[@]}"; do
  l="${lines[$idx]}"
  if [[ "$l" == end ]]; then (( idx == ${#lines[@]} - 1 )) || aks_die "journal: 'end' is not the last line" 65; complete=1; continue; fi
  IFS=$'\t' read -r op d m rel extra <<< "$l"
  [[ "$op" =~ ^(create|replace)$ && "$d" =~ ^[0-9a-f]{64}$ && "$m" =~ ^[0-7]{3,4}$ && -n "$rel" && -z "${extra:-}" ]] \
    && aks_contained "$rel" || aks_die "journal line $((idx + 1)) is malformed or names an unsafe path; nothing was changed" 65
  entries+=("$l")
done
(( complete )) || echo "note: the journal has no 'end' line (the update stopped early); undoing the entries it recorded"
# 2. Restore, newest first.
ok=0; conflicts=0; bad=0
for (( k = ${#entries[@]} - 1; k >= 0; k-- )); do
  IFS=$'\t' read -r op d m rel <<< "${entries[$k]}"
  live="$H/$rel"; src="$H/$B_REL/$rel"
  if [[ -f "$live" && ! -L "$live" && "$(sha "$live")" == "$d" && "$(stat -c %a -- "$live")" == "$m" ]]; then :
  elif [[ "$op" == replace && -f "$src" && -f "$live" && ! -L "$live" ]] && cmp -s -- "$src" "$live" \
       && [[ "$(stat -c %a -- "$src")" == "$(stat -c %a -- "$live")" ]]; then
    echo "original ~/$rel (the update did not write it)"; ok=$((ok+1)); continue
  elif [[ "$op" == create && ! -e "$live" && ! -L "$live" ]]; then
    echo "absent   ~/$rel (the update did not create it)"; ok=$((ok+1)); continue
  else
    echo "CONFLICT ~/$rel differs from what the update wrote (bytes or mode); left as it is"; conflicts=$((conflicts+1)); continue
  fi
  if [[ "$op" == create ]]; then
    if (( DRY )); then echo "remove   ~/$rel (created by the update)"; ok=$((ok+1)); continue; fi
    if rm -f -- "$live"; then echo "removed  ~/$rel"; ok=$((ok+1)); else echo "FAILED   ~/$rel"; bad=$((bad+1)); fi
    continue
  fi
  [[ -f "$src" && ! -L "$src" ]] || { echo "FAILED   ~/$rel: no backup copy"; bad=$((bad+1)); continue; }
  if (( DRY )); then echo "restore  ~/$rel"; ok=$((ok+1)); continue; fi
  t="$(mktemp "$H/$(dirname "$rel")/.ak-setup-undo.XXXXXX")" || { echo "FAILED   ~/$rel"; bad=$((bad+1)); continue; }
  if cp -p -- "$src" "$t" && [[ "$(sha "$live")" == "$d" ]] && mv -fT -- "$t" "$live" && cmp -s -- "$src" "$live"; then
    echo "restored ~/$rel"; ok=$((ok+1))
  else rm -f -- "$t"; echo "FAILED   ~/$rel"; bad=$((bad+1)); fi
done
echo "undo-agent-setup: $ok done, $conflicts conflict(s), $bad failure(s)$( (( DRY )) && echo ' (dry run: nothing was changed)')"
(( bad )) && exit 1
(( conflicts )) && exit 66
exit 0
