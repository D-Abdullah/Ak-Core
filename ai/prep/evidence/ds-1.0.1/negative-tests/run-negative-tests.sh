#!/usr/bin/env bash
# AK Default 1.0.1 — negative tests of the build gates and QA-runner checks. Copy of the 1.0.0 set (ai/prep/evidence/ds-1.0.0/negative-tests/, unchanged) plus
# K1–K3 (K-01, interactive roles), C1–C3 (K-02 and K-04, copy gate exceptions and "reserve") and the matching lint cases.
# Each mutation in mutations/*.diff breaks one thing on purpose; the matching check must fire. A test PASSES when the mutated copy fails
# the way the table below expects (and the unmutated baseline of the same pages has 0 findings).
# Usage: run-negative-tests.sh <design/ak-default dir> <output dir> [old-ref]
#   The tree must have qa/node_modules installed (npm ci) and Playwright chromium. Every test runs in its own temp copy; the tree is not changed.
#   old-ref (optional, e.g. ak-default-v1.0.0): also run K1–K3 with that runner and C1, C3 with that build gate, to show the old version missed them.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; T0="$(realpath "${1:?design/ak-default dir}")"; OUT="$(realpath -m "${2:?output dir}")"; OLD="${3:-}"
mkdir -p "$OUT"; : > "$OUT/SUMMARY.txt"; fail=0
echo "# negative tests $(date -u +%FT%TZ) tree=$T0 node=$(node --version)" | tee -a "$OUT/SUMMARY.txt"
copy() { local d; d="$(mktemp -d)"; rsync -a --exclude node_modules --exclude qa/results "$T0/" "$d/"; ln -s "$T0/qa/node_modules" "$d/qa/node_modules"; echo "$d"; }
# id | kind (build = build must fail; qa = build passes, the runner must report) | runner args | pattern expected in the build output or qa/results/latest.json
TESTS=(
"M1-forced-list-substring|build||\.ak-cal__day is reset with all: unset but has no forced-colours :focus-visible outline"
"M2-forced-rule-no-outline|build||has no forced-colours :focus-visible outline"
"M3-own-focus-rule-substring|build||\.ak-cal__day is reset with all: unset but has no :focus-visible rule of its own"
"M4-own-focus-rule-in-media|build||\.ak-cal__day is reset with all: unset but has no :focus-visible rule of its own"
"D2-domain-term-in-card-round2|build||source/previews/Card\.html\.tpl:7: domain term \"wedding\""
"N1-coarse-not-emulated|qa|--only Button --modes light --densities default,touch|\"rule\": \"coarse-pointer-not-emulated\""
"N2-rtl-panel-missing|qa|--only Cover --modes light --densities default|\"rule\": \"rtl-panel-missing\""
"N3-rtl-document-only-overflow|qa|--only Table --modes light --densities default|\"dir\": \"rtl\""
"N4-cover-descendant-escapes|qa|--only Cover --modes light --densities default|\"rule\": \"horizontal-scroll\""
"N5-active-descendant-forced|qa|--only Combobox --modes light --densities default|\"rule\": \"active-descendant-not-visible\",\s*\"page\": \"Combobox\",\s*\"mode\": \"forced-colors\""
"N6-frozen-threshold-400|qa|--only TemplateAdminList --modes light --densities default|\"rule\": \"frozen-column-overlap\""
"N7-paint-unstable|qa|--only Link --modes light --densities default|\"rule\": \"paint-unstable\""
"N8-wide-coarse-topnav|qa|--only TopNav --modes light --densities default,touch|\"mode\": \"1280px\",\s*\"density\": \"coarse\""
"R1-app-compact-density|qa|--only Badge --modes light --densities default|\"rule\": \"density-platform\""
"R2-switch-motion-unguarded|qa|--only Switch --modes light --densities default|\"rule\": \"reduced-motion\""
"R3-walk-cap-3|qa|--only Button --modes light --densities default|\"rule\": \"focus-walk-incomplete\""
"R4-slider-thumb-20px|qa|--only Slider --modes light --densities default,touch|thumb 20x20"
"K1-menuitemcheckbox-16px-not-focusable|qa|--only SplitButton --modes light --densities default|\"rule\": \"target-size\""
"K2-treeitem-row-hidden-by-group|qa|--only TreeView --modes light --densities default,touch|\"rule\": \"touch-target-size\""
"K3-menuitemcheckbox-hover-contrast|qa|--only SplitButton --modes light --densities default|\"rule\": \"hover-contrast\""
"C1-copy-term-allowed-in-another-row|build||components/Card/preview\.html:[0-9]+: banned copy \"Refresh\""
"C2-copy-exception-stale|build||stale exception, nothing matches it"
"C3-reserve-booking-sense|build||domain term \"Reserve a table\""
"R5-grid-no-scroll-padding|qa|--only DataGrid --modes light --densities default|\"rule\": \"frozen-column-overlap\""
)
check() { # check <log> <latest.json or ""> <pattern>
  grep -Pzq -- "$3" "$1" 2>/dev/null && return 0; [[ -n "$2" && -f "$2" ]] && grep -Pzq -- "$3" "$2"; }
# baselines: the unmutated pages have no finding (so every finding below comes from its mutation)
B="$(copy)"; ( cd "$B" && node source/build.ts ) > "$OUT/baseline-build.log" 2>&1; brc=$?
pages="$(printf '%s\n' "${TESTS[@]}" | awk -F'|' '$2=="qa"{print $3}' | grep -o -- '--only [A-Za-z]*' | awk '{print $2}' | sort -u | paste -sd,)"
( cd "$B/qa" && node run.ts --only "$pages" --modes light --densities default,touch ) > "$OUT/baseline-qa.log" 2>&1; qrc=$?
cp "$B/qa/results/latest.json" "$OUT/baseline-qa-latest.json" 2>/dev/null; rm -rf "$B"
printf '%-42s %s\n' "baseline (build, qa $pages)" "$([[ $brc == 0 && $qrc == 0 ]] && echo 'PASS (0 findings)' || echo "FAIL (build=$brc qa=$qrc)")" | tee -a "$OUT/SUMMARY.txt"; [[ $brc == 0 && $qrc == 0 ]] || fail=1
for t in "${TESTS[@]}"; do [[ -z "${AK_NEG_ONLY:-}" || "$t" =~ ^(${AK_NEG_ONLY})- ]] || continue; IFS='|' read -r id kind args pat <<< "$t"
  D="$(copy)"; log="$OUT/$id.log"; js=""
  if ! ( cd "$D" && patch -p1 --no-backup-if-mismatch < "$HERE/mutations/$id.diff" ) > "$log" 2>&1; then printf '%-42s %s\n' "$id" "FAIL (patch did not apply)" | tee -a "$OUT/SUMMARY.txt"; fail=1; rm -rf "$D"; continue; fi
  ( cd "$D" && node source/build.ts ) >> "$log" 2>&1; rc=$?
  if [[ $kind == qa ]]; then
    if [[ $rc != 0 ]]; then res="FAIL (build failed, expected the runner to report)"; else
      # shellcheck disable=SC2086
      ( cd "$D/qa" && node run.ts $args ) >> "$log" 2>&1; rc=$?; js="$OUT/$id.latest.json"; cp "$D/qa/results/latest.json" "$js" 2>/dev/null
      if [[ $rc == 1 ]] && check "$log" "$js" "$pat"; then res="PASS (runner reported it)"; else res="FAIL (runner exit $rc, pattern not found)"; fi; fi
  else if [[ $rc != 0 ]] && check "$log" "" "$pat"; then res="PASS (build failed as expected)"; else res="FAIL (build exit $rc, pattern not found)"; fi; fi
  printf '%-42s %s\n' "$id" "$res" | tee -a "$OUT/SUMMARY.txt"; [[ $res == PASS* ]] || fail=1; rm -rf "$D"
done
# lint harness (physical-direction lint, DT4-03 and the round-3 categories)
node "$HERE/lint-cases.ts" "$T0" > "$OUT/lint-cases.log" 2>&1 && r="PASS ($(tail -1 "$OUT/lint-cases.log"))" || { r="FAIL (see lint-cases.log)"; fail=1; }
printf '%-42s %s\n' "lint harness" "$r" | tee -a "$OUT/SUMMARY.txt"
if [[ -n "$OLD" ]]; then # the old gate / runner on the same mutations (expected: missed)
  R="$(git -C "$HERE" rev-parse --show-toplevel)" # the repository that holds this script (the tree under test may be a scratch copy)
  # K1–K3 with the old runner, C1 and C3 with the old gate: each must pass there, which shows that 1.0.0 missed it
  for row in "K1-menuitemcheckbox-16px-not-focusable|SplitButton|default" "K2-treeitem-row-hidden-by-group|TreeView|default,touch" "K3-menuitemcheckbox-hover-contrast|SplitButton|default"; do IFS='|' read -r id card dens <<< "$row"
    D="$(copy)"; ( cd "$D" && patch -p1 --no-backup-if-mismatch < "$HERE/mutations/$id.diff" && node source/build.ts && git -C "$R" show "$OLD:design/ak-default/qa/run.ts" > qa/run-old.ts && cd qa && node run-old.ts --only "$card" --modes light --densities "$dens" ) > "$OUT/$id.at-$OLD.log" 2>&1; rc=$?
    printf '%-42s %s\n' "$id @ $OLD" "$([[ $rc == 0 ]] && echo 'runner passed (the old check missed it)' || echo "runner exit $rc")" | tee -a "$OUT/SUMMARY.txt"; rm -rf "$D"; done
  for id in C1-copy-term-allowed-in-another-row C3-reserve-booking-sense; do
    D="$(mktemp -d)"; git -C "$R" archive "$OLD" design/ak-default | tar -x -C "$D"
    ( cd "$D/design/ak-default" && patch -p1 --no-backup-if-mismatch < "$HERE/mutations/$id.diff" && node source/build.ts ) > "$OUT/$id.at-$OLD.log" 2>&1; rc=$?
    printf '%-42s %s\n' "$id @ $OLD" "$([[ $rc == 0 ]] && echo 'build passed (the old gate missed it)' || echo "build exit $rc")" | tee -a "$OUT/SUMMARY.txt"; rm -rf "$D"; done
fi
echo "overall=$([[ $fail == 0 ]] && echo PASS || echo FAIL)" | tee -a "$OUT/SUMMARY.txt"; exit $fail
