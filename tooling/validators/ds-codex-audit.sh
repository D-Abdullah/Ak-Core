#!/usr/bin/env bash
# Codex audit of AK Default in three parts (input size), through the review adapter with the DS audit prompt.
# Usage: tooling/validators/ds-codex-audit.sh <round-dir>   (e.g. ai/prep/evidence/ds-<version>/round-1)
# The title of each review names the version and the release status of source/model.ts, so the reviewer judges the right release.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)"
OUT="$(realpath -m -- "${1:?round dir}")"; mkdir -p "$OUT/codex"
export AK_REVIEW_PROMPT=prompts/ds-audit-ak-default.md AK_REVIEWS_DIR="$OUT/codex" AK_CODEX_TIMEOUT="${AK_CODEX_TIMEOUT:-2400}"
D=design/ak-default
field() { sed -nE "s/^export const $1: string = '([^']+)';.*/\1/p" "$D/source/model.ts"; }
VERSION="$(field VERSION)"; STATUS="$(field RELEASE_STATUS)"
[[ -n "$VERSION" && -n "$STATUS" ]] || { echo "VERSION or RELEASE_STATUS not found in $D/source/model.ts" >&2; exit 2; }
part() { local name="$1"; shift
  tooling/agents/run-codex-review.sh path "AK Default $VERSION ($STATUS), commit $(git rev-parse --short HEAD), audit part $name" "$@" > "$OUT/codex/$name.out" 2> "$OUT/codex/$name.err"
  echo "$name exit=$? $(tail -1 "$OUT/codex/$name.err")" | tee -a "$OUT/codex/SUMMARY.txt"; }
: > "$OUT/codex/SUMMARY.txt"
part 1-claims-tokens $D/README.md $D/governance/*.md $D/source/model.ts $D/source/build.ts $D/source/checks.ts \
  $D/source/color.ts $D/source/docs.ts $D/source/inventory.ts $D/exports/dtcg/ak-default.resolver.json $D/exports/expo/theme.ts
part 2-css-qa-locale $D/source/components.css $D/qa/run.ts $D/qa/accepted.json $D/exports/locale/format.ts \
  $D/foundations/08-locale.md $D/qa/package.json $D/exports/prompt-digest.txt
part 3-platforms $(git ls-files "$D/platforms" | grep -E '\.(ts|tsx|json|md)$' | grep -v package-lock)
