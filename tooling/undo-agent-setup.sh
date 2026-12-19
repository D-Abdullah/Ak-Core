#!/usr/bin/env bash
# undo-agent-setup.sh — reverse one run of tooling/update-agent-setup.sh, file by file, without losing later changes
# (Codex re-review F-11, round 3 F-03/F-08, round 4 F-03/F-04/F-05/F-09).
# Usage (owner): tooling/undo-agent-setup.sh [--dry-run] [--home <dir>] <backup-timestamp>
#   <backup-timestamp> is the <UTC> of ~/.config/ak-setup/backups/<UTC>/ that the update printed.
# Journal ~/.config/ak-setup/backups/<UTC>.journal, format 2 (first line "ak-setup-journal 2"):
#   "<create|replace>\t<sha256 of the bytes the update wrote>\t<mode>\t<rel>"  written BEFORE the write,
#   "ok\t<rel>"                                                               written AFTER the write succeeded,
#   "end"                                                                     after the last write.
# Only confirmed entries (an entry line directly followed by its own "ok" line) are treated as update writes. An
# unconfirmed entry is never acted on: a file another process created or changed meanwhile is never taken for the
# update's. A torn last line (no newline) is ignored in format 2; in older formats it is reported as unresolved.
# Older journals without a header (Codex round 5 F-02/F-03):
#   - "<op>\t<sha256 after>\t<rel>" (rev 3 updates, written after each successful write): the mode is unknown, so these
#     entries are acted on only with --legacy-ignore-mode (after the owner checked the modes); otherwise CONFLICT;
#   - "<op>\t<sha256>\t<mode>\t<rel>" (round-3 updates, written before each write): confirmed only when "end" is present.
# The whole journal is read and validated before anything changes; a malformed or unsafe entry stops the undo.
# Then, for each entry, newest first:
#   - confirmed, and the live file has exactly the bytes (and mode) the update wrote -> restore it: "replace" copies
#     the backup back atomically; "create" removes the file;
#   - "replace" and the live file already equals the backup (bytes and mode), or "create" and the file is absent
#     -> nothing to do;
#   - anything else -> CONFLICT: left untouched and reported.
# Each restore re-checks bytes, mode and identity (inode) of the live file immediately before the final rename or
# removal: the digest and mode come from one open descriptor, and the path must still name that inode (Codex round 5
# F-01). A change in the instant between that check and the rename cannot be excluded by a shell tool (residual risk).
# Exit: 0 everything restored or already original; 1 failure; 64 usage; 65 refused; 66 conflicts (the other entries
# were restored).
set -uo pipefail
umask 077
export LC_ALL=C
DRY=0; HOME_ARG="$HOME"; TS=""; LEGACY_OK=0
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --legacy-ignore-mode) LEGACY_OK=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    -h|--help) sed -n '2,30p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) [[ -z "$TS" ]] || { echo "one backup timestamp only" >&2; exit 64; }; TS="$1";;
  esac; shift
done
[[ "$TS" =~ ^[0-9]{8}T[0-9]{6}Z$ ]] || { echo "usage: undo-agent-setup.sh [--dry-run] [--home <dir>] <backup-timestamp, e.g. 20261219T002041Z>" >&2; exit 64; }
REPO="$(cd "$(dirname "$0")/.." && pwd)"
aks_die() { printf 'undo-agent-setup: %s\n' "$1" >&2; exit "${2:-1}"; }
# shellcheck source=tooling/lib/ak-setup-lib.sh
. "$REPO/tooling/lib/ak-setup-lib.sh"
for bin in sha256sum cmp stat mktemp flock tail od; do command -v "$bin" >/dev/null 2>&1 || aks_die "missing prerequisite: $bin" 69; done
cd /
aks_canon_home "$HOME_ARG"
B_REL=".config/ak-setup/backups/$TS"; J_REL="$B_REL.journal"
aks_require_contained "$B_REL" "$J_REL"
[[ -d "$H/$B_REL" && -f "$H/$J_REL" && ! -L "$H/$J_REL" ]] || aks_die "no backup with a journal for $TS in $H (updates before CR-SD-09 rev 3 have none)" 65
aks_lock
trap 'aks_unlock' EXIT
sha() { sha256sum < "$1" | cut -d' ' -f1; }
mode() { stat -c %a -- "$1"; }
# 1. Read and validate the complete journal first.
mapfile -t lines < "$H/$J_REL" || aks_die "cannot read the journal" 1
(( ${#lines[@]} > 0 )) || aks_die "the journal is empty; nothing to undo" 65
torn=0
if [[ -s "$H/$J_REL" && "$(tail -c1 -- "$H/$J_REL" | od -An -c | tr -d ' ')" != '\n' ]]; then
  torn=1; unset 'lines[-1]'; lines=("${lines[@]}")
fi
FMT=1; start=0
if [[ "${lines[0]:-}" == "ak-setup-journal 2" ]]; then FMT=2; start=1
elif [[ "${lines[0]:-}" == ak-setup-journal* ]]; then aks_die "unknown journal format: ${lines[0]}" 65
else IFS=$'\t' read -r _ _ f3 f4 _ <<< "${lines[0]:-}"; [[ "$f3" =~ ^[0-7]{3,4}$ && -n "${f4:-}" ]] && FMT=3; fi
pre_conflicts=0
if (( torn )); then
  if (( FMT == 2 )); then echo "note: the journal's last line is incomplete (the update stopped while writing it); ignoring that line"
  else echo "CONFLICT the journal's last line is incomplete; that write may have happened and cannot be identified: check it by hand"
       pre_conflicts=1; fi
fi
complete=0; entries=(); conf=()
n=${#lines[@]}
for (( idx = start; idx < n; idx++ )); do
  l="${lines[$idx]}"
  if [[ "$l" == end ]]; then (( idx == n - 1 )) || aks_die "journal: 'end' is not the last line" 65; complete=1; continue; fi
  if (( FMT == 2 )); then
    if [[ "$l" == ok$'\t'* ]]; then
      r="${l#ok$'\t'}"; k=$(( ${#entries[@]} - 1 ))
      (( k >= 0 )) && [[ "${conf[$k]}" == 0 ]] && IFS=$'\t' read -r _ _ _ prev <<< "${entries[$k]}" && [[ "$r" == "$prev" ]] \
        || aks_die "journal line $((idx + 1)): confirmation does not match the entry before it; nothing was changed" 65
      conf[$k]=1; continue
    fi
    IFS=$'\t' read -r op d m rel extra <<< "$l"
    [[ "$op" =~ ^(create|replace)$ && "$d" =~ ^[0-9a-f]{64}$ && "$m" =~ ^[0-7]{3,4}$ && -n "$rel" && -z "${extra:-}" ]] \
      && aks_contained "$rel" || aks_die "journal line $((idx + 1)) is malformed or names an unsafe path; nothing was changed" 65
    entries+=("$op"$'\t'"$d"$'\t'"$m"$'\t'"$rel"); conf+=(0)
  elif (( FMT == 3 )); then
    IFS=$'\t' read -r op d m rel extra <<< "$l"
    [[ "$op" =~ ^(create|replace)$ && "$d" =~ ^[0-9a-f]{64}$ && "$m" =~ ^[0-7]{3,4}$ && -n "$rel" && -z "${extra:-}" ]] \
      && aks_contained "$rel" || aks_die "journal line $((idx + 1)) is malformed or names an unsafe path; nothing was changed" 65
    entries+=("$op"$'\t'"$d"$'\t'"$m"$'\t'"$rel"); conf+=(P)   # confirmed below only when "end" is present
  else
    IFS=$'\t' read -r op d rel extra <<< "$l"
    [[ "$op" =~ ^(create|replace)$ && "$d" =~ ^[0-9a-f]{64}$ && -n "$rel" && -z "${extra:-}" ]] \
      && aks_contained "$rel" || aks_die "journal line $((idx + 1)) is malformed or names an unsafe path; nothing was changed" 65
    entries+=("$op"$'\t'"$d"$'\t-\t'"$rel"); conf+=(1)   # legacy lines were written after a successful write
  fi
done
if (( FMT == 3 )); then for k in "${!conf[@]}"; do conf[$k]=$complete; done; fi
(( FMT == 1 && LEGACY_OK )) && echo "note: legacy journal (no header): file modes are not checked (--legacy-ignore-mode)"
(( FMT == 1 && ! LEGACY_OK )) && echo "note: legacy journal (no header): modes unknown; entries are reported, not changed (see --legacy-ignore-mode)"
(( complete )) || echo "note: the journal has no 'end' line (the update stopped early); undoing the entries it confirmed"
# 2. Restore, newest first.
ok=0; conflicts=$pre_conflicts; bad=0
is_written() { # is_written <digest> <path> <mode|-> : one descriptor; inode, mode, size and change time are read before
  # and after hashing and must be unchanged, and the path must still show the same values (Codex round 6 F-01)
  local fd s1 s2 sp dg rc=1
  [[ -f "$2" && ! -L "$2" ]] || return 1
  exec {fd}< "$2" || return 1
  s1="$(stat -L -c '%i %a %s %Z.%z' "/dev/fd/$fd" 2>/dev/null)" && dg="$(sha256sum <&"$fd" | cut -d' ' -f1)" \
    && s2="$(stat -L -c '%i %a %s %Z.%z' "/dev/fd/$fd" 2>/dev/null)" && sp="$(stat -c '%i %a %s %Z.%z' -- "$2" 2>/dev/null)" \
    && [[ "$dg" == "$1" && "$s1" == "$s2" && "$s2" == "$sp" ]] \
    && { [[ "$3" == - ]] || [[ "$(cut -d' ' -f2 <<<"$s2")" == "$3" ]]; } && rc=0
  exec {fd}<&-
  return $rc
}
for (( k = ${#entries[@]} - 1; k >= 0; k-- )); do
  IFS=$'\t' read -r op d m rel <<< "${entries[$k]}"
  live="$H/$rel"; src="$H/$B_REL/$rel"
  if [[ "$m" == - ]] && (( ! LEGACY_OK )); then   # round 6 F-02: legacy entries never change anything without the opt-in
    echo "CONFLICT ~/$rel: legacy entry, mode unknown; check its mode, then rerun with --legacy-ignore-mode"; conflicts=$((conflicts+1)); continue
  elif [[ "${conf[$k]}" == 1 ]] && is_written "$d" "$live" "$m"; then :
  elif [[ "$op" == replace && -f "$src" && -f "$live" && ! -L "$live" ]] && cmp -s -- "$src" "$live" \
       && [[ "$(mode "$src")" == "$(mode "$live")" ]]; then
    echo "original ~/$rel (the update did not write it, or it is already restored)"; ok=$((ok+1)); continue
  elif [[ "$op" == create && ! -e "$live" && ! -L "$live" ]]; then
    echo "absent   ~/$rel (the update did not create it, or it is already removed)"; ok=$((ok+1)); continue
  else
    why="differs from what the update wrote (bytes or mode)"; [[ "${conf[$k]}" == 1 ]] || why="the update never confirmed writing it"
    echo "CONFLICT ~/$rel: $why; left as it is"; conflicts=$((conflicts+1)); continue
  fi
  if [[ "$op" == create ]]; then
    if (( DRY )); then echo "remove   ~/$rel (created by the update)"; ok=$((ok+1)); continue; fi
    if is_written "$d" "$live" "$m" && rm -f -- "$live"; then echo "removed  ~/$rel"; ok=$((ok+1)); else echo "FAILED   ~/$rel"; bad=$((bad+1)); fi
    continue
  fi
  [[ -f "$src" && ! -L "$src" ]] || { echo "FAILED   ~/$rel: no backup copy"; bad=$((bad+1)); continue; }
  if (( DRY )); then echo "restore  ~/$rel"; ok=$((ok+1)); continue; fi
  t="$(mktemp "$H/$(dirname "$rel")/.ak-setup-undo.XXXXXX")" || { echo "FAILED   ~/$rel"; bad=$((bad+1)); continue; }
  if cp -p -- "$src" "$t" && is_written "$d" "$live" "$m" && mv -fT -- "$t" "$live" && cmp -s -- "$src" "$live" \
     && [[ "$(mode "$src")" == "$(mode "$live")" ]]; then
    echo "restored ~/$rel"; ok=$((ok+1))
  else rm -f -- "$t"; echo "FAILED   ~/$rel"; bad=$((bad+1)); fi
done
echo "undo-agent-setup: $ok done, $conflicts conflict(s), $bad failure(s)$( (( DRY )) && echo ' (dry run: nothing was changed)')"
(( bad )) && exit 1
(( conflicts )) && exit 66
exit 0
