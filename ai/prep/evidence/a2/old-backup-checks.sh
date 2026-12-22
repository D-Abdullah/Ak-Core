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
AWAY=""; ORIG=""; TMP=""
exec 3>&2 2>/dev/null; say() { echo "$1" >&3; }   # messages of other programs can hold paths: they are never shown
isback() { [[ -d "$BK/moved" && ! -L "$BK/moved" && ! -e "$AWAY" && "$(stat -c %d:%i -- "$BK/moved")" == "$ORIG" ]]; }
restore() { [[ ! -d "$AWAY" || -e "$BK/moved" || -L "$BK/moved" ]] || mv -T -n -- "$AWAY" "$BK/moved" || true; isback; }
none_aside() { local x; x="$(find "$BK" -maxdepth 1 -name 'moved.away.*' -print -quit)" && [[ -z "$x" ]]; }
cleanup() {
  rc=$?; if [[ -n "$ORIG" ]] && ! restore; then say "$NOTBACK"; rc=1; fi
  [[ -z "$TMP" ]] || rm -rf -- "$TMP"; (( rc == 0 )) || say "KEEP THE COPY: a check failed or did not finish"; exit "$rc"
}
trap cleanup EXIT; trap 'exit 130' INT TERM HUP
[[ -n "$BK" && -n "$ID" && -d "$BK" && -f "$ID" ]] || { say "need --backup with a folder that holds moved/, and --identity"; exit 64; }
BK="$(cd -- "$BK" && pwd -P)"; ID="$(realpath -- "$ID")"; REPO="$(cd -- "$(dirname -- "$0")/../../../.." && pwd -P)"
none_aside || { say "An earlier run was cut off. $NOTBACK"; exit 1; }
[[ -d "$BK/moved" && ! -L "$BK/moved" ]] || { say "the backup folder holds no folder moved/"; exit 64; }
for f in backup.tar.zst.age files.sha256.age SHA256SUMS; do [[ -f "$BK/$f" ]] || { say "missing in the backup: $f"; exit 64; }; done
TMP="$(mktemp -d)" || { say "cannot make a temporary folder"; exit 1; }
AWAY="$BK/moved.away.$$"; ORIG="$(stat -c %d:%i -- "$BK/moved")"
fails=0; ok() { echo "PASS  $1"; }; bad() { echo "FAIL  $1"; fails=$((fails + 1)); }

# 1. Nothing depends on the copy: with the folder out of reach, Codex and one adapter review still run.
mv -T -n -- "$BK/moved" "$AWAY" || true; [[ ! -e "$BK/moved" ]] || { say "cannot move the copy aside"; exit 1; }
smoke() { if [[ -n "${AK_CHECK1_CMD:-}" ]]; then "$AK_CHECK1_CMD"; else
  codex --version && (cd -- "$REPO" && AK_RUNS_DIR="$TMP/runs" AK_REVIEWS_DIR="$TMP/reviews" AK_CODEX_TIMEOUT=600 tooling/agents/run-codex-review.sh path "Smoke test: is this version file one plain version line?" VERSION); fi; }
rc=0; smoke > /dev/null 2>&1 || rc=$?
if (( rc == 0 )); then ok "1 Codex and one adapter review run without the copy"
else bad "1 Codex or the adapter failed without the copy (exit code $rc). Run the same two commands yourself to see the reason"; fi
restore || exit 1   # the exit step prints what to do

# 2 and 3. The archive holds every file of the copy, byte for byte; one file is restored into an empty folder.
(cd -- "$BK" && sha256sum --quiet -c SHA256SUMS) > /dev/null 2>&1 || bad "the encrypted files do not match their own checksums"
age -d -i "$ID" -o "$TMP/list" "$BK/files.sha256.age" || { say "cannot decrypt the file list"; exit 1; }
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
def inventory():
    copy, links = {}, {}
    for root, dirs, files in os.walk(moved, onerror=stop):
        for n in files + [d for d in dirs if os.path.islink(os.path.join(root, d))]:
            p = os.path.join(root, n); rel = os.path.relpath(p, moved)
            if os.path.islink(p): links[rel] = os.readlink(p)
            elif os.path.isfile(p): copy[rel] = digest(open(p, 'rb'))
            else: print('FAIL  2 the copy holds a special file'); sys.exit(1)
    return copy, links
copy, links = inventory()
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
same = inventory() == (copy, links)   # everything is read a second time, after the archive
if not same: print('FAIL  2 the copy changed while it was checked')
sys.exit(0 if r2 and r3 and same else 1)
PY
mkdir "$TMP/empty"
if ! age -d -i "$ID" "$BK/backup.tar.zst.age" | zstd -dq | python3 -I "$TMP/check.py" "$BK/moved" "$TMP/list" "$TMP/empty"; then fails=$((fails + 1)); fi
none_aside && isback || exit 1
(( fails == 0 )) || exit 1   # the exit step says KEEP THE COPY
if [[ -n "${AK_CHECK1_CMD:-}" ]]; then echo "TEST MODE: check 1 used a substitute"; else echo "This holds for the copy as it is now: change nothing in it before you delete it."; echo "ALL THREE CHECKS PASSED"; fi
