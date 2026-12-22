#!/usr/bin/env bash
# Tests of old-backup-checks.sh on made-up folders. It never touches a real backup and uses no key: a stand-in for the
# decryption program checks a checksum line and returns the content. So the real decryption is not tested here.
#   bash ai/prep/evidence/a2/old-backup-checks.test.sh [script under test]
set -uo pipefail
umask 077
export LC_ALL=C
HERE="$(cd -- "$(dirname -- "$0")" && pwd -P)"; SUT="${1:-$HERE/old-backup-checks.sh}"
(( EUID )) || { echo "run this as a normal user: root reads folders without permission" >&2; exit 64; }
W="$(mktemp -d)" && [[ -n "$W" && -d "$W" ]] || { echo "cannot make a temporary folder" >&2; exit 1; }
trap 'chmod -R u+rwX -- "$W"; rm -rf -- "$W"' EXIT
mkdir "$W/bin" && : > "$W/id" || exit 1
cat > "$W/bin/age" <<'STUB'
#!/usr/bin/env bash
out=/dev/stdout; while (( $# )); do case "$1" in -d) shift;; -i) shift 2;; -o) out="$2"; shift 2;; *) in="$1"; shift;; esac; done
if [[ "$(head -n 1 "$in")" != "$(tail -n +2 "$in" | sha256sum)" ]]; then tail -n +2 "$in" | head -c 200 > "$out"; echo "damaged: $in" >&2; exit 1; fi
case "$in" in *tar*) if [[ -n "${LATE:-}" ]]; then sleep 1; echo late > "$LATE"; fi;; esac
tail -n +2 "$in" > "$out"
STUB
chmod 700 "$W/bin/age"; export PATH="$W/bin:$PATH"
seal() { cat > "$W/plain"; { sha256sum < "$W/plain"; cat "$W/plain"; } > "$1"; }
failed=0; n=0
# Every private name holds NAMEMARK; no output may show it, nor the path of the working folder.
fresh() { # a new made-up backup in $B
  n=$((n + 1)); B="$W/b$n"; mkdir -p "$B/moved/NAMEMARK-dir"
  echo one > "$B/moved/NAMEMARK-a"; echo two > "$B/moved/NAMEMARK-dir/NAMEMARK-b"; ln -s NAMEMARK-a "$B/moved/NAMEMARK-link"
  (cd "$B/moved" && find . -type f -printf '%P\0' | sort -z | xargs -0 sha256sum -z) | seal "$B/files.sha256.age"
  (cd "$B/moved" && find . -mindepth 1 -printf '%P\0' | sort -z | tar --null --no-recursion -T - -cf - ) | zstd -q | seal "$B/backup.tar.zst.age"
  (cd "$B" && sha256sum backup.tar.zst.age files.sha256.age > SHA256SUMS)
  INO="$(stat -c %i "$B/moved")" && [[ -s "$B/SHA256SUMS" && -s "$B/backup.tar.zst.age" ]] || { echo "cannot build the made-up backup" >&2; exit 1; }
}
smoke() { printf '#!/usr/bin/env bash\nB=%q\n%s\n' "$B" "$1" > "$W/smoke"; chmod 700 "$W/smoke"; }
# expect <name> <pass|fail> <back|aside>
expect() {
  local out rc why=""
  out="$(AK_CHECK1_CMD="$W/smoke" bash "$SUT" --backup "$B" --identity "$W/id" 2>&1)"; rc=$?
  if [[ "$2" == pass ]]; then [[ $rc == 0 && "$out" == *"TEST MODE: check 1 used a substitute"* ]] || why="exit $rc without success"
  else [[ $rc != 0 && "$out" != *"TEST MODE"* && "$out" != *"ALL THREE"* ]] || why="exit $rc or a success line"; fi
  [[ "$out" != *NAMEMARK* && "$out" != *"$W"* ]] || why="$why; a private name or path is printed"
  if [[ "$3" == back ]]; then [[ "$(stat -c %i "$B/moved" 2>/dev/null)" == "$INO" ]] || why="$why; the original is not back"
  else [[ "$out" == *"NOT BACK"* ]] || why="$why; no warning that the original is aside"; fi
  if [[ -z "$why" ]]; then echo "PASS $1"; else echo "FAIL $1: ${why#; }"; failed=$((failed + 1)); fi
}
fresh; smoke 'exit 0'; expect "clean copy" pass back
fresh; smoke 'echo "NAMEMARK $B" >&2; exit 3'; expect "Codex fails without the copy" fail back
fresh; smoke 'exit 0'; echo x > "$B/moved/NAMEMARK-new"; expect "extra file in the copy" fail back
fresh; smoke 'exit 0'; echo x > "$B/moved/NAMEMARK-a"; expect "changed file in the copy" fail back
fresh; smoke 'exit 0'; ln -sfn elsewhere "$B/moved/NAMEMARK-link"; expect "changed link" fail back
fresh; smoke 'exit 0'; mkfifo "$B/moved/NAMEMARK-pipe"; expect "special file in the copy" fail back
fresh; smoke 'exit 0'; truncate -s -20 "$B/backup.tar.zst.age"; expect "damaged archive" fail back
fresh; smoke 'exit 0'; truncate -s -20 "$B/backup.tar.zst.age"; (cd "$B" && sha256sum backup.tar.zst.age files.sha256.age > SHA256SUMS); expect "damaged archive with a matching checksum" fail back
fresh; smoke 'exit 0'; echo x > "$B/files.sha256.age"; expect "damaged file list" fail back
fresh; smoke 'exit 0'; mkdir "$B/moved/NAMEMARK-shut"; echo x > "$B/moved/NAMEMARK-shut/c"; chmod 000 "$B/moved/NAMEMARK-shut"; expect "folder that cannot be read" fail back
fresh; smoke 'exit 0'; chmod 000 "$B/moved/NAMEMARK-a"; expect "file that cannot be read" fail back
fresh; smoke 'mkdir "$B/moved"; echo one > "$B/moved/NAMEMARK-a"'; expect "a matching part of the copy takes its place during check 1" fail aside
fresh; smoke 'for d in "$B"/moved.away.*; do mv "$d" "$B/taken"; done; mkdir "$B/moved"; echo one > "$B/moved/NAMEMARK-a"'; expect "the original disappears during check 1" fail aside
fresh; smoke 'exit 0'; mkdir "$B/moved.away.1"; expect "an earlier run left a copy aside" fail aside
fresh; smoke 'kill -TERM "$PPID"; sleep 1'; expect "stopped during check 1" fail back
fresh; smoke 'exit 0'; mkdir "$B/moved.away.1"; ln -s "$B" "$W/link$n"; B="$W/link$n"; expect "an earlier run left a copy aside, folder given as a link" fail aside
fresh; smoke 'exit 0'; ln -s "$B" "$W/link$n"; B="$W/link$n"; expect "clean copy, folder given as a link" pass back
fresh; smoke 'mkdir "$B/moved.away.1"'; expect "another copy is aside at the end" fail back
fresh; smoke 'exit 0'; LATE="$B/moved/NAMEMARK-late" expect "a file is added while the archive is read" fail back
fresh; smoke 'exit 0'; LATE="$B/moved/NAMEMARK-a" expect "a file is changed while the archive is read" fail back
fresh; smoke 'exit 0'; TMPDIR="$W/none" expect "no temporary folder" fail back
echo "$n cases, $failed failed"
(( failed == 0 ))
