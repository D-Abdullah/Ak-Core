#!/usr/bin/env bash
# Restore an encrypted backup written by `tooling/install-agent-setup.sh --fresh` (DESIGN section 6 step 10).
# Usage: tooling/rollback-agent-setup.sh [--dry-run] [--home <dir>] --age-identity <file> [--with-rc] <UTC-timestamp>
# Steps: lock (shared with the installer) → identity checks (outside the home, yours, not readable by others) →
# trusted tools → verify SHA256SUMS → decrypt metadata, file list and archive into a 700 work dir under the home →
# the SAME validator the installer ran before its wipe (tooling/lib/ak-setup-lib.sh: versioned scope, complete and
# disjoint metadata, members inside recorded roots, files/dirs/contained symlinks only, exact file list and hashes)
# → save the CURRENT state of everything it will replace or remove as a verified encrypted archive → re-hash →
# quarantine (move) → restore → post-restore hash check → delete the quarantine.
# Managed destinations recorded as absent at backup time are removed. Shell rc files are restored only with --with-rc;
# nothing outside the managed destinations is removed.
# Codex review 3: SHA256SUMS must list exactly the three backup files and is checked without opening anything else
# (R-61); every archive operation uses the resolved tar and keeps permissions and hard links (R-54, R-59); a restore
# destination that did not exist is checked again before the move and is created without clobbering (R-52).
# Test seams: --test-stub-age <dir> / --test-age-dir <dir>, same rules as the installer.
set -euo pipefail
umask 077
export LC_ALL=C
DRY=0; HOME_ARG="$HOME"; AGE_ARG=""; TS=""; WITH_RC=0; STUBDIR=""; TESTDIR=""
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-rc) WITH_RC=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    --age-identity) [[ $# -ge 2 && -n "$2" ]] || { echo "--age-identity needs a file" >&2; exit 64; }; AGE_ARG="$2"; shift;;
    --test-stub-age) [[ $# -ge 2 && -n "$2" ]] || { echo "--test-stub-age needs a dir" >&2; exit 64; }; STUBDIR="$2"; shift;;
    --test-age-dir) [[ $# -ge 2 && -n "$2" ]] || { echo "--test-age-dir needs a dir" >&2; exit 64; }; TESTDIR="$2"; shift;;
    -h|--help) sed -n '2,12p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) [[ -z "$TS" ]] || { echo "only one timestamp" >&2; exit 64; }; TS="$1";;
  esac; shift
done
[[ -n "$TS" && "$TS" =~ ^[0-9]{8}T[0-9]{6}Z$ ]] || { echo "usage: rollback-agent-setup.sh [--dry-run] [--home <dir>] --age-identity <file> [--with-rc] <YYYYMMDDTHHMMSSZ>" >&2; exit 64; }
REPO="$(cd "$(dirname "$0")/.." && pwd)"
aks_die() { echo "rollback: $1" >&2; exit "${2:-1}"; }
die() { aks_die "$@"; }
# shellcheck source=tooling/lib/ak-setup-lib.sh
. "$REPO/tooling/lib/ak-setup-lib.sh"
aks_canon_home "$HOME_ARG"
[[ -n "$AGE_ARG" ]] || die "--age-identity is required (the identity is kept outside the home; see the backup README.txt)" 64
PWHOME="$(realpath "$(getent passwd "$(id -u)" | cut -d: -f6)")"
# shellcheck disable=SC2088  # "~" is display text
tilde() { local p="$1"; [[ "$p" == "$PWHOME"/* ]] && p="~/${p#"$PWHOME"/}"; printf '%s' "$p"; }
STUB=0
if [[ -n "$STUBDIR" || -n "$TESTDIR" ]]; then
  [[ -z "$STUBDIR" || -z "$TESTDIR" ]] || die "use only one test seam" 64
  [[ "$H" != "$PWHOME" ]] || die "test seams are refused for the real home" 64
  [[ -f "$H/.ak-setup-test-home" ]] || die "test seams need the harness marker $H/.ak-setup-test-home" 64
fi
if [[ -n "$STUBDIR" ]]; then aks_tools stub "$STUBDIR"; STUB=1
elif [[ -n "$TESTDIR" ]]; then aks_tools testdir "$TESTDIR"
else aks_tools prod || die "age and age-keygen are required as root-owned package binaries on $AKS_SAFE_PATH" 69; fi
for bin in sha256sum flock; do command -v "$bin" >/dev/null 2>&1 || die "missing prerequisite: $bin" 69; done
aks_check_identity "$AGE_ARG"
[[ -f "$AGE_ID" ]] || die "age identity not found: $AGE_ID" 66
age_header_ok() { (( STUB )) && return 0; [[ "$(head -c 21 "$1")" == "age-encryption.org/v1" ]]; }
BK="$H/backups/ak-setup/$TS"
aks_require_contained "backups/ak-setup/$TS"
[[ -f "$BK/backup.tar.zst.age" && -f "$BK/SHA256SUMS" && -f "$BK/files.sha256.age" ]] || die "not a --fresh backup: $BK" 66
[[ -f "$BK/meta.txt.age" ]] || die "backup has no meta.txt.age (made by an older installer); restore it by hand" 66

QD=""; SUCCESS=0
aks_lock
cleanup() {
  local rc=$?
  rm -rf -- "${tmp:-/nonexistent}"
  if [[ -n "$QD" && -d "$QD" && "$SUCCESS" != 1 ]]; then echo "rollback: the state before this rollback is kept in $QD (moved, not deleted) and in the encrypted aside archive" >&2; fi
  aks_unlock; exit "$rc"
}
trap cleanup EXIT
tmp="$(mktemp -d "$H/.ak-setup-rollback.XXXXXX")"
# R-61: exactly the three expected records, each a regular file in the backup dir; hashes computed here.
[[ -f "$BK/SHA256SUMS" && ! -L "$BK/SHA256SUMS" ]] || die "SHA256SUMS is not a regular file; nothing changed"
[[ "$(LC_ALL=C sed -E 's/^[0-9a-f]{64}  //' "$BK/SHA256SUMS" | LC_ALL=C sort | tr '\n' ' ')" == "backup.tar.zst.age files.sha256.age meta.txt.age " ]] \
  && [[ "$(grep -cE '^[0-9a-f]{64}  (backup\.tar\.zst|files\.sha256|meta\.txt)\.age$' "$BK/SHA256SUMS")" == 3 && "$(wc -l < "$BK/SHA256SUMS")" == 3 ]] \
  || die "SHA256SUMS must list exactly backup.tar.zst.age, files.sha256.age and meta.txt.age; nothing changed"
for f in backup.tar.zst.age files.sha256.age meta.txt.age; do
  [[ -f "$BK/$f" && ! -L "$BK/$f" ]] || die "$f is not a regular file; nothing changed"
  [[ "$(grep -E "  ${f//./\\.}\$" "$BK/SHA256SUMS" | cut -c1-64)" == "$(sha256sum < "$BK/$f" | cut -d' ' -f1)" ]] || die "SHA256SUMS mismatch for $f in $BK; nothing changed"
done
for f in backup.tar.zst.age files.sha256.age meta.txt.age; do age_header_ok "$BK/$f" || die "$f is not age output; nothing changed"; done
"$AGE" -d -i "$AGE_ID" -o "$tmp/files.sha256" "$BK/files.sha256.age" || die "cannot decrypt the file list; nothing changed"
"$AGE" -d -i "$AGE_ID" -o "$tmp/meta.txt" "$BK/meta.txt.age" || die "cannot decrypt the metadata; nothing changed"
"$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | "$ZSTD" -dq > "$tmp/archive.tar" || die "cannot decrypt the archive; nothing changed"
why="$(aks_validate_backup "$tmp/archive.tar" "$tmp/meta.txt" "$tmp/files.sha256" "$tmp/r")" || die "backup rejected: $why; nothing changed"
rm -f "$tmp/archive.tar"
CODEX="$(sed -n 's/^codex //p' "$tmp/meta.txt")"
mapfile -t SCOPE < <(sed -n 's/^scope //p' "$tmp/meta.txt")
mapfile -t ABSENT < <(sed -n 's/^absent //p' "$tmp/meta.txt")
mapfile -t MANAGED < <(aks_managed "$CODEX")

# What to restore and what to remove (R-27): removals only among the managed destinations; rc files only with --with-rc.
RESTORE=(); REMOVE=(); SKIPPED_RC=()
for e in "${SCOPE[@]}"; do
  if [[ "$e" =~ $AKS_RC_RE ]] && (( ! WITH_RC )); then SKIPPED_RC+=("$e"); else RESTORE+=("$e"); fi
done
for e in "${ABSENT[@]}"; do
  printf '%s\n' "${MANAGED[@]}" | grep -qxF -- "$e" || die "internal: absent entry is not managed: $e"
  [[ -e "$H/$e" || -L "$H/$e" ]] && REMOVE+=("$e")
done
aks_require_contained "${RESTORE[@]}" "${REMOVE[@]}" backups/ak-setup
CURRENT=(); for e in "${RESTORE[@]}" "${REMOVE[@]}"; do if [[ -e "$H/$e" || -L "$H/$e" ]]; then CURRENT+=("$e"); fi; done

echo "restore $TS into $(tilde "$H"): ${#RESTORE[@]} entries restored, ${#REMOVE[@]} removed (absent at backup time)$( (( STUB )) && echo '; STUB age: not encrypted' || true)"
if (( ${#SKIPPED_RC[@]} )); then echo "WARNING: shell rc files in the backup are NOT restored: ${SKIPPED_RC[*]} (use --with-rc to restore them)"; fi
if (( DRY )); then
  for e in "${RESTORE[@]}"; do echo "DRY: restore $e"; done
  for e in "${REMOVE[@]}"; do echo "DRY: remove $e (absent at backup time)"; done
  echo "DRY: current state of ${#CURRENT[@]} entries would be saved encrypted first"
  exit 0
fi

# R-17: encrypted, verified copy of the current state before it is replaced or removed.
mkdir -p "$H/backups/ak-setup"
ASIDE="$(mktemp -d "$H/backups/ak-setup/rollback-$(date -u +%Y%m%dT%H%M%SZ).XXXXXX")"
: > "$tmp/cur.sha256"; : > "$tmp/cur.tree"
if (( ${#CURRENT[@]} )); then
  recip="$("$AGE_KEYGEN" -y "$AGE_ID")" || die "cannot derive the age recipient; nothing changed"
  if (( ! STUB )); then aks_age_selfcheck "$tmp" || die "age failed the behavioural encryption check; nothing changed"; fi
  aks_list_files "$H" "${CURRENT[@]}" > "$tmp/cur.sha256"
  aks_hash_tree "$H" "${CURRENT[@]}" > "$tmp/cur.tree"
  "$TAR" -C "$H" --numeric-owner -cf - -- "${CURRENT[@]}" | "$ZSTD" -q | "$AGE" -r "$recip" -o "$ASIDE/current.tar.zst.age" || die "saving the current state failed; nothing changed"
  "$AGE" -r "$recip" -o "$ASIDE/current.sha256.age" "$tmp/cur.sha256"
  for f in current.tar.zst.age current.sha256.age; do age_header_ok "$ASIDE/$f" || { rm -rf -- "$ASIDE"; die "$f is not age output (removed it); nothing changed"; }; done
  mkdir "$tmp/cv"
  "$AGE" -d -i "$AGE_ID" "$ASIDE/current.tar.zst.age" | "$ZSTD" -dq | "$TAR" -C "$tmp/cv" --same-permissions --no-same-owner -xf - || die "cannot verify the saved current state; nothing changed"
  aks_py check "$tmp/cv" "$tmp/cur.sha256" >/dev/null || die "saved current state does not verify; nothing changed"
  rm -rf "$tmp/cv"
  (cd "$ASIDE" && sha256sum current.tar.zst.age current.sha256.age > SHA256SUMS)
fi
# R-28: re-hash, then quarantine (move) instead of deleting; verify what was moved.
aks_require_contained "${RESTORE[@]}" "${REMOVE[@]}"
aks_hash_tree "$H" "${CURRENT[@]}" | cmp -s - "$tmp/cur.tree" || die "files changed after the current state was saved (a session may be open); nothing changed"
# R-52: destinations that did not exist when the current state was saved must still be absent.
in_current() { local c; for c in "${CURRENT[@]}"; do [[ "$c" == "$1" ]] && return 0; done; return 1; }
for e in "${RESTORE[@]}" "${REMOVE[@]}"; do
  if ! in_current "$e" && [[ -e "$H/$e" || -L "$H/$e" ]]; then die "$e appeared after the current state was saved (a session may be open); nothing changed"; fi
done
QD="$(mktemp -d "$H/.ak-setup-quarantine.XXXXXX")"
for e in "${CURRENT[@]}"; do mkdir -p "$QD/$(dirname "$e")"; mv -T -- "$H/$e" "$QD/$e"; done
aks_hash_tree "$QD" "${CURRENT[@]}" | cmp -s - "$tmp/cur.tree" || die "the moved state differs from the saved state (a writer was active)"
put_back() { local e; for e in "${CURRENT[@]}"; do if [[ ! -e "$H/$e" && ! -L "$H/$e" ]]; then mkdir -p "$H/$(dirname "$e")"; mv -T -n -- "$QD/$e" "$H/$e"; fi; done; }
for e in "${RESTORE[@]}"; do
  [[ ! -e "$H/$e" && ! -L "$H/$e" ]] || { put_back; die "$e appeared during the rollback; not overwritten; previous state moved back where possible"; }
done
# Restore by rename from the validated extraction (same file system): modes and hard links are kept (R-59); -n never
# replaces a name that appeared in the meantime, and a source still present afterwards means it was not moved.
for e in "${RESTORE[@]}"; do
  mkdir -p "$H/$(dirname "$e")"; mv -T -n -- "$tmp/r/$e" "$H/$e"
  [[ ! -e "$tmp/r/$e" && ! -L "$tmp/r/$e" ]] || die "$e appeared during the rollback; not overwritten (previous state in $QD)"
done
# Parent directories left empty by removing a destination that did not exist at backup time are removed (R-38).
for e in "${REMOVE[@]}"; do
  d="$(dirname -- "$e")"
  while [[ "$d" != . && "$d" != / ]]; do rmdir -- "$H/$d" 2>/dev/null || break; d="$(dirname -- "$d")"; done
done
why="$(aks_py check "$H" "$tmp/files.sha256" "${SKIPPED_RC[@]}")" || die "post-restore hash check failed: $why"
rm -rf -- "$QD"; SUCCESS=1
echo "done: with-rc=$WITH_RC; restored $TS; previous state: $(tilde "$ASIDE")/current.tar.zst.age (encrypted)"
