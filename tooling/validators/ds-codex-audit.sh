#!/usr/bin/env bash
# Codex audit of AK Default in three parts, each a limited review pack (tooling/review/review.mjs, --paths) that the
# review adapter sends.
# Usage: tooling/validators/ds-codex-audit.sh <round-dir> --base <commit>
#   <commit> is the last commit whose whole tree was reviewed. Files that did not change since then are not sent again.
#   Before it: record the checks of the current commit with "review.mjs check". The packs need a clean tree, so a
#   <round-dir> inside the repository must be ignored by Git or empty.
# Exit 0: each part with a change has a stored review that could judge it (which is not yet a pass; read the findings).
# Exit 1: a part was refused, failed or could not be judged. Exit 2: wrong use, or a source file that is in no part.
# <round-dir>/codex/SUMMARY.txt says what each part did and which changed files of the design system no part holds.
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel)" && cd -- "$ROOT" || { echo "not inside the repository" >&2; exit 2; }
D=design/ak-default
R=$D/source/tokens/release.ts
PROMPT=agent-kit/prompts/ds-audit-ak-default.md
# The longest input that the Codex CLI takes, in characters (codex-rs/protocol/src/user_input.rs,
# MAX_USER_INPUT_TEXT_CHARS = 1 << 20, at the tag of the installed CLI, 0.179.0).
LIMIT=1048576
usage() { echo "usage: ds-codex-audit.sh <round-dir> --base <commit>" >&2; exit 2; }
[[ $# -eq 3 && -n "$1" && "$2" == --base && -n "$3" ]] || usage
field() { sed -nE "s/^export const $1: string = '([^']+)';.*/\1/p" "$R"; }
VERSION="$(field VERSION)"; STATUS="$(field RELEASE_STATUS)"
# Both go into the request of a review, so only the known forms pass: one x.y.z version (-dev = in the making), and the pending text or a dated approval with its decision number.
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-dev)?$ ]] || { echo "VERSION in $R is missing, doubled or not x.y.z or x.y.z-dev" >&2; exit 2; }
PENDING='IMPLEMENTED, release candidate, pending owner approval (D-07)'
[[ "$STATUS" == "$PENDING" || "$STATUS" =~ ^APPROVED\ by\ the\ owner\ [0-9]{4}-[0-9]{2}-[0-9]{2}\ \(PD-[0-9]{3}\)$ ]] || { echo "RELEASE_STATUS in $R is missing, doubled or not a known status" >&2; exit 2; }
BASE="$(git rev-parse --verify --quiet "$3^{commit}")" || { echo "the base is not a commit of this repository: $3" >&2; exit 2; }
git merge-base --is-ancestor "$BASE" HEAD || { echo "the base is not an ancestor of HEAD: $3" >&2; exit 2; }
[[ -f "$PROMPT" ]] || { echo "the scope text is missing: $PROMPT" >&2; exit 2; }

# What belongs to a part, as patterns, so that a removed file is reviewed too. "*" also matches "/".
P1=("$D/README.md" "$D/governance/*.md" "$D/source/model.ts" "$D/source/tokens/*" "$D/source/build.ts" "$D/source/checks.ts" "$D/source/check-css.ts" "$D/source/check-exports.ts" "$D/source/check-aliases.ts"
  "$D/source/check-approval.ts" "$D/source/check-motion.ts" "$D/source/check-shipped.ts" "$D/source/theme-check.ts" "$D/source/email.ts" "$D/source/fonts.ts"
  "$D/source/color.ts" "$D/source/viz-solve.ts" "$D/source/docs.ts" "$D/source/docs/*" "$D/source/inventory.ts" "$D/source/inventory/*" "$D/exports/dtcg/ak-default.resolver.json" "$D/exports/expo/theme.ts")
P2=("$D/source/css/*" "$D/source/media-grammar.ts" "$D/qa/run.ts" "$D/qa/gate-*.ts" "$D/qa/card-page.ts" "$D/qa/qa.ts" "$D/qa/theme-pages.ts" "$D/qa/accepted.json" "$D/qa/known-findings.json" "$D/exports/locale/format.ts"
  "$D/foundations/08-locale.md" "$D/qa/package.json" "$D/exports/prompt-digest.txt")
# Not reviewed: path data of the icons and pictures, the tests of the gate (they are run, and are too large for a part), and two tools that show cards to a person
SKIP=("$D/source/icons.ts" "$D/source/illustrations.ts" "$D/qa/negative.test.ts" "$D/qa/behaviour.test.ts" "$D/qa/charts-cases.ts" "$D/qa/content-cases.ts" "$D/qa/look.ts" "$D/qa/show.ts")
matches() { local f="$1" p; shift; for p in "$@"; do [[ "$f" == $p ]] && return 0; done; return 1; }
for f in "$D"/source/*.ts "$D"/qa/*.ts; do # a new file must be given to a part, or be left out on purpose
  matches "$f" "${P1[@]}" "${P2[@]}" "${SKIP[@]}" || { echo "$f is in no part of the audit and not on the skip list of ds-codex-audit.sh" >&2; exit 2; }; done

OUT="$(realpath -m -- "$1")" && mkdir -p "$OUT/codex" || exit 2
# Nothing is written to the round folder before all packs are built, because a pack needs a clean tree.
TMP="$(mktemp -d -t ds-codex-audit.XXXXXX)" || exit 2
trap 'rm -rf "$TMP"' EXIT
git diff --no-renames --name-only -z "$BASE" HEAD > "$TMP/changed" || { echo "git diff failed" >&2; exit 2; }
mapfile -d '' -t CHANGED < "$TMP/changed"

PARTS=(1-claims-tokens 2-css-qa-locale 3-platforms)
declare -A unheld=()
for f in ${CHANGED[@]+"${CHANGED[@]}"}; do
  if matches "$f" "${P1[@]}"; then printf '%s\n' "$f" >> "$TMP/1-claims-tokens.paths"
  elif matches "$f" "${P2[@]}"; then printf '%s\n' "$f" >> "$TMP/2-css-qa-locale.paths"
  elif [[ "$f" == "$D"/platforms/* && "$f" =~ \.(ts|tsx|json|md)$ && "$f" != *package-lock* ]]; then printf '%s\n' "$f" >> "$TMP/3-platforms.paths"
  elif [[ "$f" == "$D"/* ]]; then
    IFS=/ read -r -a seg <<< "${f#"$D"/}"
    if (( ${#seg[@]} == 1 )); then folder=.
    elif (( ${#seg[@]} == 2 )) || [[ "${seg[0]}" == components ]]; then folder="${seg[0]}"
    else folder="${seg[0]}/${seg[1]}"; fi
    unheld[$folder]=$(( ${unheld[$folder]:-0} + 1 ))
  fi
done
GAPS="$(for k in "${!unheld[@]}"; do echo "  $k: ${unheld[$k]}"; done | LC_ALL=C sort)"

# The adapter puts the AGENTS.md of the base in front of the input; 300 covers the lines around it.
size() { node -e 'const fs = require("fs"); console.log(process.argv.slice(1).reduce((n, f) => n + [...fs.readFileSync(f, "utf8")].length, 0))' "$@"; }
git show "$BASE:AGENTS.md" > "$TMP/context" 2>/dev/null || : > "$TMP/context"

request() { # <part>
  cat <<EOF
## Request
Audit AK Default $VERSION ($STATUS), commit $(git rev-parse --short HEAD), audit part $1.

$(cat "$PROMPT")
## Done when
Each changed file of this part has been judged against the areas above that fit it.
## Applies
The documents of design/ak-default/governance/ and AK-CORE.md 14.x.
## How to run
none: a static audit of source files; nothing can be run by the reviewer
## Test users and sample data
none: a design system has no users and this audit needs no data
## Known gaps
Files that did not change since $BASE were reviewed before and are not here. Changed files of the design system that no part of this audit holds, by folder:
${GAPS:-  none}
## Pictures
not needed: this audit reads source files only and judges no rendered page
EOF
}

# First every pack, then every call: the calls write into the round folder, which would leave the tree unclean.
declare -A pack=() note=()
failed=0
for name in "${PARTS[@]}"; do
  if [[ ! -s "$TMP/$name.paths" ]]; then note[$name]="nothing changed, not sent"; continue; fi
  request "$name" > "$TMP/$name.request"
  if ! dir="$(node tooling/review/review.mjs pack --base "$BASE" --request "$TMP/$name.request" --paths "$TMP/$name.paths" 2> "$TMP/$name.err")"; then
    note[$name]="refused, not sent: $(tr '\n' ' ' < "$TMP/$name.err")"; failed=1; continue
  fi
  if ! n="$(size "$TMP/context" "$dir/codex-input.md")"; then note[$name]="refused, not sent: its size could not be read"; failed=1; continue; fi
  n=$(( n + 300 ))
  if (( n > LIMIT )); then
    note[$name]="refused, not sent: $n characters, the Codex CLI takes $LIMIT; split this part"; failed=1; continue
  fi
  pack[$name]="$dir"; note[$name]="$n characters"
done

export AK_REVIEWS_DIR="$OUT/codex" AK_CODEX_TIMEOUT="${AK_CODEX_TIMEOUT:-2400}"
SUMMARY="$OUT/codex/SUMMARY.txt"
echo "AK Default audit of the files changed since $BASE, at $(git rev-parse HEAD)" > "$SUMMARY"
say() { echo "$1" | tee -a "$SUMMARY"; }
for name in "${PARTS[@]}"; do
  if [[ -z "${pack[$name]:-}" ]]; then say "$name ${note[$name]}"; continue; fi
  tooling/agents/run-codex-review.sh pack "${pack[$name]}" > "$OUT/codex/$name.out" 2> "$OUT/codex/$name.err"
  rc=$?
  if (( rc != 0 )); then failed=1; say "$name exit=$rc ${note[$name]}: $(tail -1 "$OUT/codex/$name.err")"; continue; fi
  result="$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).result)' "$(tail -1 "$OUT/codex/$name.out")" 2>/dev/null)"
  [[ "$result" == pass || "$result" == fix-first ]] || failed=1
  say "$name exit=0 ${note[$name]}, result of the reviewer: ${result:-not readable}"
done
if [[ -n "$GAPS" ]]; then
  say "Changed files of $D that no part holds, so nobody reviewed them here:"; say "$GAPS"
else
  say "Every changed file of $D is in a part."
fi
(( failed == 0 ))
