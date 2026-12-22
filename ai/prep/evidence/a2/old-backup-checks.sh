#!/usr/bin/env bash
# The three checks of decision-sheet entry 1.1 (PD-050). ONLY THE OWNER RUNS THIS: agents may not read the backup folder.
#   bash ai/prep/evidence/a2/old-backup-checks.sh --backup <~/backups/ak-setup/UTC> --identity <age identity file>
# It prints counts and fixed sentences, never file names, paths or contents. It deletes nothing of yours. For check 1 it renames
# <backup>/moved for a moment and renames it back; it goes on only when the same folder is in its place again. Keep the unencrypted
# copy unless the last line says ALL THREE CHECKS PASSED. Tests: old-backup-checks.test.sh (made-up folders only).
# Test only: AK_CHECK1_CMD replaces the Codex command of check 1; the last line then says TEST MODE.
set -euo pipefail
umask 077
export LC_ALL=C
BK=""; ID=""
while (( $# )); do case "$1" in --backup) BK="${2:-}"; shift 2;; --identity) ID="${2:-}"; shift 2;; *) sed -n '2,7p' "$0"; exit 64;; esac; done
NOTBACK="THE COPY IS NOT BACK IN ITS PLACE. Delete nothing. In the backup folder, look for a folder whose name starts with moved.away and rename it to moved. If a folder named moved is there as well, change nothing and ask first."
[[ -z "$BK" || -z "$(find "$BK" -maxdepth 1 -name 'moved.away.*' -print -quit 2>/dev/null)" ]] || { echo "An earlier run was cut off. $NOTBACK" >&2; exit 1; }
[[ -n "$BK" && -n "$ID" && -d "$BK/moved" && ! -L "$BK/moved" && -f "$ID" ]] || { echo "need --backup with a folder that holds moved/, and --identity" >&2; exit 64; }
for f in backup.tar.zst.age files.sha256.age SHA256SUMS; do [[ -f "$BK/$f" ]] || { echo "missing in the backup: $f" >&2; exit 64; }; done
BK="$(cd -- "$BK" && pwd -P)"; ID="$(realpath -- "$ID")"; REPO="$(cd -- "$(dirname -- "$0")/../../../.." && pwd -P)"
AWAY="$BK/moved.away.$$"; TMP="$(mktemp -d)"
ORIG="$(stat -c %d:%i -- "$BK/moved")"
isback() { [[ -d "$BK/moved" && ! -L "$BK/moved" && ! -e "$AWAY" && "$(stat -c %d:%i -- "$BK/moved" 2>/dev/null)" == "$ORIG" ]]; }
restore() { [[ ! -d "$AWAY" || -e "$BK/moved" || -L "$BK/moved" ]] || mv -T -n -- "$AWAY" "$BK/moved" 2>/dev/null || true; isback; }
cleanup() { rc=$?; restore || { echo "$NOTBACK" >&2; rc=1; }; rm -rf -- "$TMP"; exit "$rc"; }
trap cleanup EXIT; trap 'exit 130' INT TERM HUP
fails=0; ok() { echo "PASS  $1"; }; bad() { echo "FAIL  $1"; fails=$((fails + 1)); }

# 1. Nothing depends on the copy: with the folder out of reach, Codex and one adapter review still run.
mv -T -n -- "$BK/moved" "$AWAY" 2>/dev/null || true; [[ ! -e "$BK/moved" ]] || { echo "cannot move the copy aside" >&2; exit 1; }
smoke() { if [[ -n "${AK_CHECK1_CMD:-}" ]]; then "$AK_CHECK1_CMD"; else
  codex --version && (cd -- "$REPO" && AK_RUNS_DIR="$TMP/runs" AK_REVIEWS_DIR="$TMP/reviews" AK_CODEX_TIMEOUT=600 tooling/agents/run-codex-review.sh path "Smoke test: is this version file one plain version line?" VERSION); fi; }
rc=0; smoke > /dev/null 2>&1 || rc=$?
if (( rc == 0 )); then ok "1 Codex and one adapter review run without the copy"
else bad "1 Codex or the adapter failed without the copy (exit code $rc). Run the same two commands yourself to see the reason"; fi
restore || exit 1   # the exit step prints what to do

# 2 and 3. The archive holds every file of the copy, byte for byte; one file is restored into an empty folder.
(cd -- "$BK" && sha256sum --quiet -c SHA256SUMS) > /dev/null 2>&1 || bad "the encrypted files do not match their own checksums"
age -d -i "$ID" -o "$TMP/list" "$BK/files.sha256.age" 2>/dev/null || { echo "cannot decrypt the file list" >&2; exit 1; }
cat > "$TMP/check.py" <<'PY'
import hashlib, os, sys, tarfile
moved, listfile, out = sys.argv[1:4]
def fixed(kind, *_):   # no traceback: it would print paths
    print('FAIL  2 a folder, a file or the archive could not be read completely'); sys.stdout.flush(); os._exit(1)
sys.excepthook = fixed
def stop(error): raise error   # os.walk hides unreadable folders unless it is told not to
def digest(f):
    h = hashlib.sha256()
    for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
want = {}
for rec in open(listfile, 'rb').read().split(b'\0'):
    if rec: want[os.fsdecode(rec[66:])] = rec[:64].decode()
copy, links = {}, {}
for root, dirs, files in os.walk(moved, onerror=stop):
    for n in files + [d for d in dirs if os.path.islink(os.path.join(root, d))]:
        p = os.path.join(root, n); rel = os.path.relpath(p, moved)
        if os.path.islink(p): links[rel] = os.readlink(p)
        elif os.path.isfile(p): copy[rel] = digest(open(p, 'rb'))
        else: print('FAIL  2 the copy holds a special file'); sys.exit(1)
got, got_links, first = {}, {}, None
with tarfile.open(fileobj=sys.stdin.buffer, mode='r|') as t:   # streamed: nothing but one file is written
    for m in t:
        if m.issym(): got_links[m.name] = m.linkname
        elif m.islnk(): got[m.name] = got.get(m.linkname)
        elif m.isfile():
            data = t.extractfile(m)
            if first is None and m.name in copy and 0 < m.size < 1 << 20:
                first = m.name; raw = data.read(); got[m.name] = hashlib.sha256(raw).hexdigest()
                open(os.path.join(out, 'restored'), 'wb').write(raw)
            else: got[m.name] = digest(data)
notlisted = sum(1 for k, v in copy.items() if want.get(k) != v)
notstored = sum(1 for k, v in copy.items() if got.get(k) != v) + sum(1 for k, v in links.items() if got_links.get(k) != v)
print(f'      files in the copy: {len(copy)}, links: {len(links)}; not in the list with the same checksum: {notlisted}; not in the archive with the same content: {notstored}')
r2 = bool(copy) and not notlisted and not notstored
print(('PASS' if r2 else 'FAIL') + '  2 every file of the copy is in the encrypted list and in the archive')
r3 = first is not None and digest(open(os.path.join(out, 'restored'), 'rb')) == copy[first]
print(('PASS' if r3 else 'FAIL') + '  3 one file restored from the archive equals the copy')
sys.exit(0 if r2 and r3 else 1)
PY
mkdir "$TMP/empty"
if ! age -d -i "$ID" "$BK/backup.tar.zst.age" 2>/dev/null | zstd -dq 2>/dev/null | python3 -I "$TMP/check.py" "$BK/moved" "$TMP/list" "$TMP/empty"; then fails=$((fails + 1)); fi
isback || exit 1
if (( fails )); then echo "KEEP THE COPY: a check failed"; exit 1; fi
if [[ -n "${AK_CHECK1_CMD:-}" ]]; then echo "TEST MODE: check 1 used a substitute"; else echo "ALL THREE CHECKS PASSED"; fi
