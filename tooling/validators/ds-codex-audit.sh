#!/usr/bin/env bash
# Codex audit of AK Default in three parts, each a limited review pack (tooling/review/review.mjs, --paths) that the
# review adapter sends.
# Usage: tooling/validators/ds-codex-audit.sh <round-dir> --base <commit> [--not-secret "<file>:<line>=<reason>"]...
#   <commit> is the last commit whose whole tree was reviewed. Files that did not change since then are not sent again.
#   Before it: record the checks of the current commit with "review.mjs check". The packs need a clean tree, so a
#   <round-dir> inside the repository must be ignored by Git or empty, and must not hold a summary of an earlier run.
#   --not-secret goes to "review.mjs pack" for one line that stopped a pack as a possible key.
# Exit 0: each part with a change was read: its stored review answers every standard that static text can judge. That
# is no pass of the release; read the findings.
# Exit 1: a part was refused, failed or not read in full. Exit 2: wrong use, a source file that is in no part, or a
# changed name that cannot be listed.
# <round-dir>/codex/SUMMARY.txt says what each part did and which changed files of the design system no part holds.
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel)" && cd -- "$ROOT" || { echo "not inside the repository" >&2; exit 2; }
D=design/ak-default
R=$D/source/tokens/release.ts
PROMPT=agent-kit/prompts/ds-audit-ak-default.md
# The longest input that the Codex CLI takes, in characters (codex-rs/protocol/src/user_input.rs,
# MAX_USER_INPUT_TEXT_CHARS = 1 << 20, at the tag of the installed CLI, 0.179.0).
LIMIT=1048576
SELF=tooling/validators/ds-codex-audit.sh
# The standards of tooling/review/standards.md that a reviewer of static text may leave open. 7 asks whether the tests
# would fail if the rule were broken: only breaking the rule and running them shows that, and the audit sends no test
# of the gate. All others can be answered from the text, also "not needed".
RUN_ONLY=(7)
usage() { echo 'usage: ds-codex-audit.sh <round-dir> --base <commit> [--not-secret "<file>:<line>=<reason>"]...' >&2; exit 2; }
[[ $# -ge 3 && -n "$1" && "$2" == --base && -n "$3" ]] || usage
ROUND="$1"; REF="$3"; shift 3
EXCEPTIONS=()
while (( $# )); do [[ $# -ge 2 && "$1" == --not-secret && -n "$2" ]] || usage; EXCEPTIONS+=("$2"); shift 2; done
# An earlier summary would be read as the answer of this run, also of one that stops early.
[[ ! -e "$ROUND/codex/SUMMARY.txt" && ! -L "$ROUND/codex/SUMMARY.txt" ]] || { echo "the round folder already holds codex/SUMMARY.txt; take a new folder: $ROUND" >&2; exit 2; }
field() { sed -nE "s/^export const $1: string = '([^']+)';.*/\1/p" "$R"; }
VERSION="$(field VERSION)"; STATUS="$(field RELEASE_STATUS)"
# Both go into the request of a review, so only the known forms pass: one x.y.z version (-dev = in the making), and the pending text or a dated approval with its decision number.
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-dev)?$ ]] || { echo "VERSION in $R is missing, doubled or not x.y.z or x.y.z-dev" >&2; exit 2; }
PENDING='IMPLEMENTED, release candidate, pending owner approval (D-07)'
[[ "$STATUS" == "$PENDING" || "$STATUS" =~ ^APPROVED\ by\ the\ owner\ [0-9]{4}-[0-9]{2}-[0-9]{2}\ \(PD-[0-9]{3}\)$ ]] || { echo "RELEASE_STATUS in $R is missing, doubled or not a known status" >&2; exit 2; }
BASE="$(git rev-parse --verify --quiet "$REF^{commit}")" || { echo "the base is not a commit of this repository: $REF" >&2; exit 2; }
git merge-base --is-ancestor "$BASE" HEAD || { echo "the base is not an ancestor of HEAD: $REF" >&2; exit 2; }
[[ -f "$PROMPT" ]] || { echo "the scope text is missing: $PROMPT" >&2; exit 2; }

# What belongs to a part, as patterns, so that a removed file is reviewed too. "*" also matches "/".
P1=("$D/README.md" "$D/governance/*.md" "$D/source/model.ts" "$D/source/tokens/*" "$D/source/build.ts" "$D/source/checks.ts" "$D/source/check-css.ts" "$D/source/check-exports.ts" "$D/source/check-aliases.ts"
  "$D/source/check-approval.ts" "$D/source/check-motion.ts" "$D/source/check-shipped.ts" "$D/source/theme-check.ts" "$D/source/email.ts" "$D/source/fonts.ts"
  "$D/source/color.ts" "$D/source/viz-solve.ts" "$D/source/docs.ts" "$D/source/docs/*" "$D/source/inventory.ts" "$D/source/inventory/*" "$D/exports/dtcg/ak-default.resolver.json" "$D/exports/expo/theme.ts")
P2=("$D/source/css/*" "$D/source/media-grammar.ts" "$D/qa/run.ts" "$D/qa/gate-*.ts" "$D/qa/card-page.ts" "$D/qa/qa.ts" "$D/qa/theme-pages.ts" "$D/qa/accepted.json" "$D/qa/known-findings.json" "$D/exports/locale/format.ts"
  "$D/foundations/08-locale.md" "$D/qa/package.json" "$D/exports/prompt-digest.txt")
# Not reviewed: path data of the icons and pictures, the tests of the gate (they are run, and are too large for a part), and two tools that show cards to a person
SKIP=("$D/source/icons.ts" "$D/source/illustrations.ts" "$D/qa/negative.test.ts" "$D/qa/behaviour.test.ts" "$D/qa/charts-cases.ts" "$D/qa/content-cases.ts" "$D/qa/look.ts" "$D/qa/show.ts")
# The areas of the numbered list in the scope text, and the files that belong to each.
AREAS=(
  "governance/*.md"
  "source/tokens/* source/model.ts source/build.ts source/check*.ts source/theme-check.ts source/email.ts source/fonts.ts source/color.ts source/viz-solve.ts exports/dtcg/* exports/expo/theme.ts"
  "source/css/* source/media-grammar.ts"
  "qa/run.ts qa/gate-*.ts qa/card-page.ts qa/qa.ts qa/theme-pages.ts qa/accepted.json qa/known-findings.json"
  "platforms/angular/*"
  "platforms/expo/*"
  "exports/locale/format.ts foundations/08-locale.md"
  "qa/package.json platforms/*package.json"
  "README.md foundations/*.md source/docs.ts source/docs/* source/inventory.ts source/inventory/* exports/prompt-digest.txt governance/*.md platforms/*.md"
  "exports/dtcg/*"
)
# The numbers of the areas that the files of a list belong to.
areas_of() {
  local n f found=() patterns
  for n in "${!AREAS[@]}"; do
    read -r -a patterns <<< "${AREAS[$n]}"
    while IFS= read -r f; do
      if matches "${f#"$D"/}" "${patterns[@]}"; then found+=($(( n + 1 ))); break; fi
    done < "$1"
  done
  echo "${found[*]}"
}
matches() { local f="$1" p; shift; for p in "$@"; do [[ "$f" == $p ]] && return 0; done; return 1; }
for f in "$D"/source/*.ts "$D"/qa/*.ts; do # a new file must be given to a part, or be left out on purpose
  matches "$f" "${P1[@]}" "${P2[@]}" "${SKIP[@]}" || { echo "$f is in no part of the audit and not on the skip list of ds-codex-audit.sh" >&2; exit 2; }; done

OUT="$(realpath -m -- "$ROUND")" && mkdir -p "$OUT/codex" || exit 2
# Nothing is written to the round folder before all packs are built, because a pack needs a clean tree.
TMP="$(mktemp -d -t ds-codex-audit.XXXXXX)" || exit 2
trap 'rm -rf "$TMP"' EXIT
git diff --no-renames --name-only -z "$BASE" HEAD > "$TMP/changed" || { echo "git diff failed" >&2; exit 2; }
mapfile -d '' -t CHANGED < "$TMP/changed"

PARTS=(1-claims-tokens 2-css-qa-locale 3-platforms)
declare -A unheld=()
add() { printf '%s\n' "$2" >> "$TMP/$1.paths" || { echo "the list of part $1 could not be written" >&2; exit 2; }; }
# The lists hold one name per line, so a name with a line break or another control character would be read as other names.
for f in ${CHANGED[@]+"${CHANGED[@]}"}; do
  [[ "$f" != *[[:cntrl:]]* ]] || { printf 'a changed file has a control character in its name and cannot be listed: %q\n' "$f" >&2; exit 2; }; done
for f in ${CHANGED[@]+"${CHANGED[@]}"}; do
  if matches "$f" "${P1[@]}"; then add 1-claims-tokens "$f"
  elif matches "$f" "${P2[@]}"; then add 2-css-qa-locale "$f"
  elif [[ "$f" == "$D"/platforms/* && "$f" =~ \.(ts|tsx|json|md)$ && "$f" != *package-lock* ]]; then add 3-platforms "$f"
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

request() { # <part> <areas of the part>
  cat <<EOF
## Request
Audit AK Default $VERSION ($STATUS), commit $(git rev-parse --short HEAD), audit part $1.

You are the only reviewer of this part: set "reviewer" to "Codex" and answer for all ten standards. The split between a reviewer A and a reviewer B in the header of this pack does not apply.
Standard ${RUN_ONLY[*]} needs a run, which you cannot do: mark it not-checked, unless the files themselves answer it. With a standard not-checked the result is could-not-judge, or fix-first when you found a blocker or a major, and never pass.
The files of this part belong to these areas of the numbered list below (areas, not standards): ${2}. The other areas are not needed for this part.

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
declare -A pack=() note=() areas=()
shown=()
failed=0
for name in "${PARTS[@]}"; do
  if [[ ! -s "$TMP/$name.paths" ]]; then note[$name]="nothing changed, not sent"; continue; fi
  areas[$name]="$(areas_of "$TMP/$name.paths")"
  request "$name" "${areas[$name]// /, }" > "$TMP/$name.request"
  # review.mjs refuses an exception that stops nothing in a pack, so each goes to the part that holds its file. One that
  # names no file of a part, such as a line of the request or of a check, goes to every part.
  extra=(); used=()
  for e in ${EXCEPTIONS[@]+"${EXCEPTIONS[@]}"}; do
    here=0; anywhere=0
    while IFS= read -r f; do [[ "$e" != "$f:"* ]] || here=1; done < "$TMP/$name.paths"
    for p in "${PARTS[@]}"; do [[ -f "$TMP/$p.paths" ]] || continue
      while IFS= read -r f; do [[ "$e" != "$f:"* ]] || anywhere=1; done < "$TMP/$p.paths"; done
    if (( here || ! anywhere )); then extra+=(--not-secret "$e"); used+=("$name: ${e//[[:cntrl:]]/ }"); fi
  done
  if ! dir="$(node tooling/review/review.mjs pack --base "$BASE" --request "$TMP/$name.request" --paths "$TMP/$name.paths" ${extra[@]+"${extra[@]}"} 2> "$TMP/$name.err")"; then
    note[$name]="refused, not sent: $(tr '\n' ' ' < "$TMP/$name.err")"; failed=1; continue
  fi
  if ! n="$(size "$TMP/context" "$dir/codex-input.md")"; then note[$name]="refused, not sent: its size could not be read"; failed=1; continue; fi
  n=$(( n + 300 ))
  if (( n > LIMIT )); then
    note[$name]="refused, not sent: $n characters, the Codex CLI takes $LIMIT; split this part"; failed=1; continue
  fi
  pack[$name]="$dir"; note[$name]="$n characters"
  shown+=(${used[@]+"${used[@]}"})
done

export AK_REVIEWS_DIR="$OUT/codex" AK_CODEX_TIMEOUT="${AK_CODEX_TIMEOUT:-2400}"
SUMMARY="$OUT/codex/SUMMARY.txt"
echo "AK Default audit of the files changed since $BASE, at $(git rev-parse HEAD)" > "$SUMMARY"
say() { printf '%s\n' "$1" | tee -a "$SUMMARY"; }
for f in "$PROMPT" "$SELF"; do
  for c in ${CHANGED[@]+"${CHANGED[@]}"}; do
    [[ "$c" != "$f" ]] || say "The change rewrites its own audit: $f changed since the base. Read that change yourself."; done; done
for e in ${shown[@]+"${shown[@]}"}; do say "Shown on purpose (--not-secret), $e"; done
# Reads the stored answer: which standards are open, and whether the part counts as read. A standard is open when it is
# not-checked or missing, and 1 and 2 also when called not needed. An open one is allowed only if it needs a run, and
# "could-not-judge" only when such a one is the reason.
judge() { node -e '
const [file, ...runOnly] = process.argv.slice(1);
const d = JSON.parse(require("fs").readFileSync(file, "utf8"));
const state = (n) => d.coverage.find((c) => c.standard === n)?.state;
const open = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => state(n) !== "checked" && (n <= 2 || state(n) !== "not-needed"));
const bad = open.filter((n) => !runOnly.includes(String(n)));
const read = !bad.length && (d.result === "pass" || d.result === "fix-first" || (d.result === "could-not-judge" && open.length > 0));
const count = (s) => d.findings.filter((f) => f.severity === s).length;
console.log(`result of the reviewer: ${d.result}; findings: ${count("blocker")} blocker, ${count("major")} major, ${count("minor")} minor; open standards: ${open.join(", ") || "none"}`
  + (read ? (open.length ? " (they need a run)" : "") : `; NOT read in full${bad.length ? `, static text can judge ${bad.join(", ")}` : ""}`));
process.exit(read ? 0 : 1);
' "$@" 2>/dev/null; }
covered=" "
for name in "${PARTS[@]}"; do
  if [[ -z "${pack[$name]:-}" ]]; then say "$name ${note[$name]}"; continue; fi
  tooling/agents/run-codex-review.sh pack "${pack[$name]}" > "$OUT/codex/$name.out" 2> "$OUT/codex/$name.err"
  rc=$?
  if (( rc != 0 )); then failed=1; say "$name exit=$rc ${note[$name]}: $(tail -1 "$OUT/codex/$name.err")"; continue; fi
  if answer="$(judge "$(tail -1 "$OUT/codex/$name.out")" "${RUN_ONLY[@]}")"; then covered+="${areas[$name]} "; else failed=1; fi
  say "$name exit=0 ${note[$name]}, ${answer:-the answer is not readable; NOT read in full}"
done
uncovered=()
for n in "${!AREAS[@]}"; do
  [[ "$covered" == *" $(( n + 1 )) "* ]] || uncovered+=("$(sed -nE "s/^$(( n + 1 ))\. ([^:]*):.*/\1/p" "$PROMPT")"); done
if (( ${#uncovered[@]} )); then
  say "Areas of the scope that no part read in this run covers:"; for a in "${uncovered[@]}"; do say "  $a"; done
fi
if [[ -n "$GAPS" ]]; then
  say "Changed files of $D that no part holds, so nobody reviewed them here:"; say "$GAPS"
else
  say "Every changed file of $D is in a part."
fi
say "This summary says what one reviewer read and found. It is no pass of the release."
(( failed == 0 ))
