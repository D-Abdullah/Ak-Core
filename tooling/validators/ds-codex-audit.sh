#!/usr/bin/env bash
# Codex audit of AK Default in three parts (input size), through the review adapter with the DS audit prompt.
# Usage: tooling/validators/ds-codex-audit.sh <round-dir>   (e.g. ai/prep/evidence/ds-<version>/round-1)
# Exit 1 when a part was not reviewed. The review adapter now takes review packs only and refuses the call below, so
# the audit cannot run until it builds packs; it then exits 1 and SUMMARY.txt holds the refusal.
# The title of each review names the version and the release status of source/tokens/release.ts, so the reviewer judges the right release.
set -uo pipefail
ROOT="$(git rev-parse --show-toplevel)" && cd -- "$ROOT" || { echo "not inside the repository" >&2; exit 2; }
D=design/ak-default
R=$D/source/tokens/release.ts
field() { sed -nE "s/^export const $1: string = '([^']+)';.*/\1/p" "$R"; }
VERSION="$(field VERSION)"; STATUS="$(field RELEASE_STATUS)"
# Both go into the title of a review, so only the known forms pass: one x.y.z version (-dev = in the making), and the pending text or a dated approval with its decision number.
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-dev)?$ ]] || { echo "VERSION in $R is missing, doubled or not x.y.z or x.y.z-dev" >&2; exit 2; }
PENDING='IMPLEMENTED, release candidate, pending owner approval (D-07)'
[[ "$STATUS" == "$PENDING" || "$STATUS" =~ ^APPROVED\ by\ the\ owner\ [0-9]{4}-[0-9]{2}-[0-9]{2}\ \(PD-[0-9]{3}\)$ ]] || { echo "RELEASE_STATUS in $R is missing, doubled or not a known status" >&2; exit 2; }
OUT="$(realpath -m -- "${1:?round dir}")" && mkdir -p "$OUT/codex" || exit 2
export AK_REVIEW_PROMPT=agent-kit/prompts/ds-audit-ak-default.md AK_REVIEWS_DIR="$OUT/codex" AK_CODEX_TIMEOUT="${AK_CODEX_TIMEOUT:-2400}"
failed=0
part() { local name="$1" rc; shift
  tooling/agents/run-codex-review.sh path "AK Default $VERSION ($STATUS), commit $(git rev-parse --short HEAD), audit part $name" "$@" > "$OUT/codex/$name.out" 2> "$OUT/codex/$name.err"
  rc=$?; (( rc == 0 )) || failed=1
  echo "$name exit=$rc $(tail -1 "$OUT/codex/$name.err")" | tee -a "$OUT/codex/SUMMARY.txt"; }
P1=("$D"/README.md "$D"/governance/*.md "$D"/source/model.ts "$D"/source/tokens/* "$D"/source/build.ts "$D"/source/checks.ts "$D"/source/check-css.ts "$D"/source/check-exports.ts "$D"/source/check-aliases.ts
  "$D"/source/check-approval.ts "$D"/source/check-motion.ts "$D"/source/check-shipped.ts "$D"/source/theme-check.ts "$D"/source/email.ts "$D"/source/fonts.ts
  "$D"/source/color.ts "$D"/source/viz-solve.ts "$D"/source/docs.ts "$D"/source/docs/* "$D"/source/inventory.ts "$D"/source/inventory/* "$D"/exports/dtcg/ak-default.resolver.json "$D"/exports/expo/theme.ts)
P2=("$D"/source/css/* "$D"/source/media-grammar.ts "$D"/qa/run.ts "$D"/qa/gate-*.ts "$D"/qa/card-page.ts "$D"/qa/qa.ts "$D"/qa/theme-pages.ts "$D"/qa/accepted.json "$D"/qa/known-findings.json "$D"/exports/locale/format.ts
  "$D"/foundations/08-locale.md "$D"/qa/package.json "$D"/exports/prompt-digest.txt)
# Not reviewed: path data of the icons and pictures, the tests of the gate (they are run, and are too large for a part), and two tools that show cards to a person
SKIP=("$D"/source/icons.ts "$D"/source/illustrations.ts "$D"/qa/negative.test.ts "$D"/qa/behaviour.test.ts "$D"/qa/charts-cases.ts "$D"/qa/content-cases.ts "$D"/qa/look.ts "$D"/qa/show.ts)
for f in "$D"/source/*.ts "$D"/qa/*.ts; do # a new file must be given to a part, or be left out on purpose
  [[ " ${P1[*]} ${P2[*]} ${SKIP[*]} " == *" $f "* ]] || { echo "$f is in no part of the audit and not on the skip list of ds-codex-audit.sh" >&2; exit 2; }; done
: > "$OUT/codex/SUMMARY.txt"
part 1-claims-tokens "${P1[@]}"
part 2-css-qa-locale "${P2[@]}"
part 3-platforms $(git ls-files "$D/platforms" | grep -E '\.(ts|tsx|json|md)$' | grep -v package-lock)
(( failed == 0 ))
