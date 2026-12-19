#!/usr/bin/env bash
# Take one verified, age-encrypted backup of the agent setup in a home, then stop (design v8, DESIGN section 6).
# Usage: tooling/backup-agent-setup.sh --age-identity <file outside the home> [--home <dir>] [--test-age-dir <dir>]
# What: every managed destination that exists (~/.claude, ~/.claude.json, ~/.codex, ~/.config/ak-setup,
#   ~/.config/ak-default), the shell rc files and the Claude Desktop config (~/.config/Claude/*.json).
# How: tar (permissions, symlinks and hard links kept) | zstd | age -> ~/backups/ak-setup/<UTC>/backup.tar.zst.age,
#   plus an encrypted NUL-separated sha256 list. Before it reports success it decrypts the archive into a private
#   work dir and compares it with the live files: names, types, modes, bytes, symlink targets and hard-link groups.
# It never deletes, moves or overwrites anything. It prints (and writes to MOVE-ASIDE.txt and UNDO.txt in the backup
# dir) the exact commands the OWNER runs to move the old managed destinations aside under ~/backups/ak-setup/<UTC>/moved/,
# and the reverse commands for undo. Tools: age, age-keygen, zstd, tar and python3 come from a fixed PATH, must be
# root-owned package files, and age must pass a behavioural encryption check; paths, digests and packages go into
# README.txt. --test-age-dir: age binaries from a dir (behaviour checks on); refused unless the home is not your
# passwd home and holds the marker .ak-setup-test-home.
set -euo pipefail
umask 077
export LC_ALL=C
HOME_ARG="$HOME"; AGE_ARG=""; TESTDIR=""
while (( $# )); do
  case "$1" in
    --home) [[ $# -ge 2 && -n "$2" ]] || { echo "--home needs a directory" >&2; exit 64; }; HOME_ARG="$2"; shift;;
    --age-identity) [[ $# -ge 2 && -n "$2" ]] || { echo "--age-identity needs a file" >&2; exit 64; }; AGE_ARG="$2"; shift;;
    --test-age-dir) [[ $# -ge 2 && -n "$2" ]] || { echo "--test-age-dir needs a dir" >&2; exit 64; }; TESTDIR="$2"; shift;;
    -h|--help) sed -n '2,15p' "$0"; exit 0;;
    *) echo "unknown argument: $1" >&2; exit 64;;
  esac; shift
done
REPO="$(cd "$(dirname "$0")/.." && pwd)"
aks_die() { printf 'backup-agent-setup: %s\n' "$1" >&2; exit "${2:-1}"; }
die() { aks_die "$@"; }
# shellcheck source=tooling/lib/ak-setup-lib.sh
. "$REPO/tooling/lib/ak-setup-lib.sh"
for bin in sha256sum flock find; do command -v "$bin" >/dev/null 2>&1 || die "missing prerequisite: $bin" 69; done
aks_canon_home "$HOME_ARG"
PWHOME="$(realpath "$(getent passwd "$(id -u)" | cut -d: -f6)")"
[[ -n "$AGE_ARG" ]] || die "--age-identity <file outside $H> is required (removable or offline media)" 64
if [[ -n "$TESTDIR" ]]; then
  [[ "$H" != "$PWHOME" && -f "$H/.ak-setup-test-home" ]] || die "--test-age-dir is refused outside a marked test home" 64
  aks_tools testdir "$TESTDIR"
else aks_tools prod; fi
aks_check_identity "$AGE_ARG"
TS="$(date -u +%Y%m%dT%H%M%SZ)"; BK="$H/backups/ak-setup/$TS"; MOVED="$BK/moved"
aks_require_contained backups/ak-setup
aks_require_trusted backups/ak-setup   # R-86: the backup and its owner-run command files live only in dirs you alone can write

# R-92: the lock is taken BEFORE the scope is discovered, so an installer cannot create a managed root in between.
aks_lock
# R-105: only a work dir created by THIS run is ever removed. tmp starts empty (never inherited), is set only after
# mktemp succeeds, and cleanup skips removal while it is empty. There is no fallback path.
tmp=""
cleanup() { local rc=$?; if [[ -n "$tmp" ]]; then aks_rmtree "$tmp" || { echo "backup-agent-setup: could not remove the work dir $tmp (it may hold decrypted files; remove it by hand)" >&2; rc=1; }; fi; aks_unlock; exit "$rc"; }
trap cleanup EXIT
tmp_new="$(mktemp -d "$H/.ak-setup-work.XXXXXX")" && [[ -d "$tmp_new" && ! -L "$tmp_new" ]] || { echo "backup-agent-setup: cannot create a private work dir; nothing was changed" >&2; exit 1; }
tmp="$tmp_new"

# Scope: managed destinations, rc files and Desktop config that exist. Symlinked roots are refused (the move-aside
# commands would move only the link); symlinked rc files are left out with a note.
SCOPE=()
for rel in "${AKS_BASE_MANAGED[@]}" .codex; do
  if [[ -L "$H/$rel" ]]; then die "$rel is a symlink; replace it with the real directory or file first; nothing was changed"; fi
  [[ -e "$H/$rel" ]] && SCOPE+=("$rel")
done
for rel in .bashrc .bash_profile .bash_login .profile .zshrc .zshenv .zprofile .zlogin; do
  if [[ -L "$H/$rel" ]]; then echo "note: $rel is a symlink; not backed up"; elif [[ -f "$H/$rel" ]]; then SCOPE+=("$rel"); fi
done
if [[ -d "$H/.config/Claude" && ! -L "$H/.config/Claude" ]]; then
  while IFS= read -r -d '' f; do
    b="${f#"$H"/}"
    if [[ "$b" =~ $AKS_DESKTOP_RE && -f "$f" && ! -L "$f" ]]; then SCOPE+=("$b"); else echo "note: a Desktop config entry with an unsupported name or type is not backed up"; fi
  done < <(find "$H/.config/Claude" -maxdepth 1 -name '*.json' -print0 | LC_ALL=C sort -z)
fi
(( ${#SCOPE[@]} )) || { echo "nothing to back up: no managed destination, rc file or Desktop config exists in $H"; exit 0; }
aks_require_contained "${SCOPE[@]}" backups/ak-setup
for rel in "${SCOPE[@]}"; do   # only files, directories and symlinks inside directories
  bad="$(cd "$H" && find "./$rel" ! -type f ! -type d ! -type l -print -quit)"
  [[ -z "$bad" ]] || die "$rel holds a special file (FIFO, socket or device); remove it first; nothing was changed"
done
used_kb=$( (cd "$H" && du -sk -- "${SCOPE[@]}" 2>/dev/null || true) | awk '{s+=$1} END{print s+0}')
free_kb=$(df -Pk "$H" | awk 'NR==2{print $4}')
(( free_kb > used_kb * 3 + 10240 )) || die "not enough disk space for the backup and its verification"
if [[ ! -f "$AGE_ID" ]]; then
  mkdir -p "$(dirname "$AGE_ID")"; "$AGE_KEYGEN" -o "$AGE_ID" >/dev/null 2>&1 || die "age-keygen failed"
  chmod 600 "$AGE_ID"; echo "created age identity: $AGE_ID (keep a second copy offline)"
fi
RECIP="$("$AGE_KEYGEN" -y "$AGE_ID")" || die "cannot derive the age recipient from $AGE_ID"
aks_age_selfcheck "$tmp" || die "age failed the behavioural encryption check; nothing was written"

mkdir -p "$H/backups/ak-setup"; mkdir "$BK" || die "backup directory already exists: $BK (retry in a second)"
fail() { rm -rf -- "$BK"; die "$1; the incomplete backup was removed"; }
aks_list_files "$H" "${SCOPE[@]}" > "$tmp/files.sha256"
"$TAR" -C "$H" --numeric-owner -cf - -- "${SCOPE[@]}" | "$ZSTD" -q -T0 | "$AGE" -r "$RECIP" -o "$BK/backup.tar.zst.age" || fail "archive failed"
"$AGE" -r "$RECIP" -o "$BK/files.sha256.age" "$tmp/files.sha256" || fail "encrypting the file list failed"
for f in backup.tar.zst.age files.sha256.age; do [[ "$(head -c 21 "$BK/$f")" == "age-encryption.org/v1" ]] || fail "$f is not age output"; done

# Verify: decrypt, extract (permissions and hard links kept) and compare with the live files.
mkdir "$tmp/x"
"$AGE" -d -i "$AGE_ID" -o "$tmp/list" "$BK/files.sha256.age" && cmp -s "$tmp/list" "$tmp/files.sha256" || fail "the decrypted file list differs"
"$AGE" -d -i "$AGE_ID" "$BK/backup.tar.zst.age" | "$ZSTD" -dq | "$TAR" -C "$tmp/x" --same-permissions --numeric-owner --no-same-owner -xf - \
  || fail "the archive does not decrypt and extract"
why="$(aks_compare "$tmp/x" "$H" "$tmp/list" "${SCOPE[@]}")" || fail "verification failed ($why; a session may be writing: close every Claude and Codex session and retry)"
nfiles="$(tr -cd '\0' < "$tmp/list" | wc -c)"
# R-93: the decrypted copy is removed (read-only directories included) before anything reports success.
aks_rmtree "$tmp/x" && rm -f -- "$tmp/list" || fail "cannot remove the decrypted verification copy in $tmp"
(cd "$BK" && sha256sum backup.tar.zst.age files.sha256.age > SHA256SUMS)

# R-92: move-aside covers exactly the managed roots that were archived and verified; the set must not have changed.
q() { printf '%q' "$1"; }
MOVE=()
for rel in "${AKS_BASE_MANAGED[@]}" .codex; do
  inscope=0; for s in "${SCOPE[@]}"; do [[ "$s" == "$rel" ]] && inscope=1; done
  if (( inscope )); then
    [[ -e "$H/$rel" && ! -L "$H/$rel" ]] || fail "$rel disappeared during the backup"
    MOVE+=("$rel")   # rc and Desktop files stay
  elif [[ -e "$H/$rel" || -L "$H/$rel" ]]; then fail "$rel appeared during the backup and is not in the archive; retry"; fi
done
# R-91: every step of the printed commands stops on its own failure (no && lists, where set -e does not apply).
die_l() { printf '{ echo %s >&2; exit 1; }' "$(q "stopped: $1; nothing after this step was run")"; }
mvl() { # mv -n can exit 0 without moving, so the source must be gone afterwards
  printf 'mv -T -n -- %s %s || %s
' "$(q "$1")" "$(q "$2")" "$(die_l "cannot move $1")"
  printf 'test ! -e %s || %s
' "$(q "$1")" "$(die_l "$1 was not moved ($2 exists)")"
}
mkd() { printf 'mkdir -p -- %s || %s
' "$(q "$1")" "$(die_l "cannot create $1")"; }
{
  echo "set -eu"
  for rel in "${MOVE[@]}"; do
    test ! -e "$MOVED/$rel" || fail "internal: $MOVED/$rel exists"
    echo "test -e $(q "$H/$rel") || $(die_l "$H/$rel is missing")"
    echo "test ! -e $(q "$MOVED/$rel") || $(die_l "$MOVED/$rel already exists")"
  done
  for rel in "${MOVE[@]}"; do mkd "$MOVED/$(dirname "$rel")"; mvl "$H/$rel" "$MOVED/$rel"; done
} > "$BK/MOVE-ASIDE.txt"
{
  echo "set -eu"
  echo "# 0. Preflight: every moved original must be present and every target free; otherwise nothing is relocated."
  for rel in "${MOVE[@]}"; do echo "test -e $(q "$MOVED/$rel") || $(die_l "moved original $MOVED/$rel is missing")"; done
  for rel in "${AKS_BASE_MANAGED[@]}" .codex; do echo "test ! -e $(q "$BK/installed/$rel") || $(die_l "$BK/installed/$rel already exists")"; done
  echo "# 1. Only if the new setup was installed: move it out of the way (it is kept under installed/)."
  for rel in "${AKS_BASE_MANAGED[@]}" .codex; do
    echo "if [ -e $(q "$H/$rel") ]; then"
    mkd "$BK/installed/$(dirname "$rel")" | sed 's/^/  /'; mvl "$H/$rel" "$BK/installed/$rel" | sed 's/^/  /'
    echo "fi"
  done
  echo "# 2. Put the moved originals back."
  for rel in "${MOVE[@]}"; do mvl "$MOVED/$rel" "$H/$rel"; done
} > "$BK/UNDO.txt"
{
  echo "AK-Core agent setup backup $TS (tooling/backup-agent-setup.sh). Verified against the live files: $nfiles files."
  echo "backup.tar.zst.age : tar + zstd of: ${SCOPE[*]} (age-encrypted)"
  echo "files.sha256.age   : sha256 of every file in the archive (encrypted; NUL-separated records)"
  echo "SHA256SUMS         : checksums of the two encrypted files"
  echo "MOVE-ASIDE.txt     : commands that move the old destinations to moved/ (run by the owner)"
  echo "UNDO.txt           : commands that put them back (run by the owner)"
  echo "Age identity (outside the home): $AGE_ID; keep a second copy offline."
  echo "Restore from the archive by hand: age -d -i <identity> backup.tar.zst.age | zstd -d | tar -C <dir> -xpf -"
  echo "Tools used (path, sha256, package):"; printf '%s' "$AKS_TOOL_RECORD" | sed 's/^/  /'
} > "$BK/README.txt"

echo "backup verified: $nfiles files, ${#SCOPE[@]} entries -> $BK/backup.tar.zst.age"
echo
if (( ${#MOVE[@]} == 0 )); then echo "No managed destination exists: run tooling/install-agent-setup.sh directly."; fi
echo "Next (owner): close every Claude Code, Claude Desktop and Codex session, then move the old setup aside"
echo "(managed destinations only; shell rc files and the Desktop config stay in place and are only backed up):"
echo "  bash $(q "$BK/MOVE-ASIDE.txt")   # runs:"; sed 's/^/    /' "$BK/MOVE-ASIDE.txt"
echo
echo "Then install: tooling/install-agent-setup.sh [--with-codex]"
echo "Optional: copy the project memory back from $(q "$MOVED/.claude/projects")/<project>/memory after installing."
echo
echo "Undo (owner; also in $BK/UNDO.txt):"
echo "  bash $(q "$BK/UNDO.txt")   # runs:"; sed 's/^/    /' "$BK/UNDO.txt"
