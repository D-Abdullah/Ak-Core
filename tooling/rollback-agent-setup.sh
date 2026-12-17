#!/usr/bin/env bash
# Restore an encrypted backup written by `tooling/install-agent-setup.sh --fresh` (DESIGN section 6 step 10).
# Usage: tooling/rollback-agent-setup.sh [--dry-run] [--home <dir>] --age-identity <file> [--with-rc] <UTC-timestamp>
# Steps: per-home lock (shared with the installer) → verify SHA256SUMS → decrypt meta (scope, absent destinations),
# file list and archive into a 700 work dir under the home (never /tmp) → validate the archive against the versioned
# scope: every entry inside an allowed scope root, only files, directories and contained relative symlinks, regular
# files exactly equal to the encrypted file list (Codex review R-16) → encrypt the CURRENT state of everything it will
# replace or remove into backups/ak-setup/rollback-<UTC>.XXXXXX/current.tar.zst.age and verify it (no plaintext aside
# copies, R-17) → replace scope entries, remove managed destinations that did not exist at backup time (R-01) →
# post-restore hash check.
# Shell rc files are restored only with --with-rc (review m-08); otherwise they are listed and left as they are.
# Test seam: --test-stub-age <dir>, same rules as the installer (non-passwd home with the harness marker only).
set -euo pipefail
umask 077
DRY=0; H="$HOME"; AGE_ID=""; TS=""; WITH_RC=0; STUBDIR=""
while (( $# )); do
  case "$1" in
    --dry-run) DRY=1;;
    --with-rc) WITH_RC=1;;
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; H="$2"; shift;;
    --age-identity) [[ $# -ge 2 && -n "$2" ]] || { echo "--age-identity needs a file" >&2; exit 64; }; AGE_ID="$2"; shift;;
    --test-stub-age) [[ $# -ge 2 && -n "$2" ]] || { echo "--test-stub-age needs a dir" >&2; exit 64; }; STUBDIR="$2"; shift;;
    -h|--help) sed -n '2,13p' "$0"; exit 0;;
    -*) echo "unknown argument: $1" >&2; exit 64;;
    *) [[ -z "$TS" ]] || { echo "only one timestamp" >&2; exit 64; }; TS="$1";;
  esac; shift
done
[[ -n "$TS" && "$TS" =~ ^[0-9]{8}T[0-9]{6}Z$ ]] || { echo "usage: rollback-agent-setup.sh [--dry-run] [--home <dir>] --age-identity <file> [--with-rc] <YYYYMMDDTHHMMSSZ>" >&2; exit 64; }
[[ "$H" == /* && "$H" != / && -d "$H" ]] || { echo "home must be an existing absolute directory other than /: $H" >&2; exit 64; }
H="$(realpath "$H")"
die() { echo "rollback: $1" >&2; exit "${2:-1}"; }
[[ -n "$AGE_ID" ]] || die "--age-identity is required (the identity is kept outside the home; see the backup README.txt)" 64
PWHOME="$(realpath "$(getent passwd "$(id -u)" | cut -d: -f6)")"
STUB=0
if [[ -n "$STUBDIR" ]]; then
  [[ "$H" != "$PWHOME" ]] || die "--test-stub-age is refused for the real home" 64
  [[ -f "$H/.ak-setup-test-home" ]] || die "--test-stub-age needs the harness marker $H/.ak-setup-test-home" 64
  AGE="$STUBDIR/age"; STUB=1
else AGE="$(command -v age || echo age)"; fi
for bin in tar zstd sha256sum flock "$AGE"; do command -v "$bin" >/dev/null 2>&1 || die "missing prerequisite: $bin" 69; done
age_header_ok() { (( STUB )) && return 0; [[ "$(head -c 21 "$1")" == "age-encryption.org/v1" ]]; }
BK="$H/backups/ak-setup/$TS"
[[ -f "$BK/backup.tar.zst.age" && -f "$BK/SHA256SUMS" && -f "$BK/files.sha256.age" ]] || die "not a --fresh backup: $BK" 66
[[ -f "$BK/meta.txt.age" ]] || die "backup has no meta.txt.age (made by an older installer); restore it by hand" 66
[[ -f "$AGE_ID" ]] || die "age identity not found: $AGE_ID" 66

exec 9>"$H/.ak-setup.lock"
flock -n 9 || die "another install or rollback is running for $H"
tmp="$(mktemp -d "$H/.ak-setup-rollback.XXXXXX")"; trap 'rm -rf "$tmp"' EXIT
(cd "$BK" && sha256sum -c --quiet SHA256SUMS) || die "SHA256SUMS mismatch in $BK; nothing changed"
for f in backup.tar.zst.age files.sha256.age meta.txt.age; do age_header_ok "$BK/$f" || die "$f is not age output; nothing changed"; done
"$AGE" -d -i "$AGE_ID" -o "$tmp/files.sha256" "$BK/files.sha256.age"
"$AGE" -d -i "$AGE_ID" -o "$tmp/meta.txt" "$BK/meta.txt.age"
grep -qx 'version 2' "$tmp/meta.txt" || die "unsupported backup metadata version; nothing changed"
CODEX="$(sed -n 's/^codex //p' "$tmp/meta.txt")"

# --- R-16: versioned scope ---
RC_RE='^\.(bashrc|bash_profile|bash_login|profile|zshrc|zshenv|zprofile|zlogin)$'
in_scope_root() { # allowed scope entry (version 2)
  local e="$1"
  case "$e" in
    .claude|.claude.json|.config/ak-setup|.config/ak-default) return 0;;
    .codex) [[ "$CODEX" == 1 ]]; return;;
  esac
  [[ "$e" =~ $RC_RE ]] && return 0
  [[ "$e" =~ ^\.config/Claude/[A-Za-z0-9._-]+\.json$ ]] && return 0
  return 1
}
mapfile -t SCOPE < <(sed -n 's/^scope //p' "$tmp/meta.txt")
mapfile -t ABSENT < <(sed -n 's/^absent //p' "$tmp/meta.txt")
for e in "${SCOPE[@]}" "${ABSENT[@]}"; do
  [[ -n "$e" && "$e" != */../* && "$e" != ../* && "$e" != /* ]] && in_scope_root "$e" || die "backup metadata names an entry outside the allowed scope: $e; nothing changed"
done
under_scope() { local p="$1" s; for s in "${SCOPE[@]}"; do [[ "$p" == "$s" || "$p" == "$s"/* ]] && return 0; done; return 1; }

mkdir "$tmp/r"
"$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | zstd -dq > "$tmp/archive.tar"
# Inspect member names and types before extracting anything.
tar -tvf "$tmp/archive.tar" > "$tmp/members.long" || die "cannot list the archive; nothing changed"
tar -tf "$tmp/archive.tar" > "$tmp/members" || die "cannot list the archive; nothing changed"
while IFS= read -r m; do
  m="${m%/}"
  [[ "$m" != /* && "$m" != ../* && "$m" != */../* && "$m" != .. ]] || die "archive member escapes the home: $m; nothing changed"
  under_scope "$m" || die "archive member outside the recorded scope: $m; nothing changed"
done < "$tmp/members"
cut -c1 "$tmp/members.long" | grep -qv '^[-dl]$' && die "archive holds entries that are not files, directories or symlinks; nothing changed"
tar -C "$tmp/r" --no-same-owner -xf "$tmp/archive.tar" || die "extraction failed; nothing changed"
rm -f "$tmp/archive.tar"
while IFS= read -r -d '' l; do
  tgt="$(readlink "$l")"
  [[ "$tgt" != /* && "$tgt" != ../* && "$tgt" != */../* && "$tgt" != .. ]] || die "symlink with an absolute or escaping target in the backup: ${l#"$tmp/r"/}; nothing changed"
done < <(find "$tmp/r" -type l -print0)
(cd "$tmp/r" && find . -type f -printf '%P\n' | LC_ALL=C sort) > "$tmp/got.list"
sed -E 's/^[0-9a-f]{64}  //' "$tmp/files.sha256" | LC_ALL=C sort > "$tmp/want.list"
diff -q "$tmp/want.list" "$tmp/got.list" >/dev/null || die "archive files differ from the encrypted file list; nothing changed"
(cd "$tmp/r" && sha256sum -c --quiet "$tmp/files.sha256") >/dev/null 2>&1 || die "restored files do not match the recorded hashes; nothing changed"

# What to restore and what to remove.
RESTORE=(); REMOVE=(); SKIPPED_RC=()
for e in "${SCOPE[@]}"; do
  if [[ "$e" =~ $RC_RE ]] && (( ! WITH_RC )); then SKIPPED_RC+=("$e"); else RESTORE+=("$e"); fi
done
for e in "${ABSENT[@]}"; do [[ -e "$H/$e" || -L "$H/$e" ]] && REMOVE+=("$e"); done
safe_dest() { # no symlink among the ancestors of the destination inside the home
  local p="$H/$1"; p="$(dirname "$p")"
  while [[ "$p" != "$H" && "$p" != / ]]; do [[ ! -L "$p" ]] || return 1; p="$(dirname "$p")"; done
}
for e in "${RESTORE[@]}" "${REMOVE[@]}"; do safe_dest "$e" || die "a parent directory of $e is a symlink; nothing changed"; done
CURRENT=(); for e in "${RESTORE[@]}" "${REMOVE[@]}"; do [[ -e "$H/$e" || -L "$H/$e" ]] && CURRENT+=("$e"); done

echo "restore $TS into ${H/#"$PWHOME"/\~}: ${#RESTORE[@]} entries restored, ${#REMOVE[@]} removed (absent at backup time)$( (( STUB )) && echo '; STUB age: not encrypted')"
(( ${#SKIPPED_RC[@]} )) && echo "WARNING: shell rc files in the backup are NOT restored: ${SKIPPED_RC[*]} (use --with-rc to restore them)"
if (( DRY )); then
  for e in "${RESTORE[@]}"; do echo "DRY: restore $e"; done
  for e in "${REMOVE[@]}"; do echo "DRY: remove $e (absent at backup time)"; done
  echo "DRY: current state of ${#CURRENT[@]} entries would be saved encrypted first"
  exit 0
fi

# R-17: encrypted, verified copy of the current state before it is replaced or removed.
mkdir -p "$H/backups/ak-setup"
ASIDE="$(mktemp -d "$H/backups/ak-setup/rollback-$(date -u +%Y%m%dT%H%M%SZ).XXXXXX")"
if (( ${#CURRENT[@]} )); then
  AGE_KEYGEN="${STUBDIR:+$STUBDIR/age-keygen}"; AGE_KEYGEN="${AGE_KEYGEN:-$(command -v age-keygen || echo age-keygen)}"
  recip="$("$AGE_KEYGEN" -y "$AGE_ID")" || die "cannot derive the age recipient; nothing changed"
  (cd "$H" && find "${CURRENT[@]}" -type f -print0 | sort -z | xargs -0 -r sha256sum) > "$tmp/cur.sha256"
  tar -C "$H" -cf - "${CURRENT[@]}" | zstd -q | "$AGE" -r "$recip" -o "$ASIDE/current.tar.zst.age" || die "saving the current state failed; nothing changed"
  "$AGE" -r "$recip" -o "$ASIDE/current.sha256.age" "$tmp/cur.sha256"
  for f in current.tar.zst.age current.sha256.age; do age_header_ok "$ASIDE/$f" || { rm -rf -- "$ASIDE"; die "$f is not age output (removed it); nothing changed"; }; done
  mkdir "$tmp/cv"
  "$AGE" -d -i "$AGE_ID" "$ASIDE/current.tar.zst.age" | zstd -dq | tar -C "$tmp/cv" -xf - || die "cannot verify the saved current state; nothing changed"
  (cd "$tmp/cv" && sha256sum -c --quiet "$tmp/cur.sha256") >/dev/null 2>&1 || die "saved current state does not verify; nothing changed"
  rm -rf "$tmp/cv"
  (cd "$ASIDE" && sha256sum current.tar.zst.age current.sha256.age > SHA256SUMS)
fi
for e in "${CURRENT[@]}"; do rm -rf -- "${H:?}/$e"; done
for e in "${RESTORE[@]}"; do
  if [[ -e "$tmp/r/$e" || -L "$tmp/r/$e" ]]; then mkdir -p "$H/$(dirname "$e")"; cp -a -- "$tmp/r/$e" "$H/$e"; fi
done
grep -vE "  ($(IFS='|'; echo "${SKIPPED_RC[*]:-__none__}" | sed 's/\./\\./g'))$" "$tmp/files.sha256" > "$tmp/check.sha256" || true
(cd "$H" && sha256sum -c --quiet "$tmp/check.sha256") || die "post-restore hash check failed; the previous state is in ${ASIDE/#"$PWHOME"/\~} (encrypted)"
echo "done: with-rc=$WITH_RC; restored $TS; previous state: ${ASIDE/#"$PWHOME"/\~}/current.tar.zst.age (encrypted)"
