#!/usr/bin/env bash
# shellcheck disable=SC2016,SC2319 # the stubs are written with single quotes on purpose; ok() takes the result of the condition before it
# Self-test of run-negative-tests.sh with stubs (DS101A-08, A-09, A-10). Usage: test-harness.sh
# realpath, mktemp, rsync, ln, rm, patch and node are replaced by stubs that record their call. In every failure case the file stubs do nothing at all, so no real
# root path is ever read, copied or removed, whatever the harness does; the tree under test is a five-file fake. No browser, no build.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)" || exit 3; H="$HERE/run-negative-tests.sh"
W="$(mktemp -d -t ak-harness-test.XXXXXXXX)" || exit 3; [[ -d "$W" && "$W" == /*/ak-harness-test.* ]] || exit 3
RM="$(command -v rm)"; trap '"$RM" -rf -- "$W"' EXIT
mkdir -p "$W/bin" "$W/tree/source" "$W/tree/qa/node_modules" "$W/tree/components" "$W/tmp" || exit 3
for f in source/build.ts source/components.css source/model.ts qa/run.ts qa/package.json components/bundle.css; do echo "// fake" > "$W/tree/$f"; done
stub() { # stub <name>: records the call, then: STUB_<name>=fail exits 1, empty prints nothing, root prints "/", inert does nothing; unset runs the real tool
  local real; real="$(command -v "$1")" || exit 3
  { echo '#!/usr/bin/env bash'; echo "echo \"$1 \$*\" >> \"$W/calls\""; echo "case \"\${STUB_$1:-}\" in fail) exit 1;; empty) exit 0;; root) echo /; exit 0;; inert) exit 0;; esac"; echo "exec '$real' \"\$@\""; } > "$W/bin/$1"; chmod +x "$W/bin/$1"; }
for c in realpath mktemp rsync ln rm patch; do stub "$c"; done
# node: build.ts passes; run.ts answers from STUB_RESULT (crash = exit 1 without a result); anything else (check-result.mjs) is the real node
REAL_NODE="$(command -v node)" || exit 3
{ echo '#!/usr/bin/env bash'; echo "echo \"node \$*\" >> \"$W/calls\""
  echo 'r="${STUB_RESULT:-}"; [[ "${1:-}" == run-old.ts ]] && r="${STUB_OLD_RESULT:-}"'
  echo 'case "${1:-}" in source/build.ts) echo "build OK"; exit 0;; run.ts|run-old.ts) [[ "$r" == crash ]] && exit 1; mkdir -p results; printf "{\"pages\":1,\"findings\":[%s]}" "$r" > results/latest.json; [[ -z "$r" ]]; exit $?;; esac'
  echo "exec '$REAL_NODE' \"\$@\""; } > "$W/bin/node"; chmod +x "$W/bin/node"
fail=0; n=0
harness() { : > "$W/calls"; n=$((n + 1)); out="$W/out-$n"; env PATH="$W/bin:$PATH" TMPDIR="$W/tmp" "$@" > "$W/log" 2>&1; rc=$?; }
ok() { # ok <what> <condition result>
  if [[ "$2" == 0 ]]; then echo "PASS $1"; else echo "FAIL $1 (exit $rc)"; sed 's/^/     /' "$W/log" "$W/calls" | head -20; fail=1; fi; }
none() { ! grep -qE "^($1) " "$W/calls"; }
INERT=(STUB_rsync=inert STUB_ln=inert STUB_rm=inert STUB_patch=inert)
# 1. unsafe paths: exit 3, and no copy, link, removal, patch, build or run was even tried
for how in fail empty root; do harness "${INERT[@]}" STUB_realpath=$how bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'mktemp|rsync|ln|rm|patch|node'; ok "realpath $how: refused before any file operation" $?; done
for how in fail empty root; do harness "${INERT[@]}" STUB_mktemp=$how bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'rsync|ln|rm|patch' && ! grep -q '^node .*\.ts' "$W/calls"; ok "mktemp $how: refused before any copy" $?; done
harness "${INERT[@]}" bash "$H" "" "$W/out-x"; [[ $rc == 3 ]] && none 'mktemp|rsync|ln|rm|patch|node'; ok "empty tree argument" $?
harness "${INERT[@]}" bash "$H" "$W/bin" "$W/out-x"; [[ $rc == 3 ]] && none 'mktemp|rsync|ln|rm|patch|node'; ok "a folder that is not a design system" $?
harness "${INERT[@]}" bash "$H" "$W/tree" "$W/tree/qa/out"; [[ $rc == 3 ]] && none 'mktemp|rsync|ln|rm|patch|node'; ok "an output folder inside the tree" $?
# 2. failed copies and links: exit 3 before patch, build or run
harness STUB_rsync=fail bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'ln|patch' && ! grep -q '^node .*\.ts' "$W/calls"; ok "rsync fails" $?
harness STUB_ln=fail bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'patch' && ! grep -q '^node .*\.ts' "$W/calls"; ok "ln fails" $?
# 3. results (DS101A-09): patch is inert here, the runner's answer comes from the stub
K1='{"rule":"target-size","page":"SplitButton","mode":"320px","detail":"Show grid 16.0x16.0"}'
N3='{"rule":"horizontal-scroll","page":"Table","mode":"320px","density":"default","dir":"rtl","detail":"scrollWidth 822; ak-table, ak-table-wrap"}'
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 0 ]] && grep -q '^K1.*PASS' "$W/log"; ok "control: the expected finding passes" $?
mkdir -p "$W/seeded"; echo "{\"pages\":1,\"findings\":[$K1]}" > "$W/seeded/K1-menuitemcheckbox-16px-not-focusable.latest.json"
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT=crash bash "$H" "$W/tree" "$W/seeded"; [[ $rc == 3 ]] && none 'rsync|node'; ok "an output folder with an earlier result is refused" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT=crash bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]] && grep -q 'crashed or left no result' "$W/log"; ok "a runner that exits 1 without a result fails" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT= bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]]; ok "a runner that reports nothing fails" $?
harness STUB_patch=inert AK_NEG_ONLY=N3 STUB_RESULT="$N3" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 0 ]]; ok "control: N3 with its own finding passes" $?
harness STUB_patch=inert AK_NEG_ONLY=N3 STUB_RESULT="${N3/horizontal-scroll/id-reference}" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]]; ok "N3 with an unrelated RTL finding fails" $?
harness STUB_patch=inert AK_NEG_ONLY=N8 STUB_RESULT='{"rule":"touch-target-size","page":"TopNav","mode":"1280px","density":"coarse","detail":"button.ak-btn \"Menu\" 40x40"}' bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]]; ok "N8 with a finding on another control fails" $?
# 4. comparisons with an old version (DS101A-10, DS101B-09)
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))" no-such-ref; [[ $rc == 1 ]] && grep -q 'no such commit' "$W/log"; ok "an unknown old reference fails" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" STUB_OLD_RESULT= bash "$H" "$W/tree" "$W/out-$((n + 1))" ak-default-v1.0.0; [[ $rc == 0 ]] && grep -q "design/ak-default/qa/run.ts from $(git -C "$HERE" rev-parse 'ak-default-v1.0.0^{commit}') (git blob" "$out"/*.at-*.log; ok "control: an old runner that misses K1 passes, and its log names commit and blob" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" STUB_OLD_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))" ak-default-v1.0.0; [[ $rc == 1 ]] && grep -q 'the old runner reported findings' "$W/log"; ok "an old runner that detects K1 fails the run" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" STUB_OLD_RESULT=crash bash "$H" "$W/tree" "$W/out-$((n + 1))" ak-default-v1.0.0; [[ $rc == 1 ]] && grep -q 'old runner crashed' "$W/log"; ok "an old runner that crashes fails the run" $?
[[ -z "$(ls -A "$W/tmp")" ]]; ok "no temporary folder is left" $?
if [[ $fail == 0 ]]; then echo 'HARNESS SELF-TEST OK'; else echo 'HARNESS SELF-TEST FAILED'; fi; exit $fail
