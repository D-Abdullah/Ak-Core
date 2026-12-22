#!/usr/bin/env bash
# AK Default 1.0.1 — negative tests of the build gates, the QA runner and the focused probes. One command runs them all:
#   M, N, R, K  mutations/*.diff against the build gates and the runner (K1–K3: interactive roles)      C, D  copy and domain-term gates
#   S, B        mutations against the focused probes (Slider plurals, BottomSheet range)                P2-*, A-*  qa/negative.test.ts (audit findings)
# Each mutation breaks one thing on purpose; the matching check must fire, in one finding that names the rule, the page and the affected part.
# Usage: run-negative-tests.sh <design/ak-default dir> <new output dir> [old-ref [audit-ref [round2-ref]]]
#   The tree must be in a git repository (for a scratch copy: git init and git add), because the tests use the files that git tracks and no other. It needs qa/node_modules (npm ci) and Playwright chromium. Every test runs in its own temporary copy; the tree is not changed.
#   The output folder must be new or empty, so no earlier result can be read (DS101A-09).
#   old-ref (e.g. ak-default-v1.0.0): K1–K3 with that runner, C1 and C3 with that build gate. audit-ref (e.g. ce60af7): the cases P2-* and A-* of qa/negative.test.ts with that runner;
#   round2-ref (e.g. 2439862): its cases R2-* and B2-* with that one, the version that round 2 reviewed.
#   The old versions must miss every case: a detection, a setup error or a crash fails the run (DS101A-10).
#   AK_NEG_SOURCE="text" names the commits that a scratch copy was made of.
#   AK_NEG_ONLY="K1|N3" limits the mutations (no baseline, lint or P2 cases then; the result line says PARTIAL).
# Safety (DS101A-08): every path resolution, temporary folder, copy and link is checked and stops the run; an empty or root path is refused before any file operation.
#   Fixtures and fingerprint hold tracked files only, so an ignored file (.env, a key) is never opened (DS102B-03). A tracked file that is missing, is a link, is reached
#   through a link or has the name of a credential file stops the run before anything is written, and each folder is resolved again before a delete or write in it (DS102B-02).
# Self-test with stubs: test-harness.sh. Exit: 0 all passed, 1 a test failed, 3 the harness could not run safely.
set -uo pipefail
die() { echo "harness: $*" >&2; exit 3; }
resolve() { # resolve <variable> <realpath option> <path>: an absolute path that is not empty and not the root
  local p; p="$(realpath "$2" -- "$3")" || die "cannot resolve $3"
  [[ "$p" == /* && "$p" != / && "$p" != //* ]] || die "refused path '$p' for $3"; printf -v "$1" '%s' "$p"; }
[[ -n "${1:-}" && -n "${2:-}" ]] || die "usage: run-negative-tests.sh <design/ak-default dir> <new output dir> [old-ref [audit-ref [round2-ref]]]"
resolve SELF -e "${BASH_SOURCE[0]}"; HERE="${SELF%/*}"; [[ -n "$HERE" && -d "$HERE/mutations" ]] || die "no mutations folder beside the script"
resolve T0 -e "$1"; resolve OUT -m "$2"; OLD="${3:-}"; AUDIT="${4:-}"; AUDIT2="${5:-}"; ONLY="${AK_NEG_ONLY:-}"
for f in source/build.ts source/components.css qa/run.ts qa/package.json components/bundle.css; do [[ -f "$T0/$f" ]] || die "$T0 is not a design system folder: no $f"; done
[[ -d "$T0/qa/node_modules" ]] || die "no $T0/qa/node_modules; run npm ci in qa/"
[[ "$OUT/" != "$T0/"* ]] || die "the output folder must be outside the tree under test"
# the fixture: every file of the tree that git tracks, by name; nothing is read before this list is checked
mapfile -d '' -t FILES < <(git -C "$T0" ls-files -z -- . ':(exclude)qa/results'); [[ ${#FILES[@]} -gt 0 ]] || die "git tracks no file in $T0"
for f in "${FILES[@]}"; do case "/$f" in */.env*|*.pem|*.key|*.p12) die "refused: $f has the name of a credential file";; esac; done
cmp -s <(printf '%s\0' "${FILES[@]/#/"$T0/"}") <(cd "$T0" && printf '%s\0' "${FILES[@]}" | xargs -0 realpath -e -z --) || die "a tracked file is missing, is a symbolic link or lies behind one"
[[ ! -e "$OUT" || ( -d "$OUT" && -z "$(ls -A -- "$OUT")" ) ]] || die "the output folder $OUT exists and is not empty"
mkdir -p -- "$OUT" || die "cannot create $OUT"
D=""; fail=0; ran=0
owned() { [[ "$D" == /*/ak-neg.?????* && "$D" != *..* && -d "$D" && ! -L "$D" ]]; }
drop() { [[ -n "$D" ]] || return 0; owned || die "refused to remove '$D'"; rm -rf -- "$D" || die "cannot remove $D"; D=""; }
trap '[[ -z "$D" ]] || drop' EXIT
fresh() { drop; D="$(mktemp -d -t ak-neg.XXXXXXXX)" || { D=""; die "mktemp failed"; }; owned || { local x="$D"; D=""; die "mktemp gave '$x'"; }; }
inside() { # inside <path>: its real place is in our own temporary folder, so a delete or write there cannot reach another one
  local p d; d="$(realpath -e -- "$D")" && p="$(realpath -m -- "$1")" && [[ -n "$d" && "$p" == "$d"/?* ]] || die "refused: $1 is not inside the temporary copy"; }
nolinks() { local l; l="$(find "$D" -type l -print -quit)" && [[ -z "$l" ]] || die "the copy holds a symbolic link"; }
copy() { fresh; printf '%s\0' "${FILES[@]}" | rsync -a --from0 --files-from=- "$T0/" "$D/" || die "rsync failed"; nolinks; [[ -f "$D/qa/run.ts" ]] || die "the copy is not complete"
  inside "$D/qa/node_modules"; ln -sT -- "$T0/qa/node_modules" "$D/qa/node_modules" || die "ln failed"; }
say() { printf '%-42s %s\n' "$1" "$2" | tee -a "$OUT/SUMMARY.txt"; [[ "$2" == PASS* ]] || fail=1; ran=$((ran + 1)); }
sha() { sha256sum < "$1" | cut -c1-64; }
tree_id() { ( cd "$T0" && printf '%s\0' "${FILES[@]}" | LC_ALL=C sort -z | xargs -0 sha256sum -- | sha256sum | cut -c1-16 ); }
FIXTURE="version $(sed -n "s/^export const VERSION.*'\(.*\)';.*/\1/p" "$T0/source/model.ts" 2>/dev/null), content $(tree_id)"
COMMIT="$(git -C "$T0" rev-parse HEAD 2>/dev/null || echo "none yet")"; DIRTY="$(git -C "$T0" status --porcelain -- . 2>/dev/null | wc -l)"
{ echo "# negative tests $(date -u +%FT%TZ) node=$(node --version)"; echo "# tree: commit $COMMIT, $DIRTY uncommitted path(s)${AK_NEG_SOURCE:+; $AK_NEG_SOURCE}; ${#FILES[@]} tracked files; fixture $FIXTURE"; echo "# runner: qa/run.ts sha256 $(sha "$T0/qa/run.ts")"; } | tee "$OUT/SUMMARY.txt"
# id | kind (build: the build must fail; qa: the build passes, the runner must report; probe: the build passes, the probe must fail for ar and en) | arguments | expectation
L="--modes light --densities default"; LT="$L,touch"
TESTS=(
"M1-forced-list-substring|build||\.ak-cal__day is reset with all: unset but has no forced-colours :focus-visible outline"
"M2-forced-rule-no-outline|build||has no forced-colours :focus-visible outline"
"M3-own-focus-rule-substring|build||\.ak-cal__day is reset with all: unset but has no :focus-visible rule of its own"
"M4-own-focus-rule-in-media|build||\.ak-cal__day is reset with all: unset but has no :focus-visible rule of its own"
"D2-domain-term-in-card-round2|build||source/previews/Card\.html\.tpl:7: domain term \"wedding\""
"N1-coarse-not-emulated|qa|--only Button $LT|rule=coarse-pointer-not-emulated & page=Button & density=coarse & detail=\"coarse\":false"
"N2-rtl-panel-missing|qa|--only Cover $L|rule=rtl-panel-missing & page=Cover"
"N3-rtl-document-only-overflow|qa|--only Table $L|rule=horizontal-scroll & page=Table & dir=rtl & density=default & detail=ak-table-wrap"
"N4-cover-descendant-escapes|qa|--only Cover $L|rule=horizontal-scroll & page=Cover & detail=cover, tag stray$"
"N5-active-descendant-forced|qa|--only Combobox $L|rule=active-descendant-not-visible & page=Combobox & mode=forced-colors"
"N6-frozen-threshold-400|qa|--only TemplateAdminList $L|rule=frozen-column-overlap & page=TemplateAdminList & mode=4[0-7]0px & density=default"
"N7-paint-unstable|qa|--only Link $L|rule=paint-unstable & page=Link"
"N8-wide-coarse-topnav|qa|--only TopNav $LT|rule=touch-target-size & page=TopNav & mode=1280px & density=coarse & detail=ak-topnav__link"
"R1-app-compact-density|qa|--only Badge $L|rule=density-platform & page=\(density matrix\) & detail=^app\|compact\|nested"
"R2-switch-motion-unguarded|qa|--only Switch $L|rule=reduced-motion & page=Switch & detail=\.ak-switch__thumb transition inset-inline-start"
"R3-walk-cap-3|qa|--only Button $L|rule=focus-walk-incomplete & page=Button & detail=reached 3 stops"
"R4-slider-thumb-20px|qa|--only Slider $LT|rule=touch-target-size & page=Slider & detail=thumb 20x20"
"R5-grid-no-scroll-padding|qa|--only DataGrid $L|rule=frozen-column-overlap & page=DataGrid & density=default"
"K1-menuitemcheckbox-16px-not-focusable|qa|--only SplitButton $L|rule=target-size & page=SplitButton & detail=\"(Show grid|Show ruler)\""
"K2-treeitem-row-hidden-by-group|qa|--only TreeView $LT|rule=touch-target-size & page=TreeView & detail=ak-treeitem__row"
"K3-menuitemcheckbox-hover-contrast|qa|--only SplitButton $L|rule=hover-contrast & page=SplitButton & detail=^Show grid"
"C1-copy-term-allowed-in-another-row|build||components/Card/preview\.html:[0-9]+: banned copy \"Refresh\""
"C2-copy-exception-stale|build||stale exception, nothing matches it"
"C3-reserve-booking-sense|build||domain term \"Reserve a table\""
"S1-slider-wrong-plural|probe|slider-plurals.mjs|\| set [13] \|"
"S2-slider-unit-removed|probe|slider-plurals.mjs|\| 0 days sliders, expected 1"
"S3-slider-value-transparent|probe|slider-plurals.mjs|\| value visible \| false"
"B1-bottomsheet-no-maximum|probe|bottomsheet-range.mjs|\| maximum \|"
"B2-bottomsheet-no-hint-link|probe|bottomsheet-range.mjs|\| description \|"
"B3-bottomsheet-hint-transparent|probe|bottomsheet-range.mjs|\| visible hint \|"
)
selected() { [[ -z "$ONLY" || "$1" =~ ^($ONLY)- ]]; }
mutate() { inside "$D/source"; inside "$D/qa"; ( cd "$D" && patch -p1 --no-backup-if-mismatch < "$HERE/mutations/$1.diff" ) > "$2" 2>&1; }
build() { ( cd "$D" && node source/build.ts ) >> "$1" 2>&1; }
# run the runner of $D: run <runner file> <log> <result to write> <arguments…>; sets rc. 0 or 1 with a fresh, readable result, else 99 (crash)
run() { local file="$1" log="$2" js="$3"; shift 3; inside "$D/qa/results"; rm -rf -- "${D:?}/qa/results" || die "cannot clear the results"; echo "\$ node $file $*" >> "$log"
  ( cd "$D/qa" && node "$file" "$@" ) >> "$log" 2>&1; rc=$?; local clean=2
  if [[ $rc == 0 || $rc == 1 ]] && [[ -f "$D/qa/results/latest.json" ]] && cp -- "$D/qa/results/latest.json" "$js"; then node "$HERE/check-result.mjs" "$js" none >> "$log" 2>&1; clean=$?; fi
  [[ $clean == "$rc" ]] || rc=99; } # exit 0 needs a result without findings, exit 1 one with findings
if [[ -z "$ONLY" ]]; then # baselines: the pages without a mutation have no finding (so every finding below comes from its mutation)
  copy; : > "$OUT/baseline-build.log"; build "$OUT/baseline-build.log"; brc=$?
  pages="$(printf '%s\n' "${TESTS[@]}" | awk -F'|' '$2=="qa"{print $3}' | grep -o -- '--only [A-Za-z]*' | awk '{print $2}' | sort -u | paste -sd,)"; [[ -n "$pages" ]] || die "no pages for the baseline"
  : > "$OUT/baseline-qa.log"; run run.ts "$OUT/baseline-qa.log" "$OUT/baseline-qa-latest.json" --only "$pages" --modes light --densities default,touch
  say "baseline (build, qa $pages)" "$([[ $brc == 0 && $rc == 0 ]] && echo 'PASS (0 findings)' || echo "FAIL (build=$brc qa=$rc)")"
  for p in slider-plurals bottomsheet-range; do node "$HERE/../focused-qa/$p.mjs" "$D" > "$OUT/$p.txt" 2>&1; rc=$?; say "probe $p" "$([[ $rc == 0 ]] && echo PASS || echo "FAIL (exit $rc)")"; done
fi
for t in "${TESTS[@]}"; do id="${t%%|*}"; rest="${t#*|}"; kind="${rest%%|*}"; rest="${rest#*|}"; args="${rest%%|*}"; pat="${rest#*|}"; selected "$id" || continue
  copy; log="$OUT/$id.log"; if ! mutate "$id" "$log"; then say "$id" "FAIL (patch did not apply)"; continue; fi
  build "$log"; rc=$?
  if [[ $kind == build ]]; then if [[ $rc != 0 ]] && grep -Pq -- "$pat" "$log"; then say "$id" "PASS (build failed as expected)"; else say "$id" "FAIL (build exit $rc, or the message is missing)"; fi; continue; fi
  if [[ $rc != 0 ]]; then say "$id" "FAIL (build failed, expected the runner or probe to report)"; continue; fi
  if [[ $kind == probe ]]; then node "$HERE/../focused-qa/$args" "$D" >> "$log" 2>&1; rc=$?
    if [[ $rc == 1 ]] && grep -qE "^FAIL ar $pat" "$log" && grep -qE "^FAIL en $pat" "$log"; then say "$id" "PASS (the probe failed for ar and en)"; else say "$id" "FAIL (probe exit $rc, or a language is missing)"; fi; continue; fi
  read -ra argv <<< "$args"; run run.ts "$log" "$OUT/$id.latest.json" "${argv[@]}"
  if [[ $rc == 1 ]] && node "$HERE/check-result.mjs" "$OUT/$id.latest.json" "$pat" >> "$log" 2>&1; then say "$id" "PASS (runner reported it)"; else say "$id" "FAIL (runner $([[ $rc == 99 ]] && echo 'crashed or left no result' || echo "exit $rc"), no finding matches: $pat)"; fi
done
if [[ -z "$ONLY" ]]; then
  # lint harness (physical-direction lint, DT4-03 and the round-3 categories) and the audit cases of the runner
  if node "$HERE/lint-cases.ts" "$T0" > "$OUT/lint-cases.log" 2>&1; then say "lint harness" "PASS ($(tail -1 "$OUT/lint-cases.log"))"; else say "lint harness" "FAIL (see lint-cases.log)"; fi
  if node "$T0/qa/negative.test.ts" > "$OUT/audit-cases.log" 2>&1; then say "audit cases (qa/negative.test.ts)" "PASS ($(grep -c '^PASS' "$OUT/audit-cases.log") cases)"; else say "audit cases (qa/negative.test.ts)" "FAIL ($(tail -1 "$OUT/audit-cases.log"))"; fi
fi
# Comparisons with an old version. Each log starts with the identity of the runner or gate, the fixture and the command (DS101B-09)
R=""; commit=""
ref() { # ref <git ref>: sets R (the repository that holds this script; the tree under test may be a scratch copy) and commit
  R="$(git -C "$HERE" rev-parse --show-toplevel)" && [[ "$R" == /* && "$R" != / ]] || die "this script is not in a repository"
  commit="$(git -C "$R" rev-parse --verify --quiet "$1^{commit}")" || { say "reference $1" "FAIL (no such commit)"; return 1; }; }
old_file() { # old_file <repository path> <target> <log>: take one file of the old commit and prove that it is that blob
  inside "$2"; git -C "$R" show "$commit:$1" > "$2" && [[ "$(git -C "$R" hash-object --no-filters -- "$2")" == "$(git -C "$R" rev-parse "$commit:$1")" ]] || return 1
  echo "# $1 from $commit (git blob $(git -C "$R" rev-parse "$commit:$1"), sha256 $(sha "$2"))" >> "$3"; }
if [[ -n "$OLD" ]] && ref "$OLD"; then echo "# old-ref $OLD = $commit" | tee -a "$OUT/SUMMARY.txt"
  for id in K1-menuitemcheckbox-16px-not-focusable K2-treeitem-row-hidden-by-group K3-menuitemcheckbox-hover-contrast; do selected "$id" || continue; name="$id @ $OLD"; log="$OUT/$id.at-${OLD//\//_}.log"
    for t in "${TESTS[@]}"; do [[ "${t%%|*}" == "$id" ]] && break; done; rest="${t#*|*|}"; args="${rest%%|*}"
    copy; if ! mutate "$id" "$log.tmp"; then say "$name" "FAIL (setup: patch did not apply)"; continue; fi
    { echo "# runner under test: $OLD"; echo "# fixture: $FIXTURE, tree commit $COMMIT, mutation $id (sha256 $(sha "$HERE/mutations/$id.diff"))"; } > "$log"; cat "$log.tmp" >> "$log"; rm -f -- "$log.tmp"
    if ! old_file design/ak-default/qa/run.ts "$D/qa/run-old.ts" "$log" || ! old_file design/ak-default/qa/accepted.json "$D/qa/accepted.json" "$log"; then say "$name" "FAIL (setup: the old runner could not be verified)"; continue; fi
    if ! build "$log"; then say "$name" "FAIL (setup: build failed)"; continue; fi
    read -ra argv <<< "$args"; run run-old.ts "$log" "$OUT/$id.at-${OLD//\//_}.latest.json" "${argv[@]}"
    case $rc in 0) say "$name" "PASS (the old runner missed it)";; 1) say "$name" "FAIL (the old runner reported findings)";; *) say "$name" "FAIL (the old runner crashed or left no result)";; esac; done
  for id in C1-copy-term-allowed-in-another-row C3-reserve-booking-sense; do selected "$id" || continue; name="$id @ $OLD"; log="$OUT/$id.at-${OLD//\//_}.log"
    fresh; { echo "# build gate and fixture under test: $OLD = $commit (git archive of design/ak-default, tree $(git -C "$R" rev-parse "$commit:design/ak-default")), mutation $id"; } > "$log"
    if ! git -C "$R" archive "$commit" design/ak-default | tar -x -C "$D"; then say "$name" "FAIL (setup: archive)"; continue; fi; nolinks
    if ! ( cd "$D/design/ak-default" && patch -p1 --no-backup-if-mismatch < "$HERE/mutations/$id.diff" ) >> "$log" 2>&1; then say "$name" "FAIL (setup: patch did not apply)"; continue; fi
    echo "\$ node source/build.ts" >> "$log"; ( cd "$D/design/ak-default" && node source/build.ts ) >> "$log" 2>&1; rc=$?
    say "$name" "$([[ $rc == 0 ]] && echo 'PASS (the old gate missed it)' || echo "FAIL (old build exit $rc)")"; done
fi
for pair in "P2,A-|$AUDIT" "R2,B2|$AUDIT2"; do cases="${pair%%|*}"; at="${pair#*|}"; [[ -n "$at" && -z "$ONLY" ]] || continue; ref "$at" || continue
  log="$OUT/audit-cases-${cases%%,*}.at-${at//\//_}.log"; name="audit cases $cases @ $at"; fresh
  echo "# cases $cases with the runner of $at = $commit" | tee -a "$OUT/SUMMARY.txt"; echo "# fixture: $FIXTURE, tree commit $COMMIT, cases qa/negative.test.ts (sha256 $(sha "$T0/qa/negative.test.ts"))" > "$log"
  if old_file design/ak-default/qa/run.ts "$D/run.ts" "$log" && old_file design/ak-default/qa/accepted.json "$D/accepted.json" "$log"; then
    echo "\$ node qa/negative.test.ts --case $cases --old <those two files>" >> "$log"; if node "$T0/qa/negative.test.ts" --case "$cases" --old "$D" >> "$log" 2>&1; then say "$name" "PASS ($(grep -c 'the old runner missed it' "$log") faults missed by the old runner)"; else say "$name" "FAIL ($(tail -1 "$log"))"; fi
  else say "$name" "FAIL (setup: the old runner could not be verified)"; fi
done
drop; sed -i -e "s#${HOME:-/nonexistent}#~#g" "$OUT"/*.log "$OUT"/*.txt
[[ $ran -gt 0 ]] || { echo "no test selected" >&2; fail=1; }
echo "overall=$([[ $fail == 0 ]] && echo PASS || echo FAIL)$([[ -z "$ONLY" ]] || echo " PARTIAL ($ONLY)")" | tee -a "$OUT/SUMMARY.txt"; exit $fail
