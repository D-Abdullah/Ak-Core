#!/usr/bin/env bash
# run-codex-review.sh — independent, read-only Codex review of a review pack (AK-CORE.md 23.3; P21).
#   run-codex-review.sh pack <pack-dir>     review a pack of tooling/review/review.mjs
# A review has this one form. The former modes "diff" and "path" are refused.
# Environment: AK_CODEX_TIMEOUT (seconds, default 1800), AK_CODEX_PROFILE (default ak-review),
#              AK_RUNS_DIR (default ai/runs), AK_REVIEWS_DIR (default ai/reviews), CODEX_BIN (default codex).
# Output: the path of the findings JSON on stdout. Exit codes: 0 review stored and valid; 2 usage or refused input;
#         3 Codex failed; 4 output missing or not valid for the pack; 5 missing prerequisite; 124 timeout.
# Isolation: Codex runs in an EMPTY temporary workspace (not the repository), ephemeral (no session files), with sandbox
# read-only, approval "never" and web search disabled on the command line, so the reviewed tree cannot steer the
# reviewer through its own AGENTS.md or .codex/ configuration (reviews of 2026-12-08: INJ-1, R-08). The read-only
# sandbox limits writes, not reads elsewhere on disk (ASSUMPTION: not verified in the docs), so the adapter sends two
# files of a pack under .scratch/ of this repository and no other: codex-input.md as the text and findings.schema.json
# as the shape of the answer. In front of the text stands the trusted context, AGENTS.md as committed on the base that
# the pack names. It reads the pack folder once, into private copies, and sends only what "review.mjs outgoing" accepts:
# the prompt and standards of this repository word for word, its schema byte for byte, and no key anywhere, the context
# included. The material between the markers is not checked beyond that: a folder written by hand can hold any material,
# and can name any commit as its base, so the words of the context are only as good as that choice (an unattended run is
# held to the AGENTS.md of its launch by its approver). What review.mjs puts into a pack is its own rule. The adapter
# never edits, commits or pushes. Logs are written under AK_RUNS_DIR (git-ignored) with the home directory shown as "~".
set -euo pipefail

usage() { sed -n '2,20p' "$0" >&2; exit 2; }
MODE="${1:-}"; [[ -z "$MODE" ]] && usage; shift
case "$MODE" in
  pack) [[ $# -eq 1 ]] || usage;;
  diff|path)
    echo "refused: the mode \"$MODE\" no longer exists. A review has one form, the pack: build it with tooling/review/review.mjs, then run: run-codex-review.sh pack <pack-dir>" >&2
    exit 2;;
  *) usage;;
esac
for bin in git node timeout realpath od; do command -v "$bin" >/dev/null 2>&1 || { echo "missing prerequisite: $bin" >&2; exit 5; }; done
CALLER_DIR="$(pwd)"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
CODEX_BIN="${CODEX_BIN:-codex}"
command -v "$CODEX_BIN" >/dev/null 2>&1 || { echo "missing prerequisite: $CODEX_BIN" >&2; exit 5; }
PROFILE="${AK_CODEX_PROFILE:-ak-review}"
RUNS="$(realpath -m -- "${AK_RUNS_DIR:-ai/runs}")"; REVIEWS="$(realpath -m -- "${AK_REVIEWS_DIR:-ai/reviews}")"
TIMEOUT="${AK_CODEX_TIMEOUT:-1800}"

PACK="$(cd "$CALLER_DIR" && realpath -e -- "$1")" || { echo "not a review pack: $1" >&2; exit 2; }
# Only a folder under .scratch/ of this repository: any other one could hand Codex any file of the machine.
case "$PACK/" in "$ROOT"/.scratch/*) ;; *) echo "refusing a pack outside .scratch/ of this repository: $PACK" >&2; exit 2;; esac
for f in codex-input.md pack.json findings.schema.json; do
  [[ -f "$PACK/$f" && ! -L "$PACK/$f" ]] || { echo "not a review pack: $PACK has no plain file $f" >&2; exit 2; }
done
WS="$(mktemp -d -t ak-review-ws.XXXXXX)"; COPY="$(mktemp -d -t ak-review-copy.XXXXXX)"; INPUT="$(mktemp -t ak-review-in.XXXXXX)"
trap 'rm -rf "$WS" "$COPY" "$INPUT"' EXIT
# The pack folder is read once: what is checked is what is sent, and the answer is judged by the same files.
for f in codex-input.md pack.json findings.schema.json; do cp -- "$PACK/$f" "$COPY/$f"; done
# The check of the answer reads the repository that pack.json names, so it must be this one.
CTX_REF="$(node -e 'const [file, root] = process.argv.slice(1); const p = JSON.parse(require("fs").readFileSync(file, "utf8")); const id = (s) => /^[0-9a-f]{40,64}$/.test(s); if (!id(p.base) || !id(p.head) || p.root !== root) process.exit(1); console.log(p.base)' "$COPY/pack.json" "$ROOT")" \
  || { echo "not a review pack: pack.json does not name a base commit, a head commit and this repository" >&2; exit 2; }
git rev-parse --verify --quiet "$CTX_REF^{commit}" >/dev/null || { echo "the base of the pack is not in this repository" >&2; exit 2; }
[[ -s "$COPY/codex-input.md" ]] || { echo "nothing to review (empty pack input)" >&2; exit 2; }
NONCE="$(od -An -N8 -tx1 /dev/urandom | tr -d ' \n')"

# The AGENTS.md of the base, which the change under review cannot have rewritten. Replace refs are not followed, so
# that the commit that is named is the commit that is read.
context() {
  local ctx
  if ctx="$(git --no-replace-objects cat-file blob "$CTX_REF:AGENTS.md" 2>/dev/null)"; then
    echo "TRUSTED CONTEXT: the project's AGENTS.md as committed on $CTX_REF (use it to judge rule adherence):"
    echo "<<<AGENTS-$NONCE"; printf '%s\n' "$ctx"; echo "AGENTS-$NONCE>>>"
  fi
}
# The input holds the prompt and already marks its untrusted part. One file is checked, and that file is sent.
context > "$COPY/context"
cat -- "$COPY/context" "$COPY/codex-input.md" > "$INPUT"
node "$ROOT/tooling/review/review.mjs" outgoing "$COPY" "$INPUT" "$COPY/findings.schema.json" "$COPY/context" >&2 \
  || { echo "refusing to send this pack; the reason is above" >&2; exit 2; }

mkdir -p "$RUNS" "$REVIEWS"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)-$$"
OUT="$RUNS/codex-review-$STAMP.json"; LOG="$RUNS/codex-review-$STAMP.log"
redact() { sed -e "s#${HOME}#~#g"; }
{
  echo "# run-codex-review $STAMP mode=pack profile=$PROFILE pack=$(basename "$PACK")"
  echo "# head=$(git rev-parse HEAD) codex=$(timeout 20 "$CODEX_BIN" --version 2>/dev/null || echo unknown)"
  echo "# workspace=<empty temp dir> input-sha256=$(sha256sum < "$INPUT" | cut -d' ' -f1)"
} > "$LOG"
set +e
timeout -k 30 "$TIMEOUT" "$CODEX_BIN" exec --ephemeral -p "$PROFILE" -C "$WS" --skip-git-repo-check \
  --sandbox read-only -c approval_policy='"never"' -c web_search='"disabled"' \
  --output-schema "$COPY/findings.schema.json" -o "$OUT" - < "$INPUT" 2>&1 | redact >> "$LOG"
rc=${PIPESTATUS[0]}
set -e
if [[ $rc -eq 124 || $rc -eq 137 ]]; then echo "codex review timed out after ${TIMEOUT}s (log: $LOG)" >&2; exit 124; fi
if [[ $rc -ne 0 ]]; then echo "codex exec failed with exit $rc (log: $LOG)" >&2; exit 3; fi
[[ -s "$OUT" ]] || { echo "no review output (log: $LOG)" >&2; exit 4; }

node "$ROOT/tooling/review/review.mjs" verify "$COPY" "$OUT" >&2 || { echo "review output does not fit the pack (file: $OUT)" >&2; exit 4; }
cp -- "$OUT" "$REVIEWS/"
echo "$OUT"
