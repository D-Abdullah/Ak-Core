#!/usr/bin/env bash
# The three checks of decision-sheet entry 1.1 (PD-050). ONLY THE OWNER RUNS THIS: agents may not read the backup folder.
#   bash ai/prep/evidence/a2/old-backup-checks.sh --backup <~/backups/ak-setup/UTC> --identity <age identity file>
# It prints counts and PASS or FAIL, never file names or contents. It deletes nothing of yours. For check 1 it renames <backup>/moved
# for a moment and always renames it back. Keep the unencrypted copy unless the last line says ALL THREE CHECKS PASSED.
# Test only: AK_CHECK1_CMD replaces the Codex command of check 1; the last line then says TEST MODE.
set -euo pipefail
umask 077
export LC_ALL=C
BK=""; ID=""
while (( $# )); do case "$1" in --backup) BK="${2:-}"; shift 2;; --identity) ID="${2:-}"; shift 2;; *) sed -n '2,6p' "$0"; exit 64;; esac; done
[[ -n "$BK" && -n "$ID" && -d "$BK/moved" && ! -L "$BK/moved" && -f "$ID" ]] || { echo "need --backup with a folder that holds moved/, and --identity" >&2; exit 64; }
for f in backup.tar.zst.age files.sha256.age SHA256SUMS; do [[ -f "$BK/$f" ]] || { echo "missing in the backup: $f" >&2; exit 64; }; done
BK="$(cd -- "$BK" && pwd -P)"; ID="$(realpath -- "$ID")"; REPO="$(cd -- "$(dirname -- "$0")/../../../.." && pwd -P)"
AWAY="$BK/moved.away.$$"; TMP="$(mktemp -d)"
restore() { if [[ -d "$AWAY" ]]; then mv -T -n -- "$AWAY" "$BK/moved" && [[ ! -e "$AWAY" ]] || echo "RENAME IT BACK BY HAND: $AWAY -> $BK/moved" >&2; fi; }
cleanup() { rc=$?; restore; rm -rf -- "$TMP"; exit "$rc"; }
trap cleanup EXIT; trap 'exit 130' INT TERM
fails=0; ok() { echo "PASS  $1"; }; bad() { echo "FAIL  $1"; fails=$((fails + 1)); }

# 1. Nothing depends on the copy: with the folder out of reach, Codex and one adapter review still run.
mv -T -n -- "$BK/moved" "$AWAY"; [[ ! -e "$BK/moved" ]] || { echo "cannot move the copy aside" >&2; exit 1; }
smoke() { if [[ -n "${AK_CHECK1_CMD:-}" ]]; then "$AK_CHECK1_CMD"; else
  codex --version && (cd -- "$REPO" && AK_RUNS_DIR="$TMP/runs" AK_REVIEWS_DIR="$TMP/reviews" AK_CODEX_TIMEOUT=600 tooling/agents/run-codex-review.sh path "Smoke test: is this version file one plain version line?" VERSION); fi; }
if smoke > "$TMP/smoke.log" 2>&1; then ok "1 Codex and one adapter review run without the copy"; else bad "1 Codex or the adapter failed without the copy (last lines below)"; tail -n 5 "$TMP/smoke.log"; fi
restore; [[ -d "$BK/moved" ]] || { echo "the copy is not back in its place" >&2; exit 1; }

# 2 and 3. The archive holds every file of the copy, byte for byte; one file is restored into an empty folder.
(cd -- "$BK" && sha256sum --quiet -c SHA256SUMS) || bad "the encrypted files do not match their own checksums"
age -d -i "$ID" -o "$TMP/list" "$BK/files.sha256.age" || { echo "cannot decrypt the file list" >&2; exit 1; }
cat > "$TMP/check.py" <<'PY'
import hashlib, os, sys, tarfile
moved, listfile, out = sys.argv[1:4]
def digest(f):
    h = hashlib.sha256()
    for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
want = {}
for rec in open(listfile, 'rb').read().split(b'\0'):
    if rec: want[os.fsdecode(rec[66:])] = rec[:64].decode()
copy, links = {}, {}
for root, dirs, files in os.walk(moved):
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
if ! age -d -i "$ID" "$BK/backup.tar.zst.age" | zstd -dq | python3 -I "$TMP/check.py" "$BK/moved" "$TMP/list" "$TMP/empty"; then fails=$((fails + 1)); fi
if (( fails )); then echo "KEEP THE COPY: a check failed"; exit 1; fi
if [[ -n "${AK_CHECK1_CMD:-}" ]]; then echo "TEST MODE: check 1 used a substitute"; else echo "ALL THREE CHECKS PASSED"; fi
