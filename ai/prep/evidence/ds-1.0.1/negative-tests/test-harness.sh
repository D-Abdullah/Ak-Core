#!/usr/bin/env bash
# shellcheck disable=SC2016,SC2319 # the stubs are written with single quotes on purpose; ok() takes the result of the condition before it
# Self-test of run-negative-tests.sh with stubs (DS101A-08, A-09, A-10; round 2: DS102B-02, B-03), and of the fresh-result rule of qa/negative.test.ts (DS102B-10). Usage: test-harness.sh
# realpath, mktemp, rsync, ln, rm, patch and node are replaced by stubs that record their call. In every failure case the file stubs do nothing at all, so no real
# root path is ever read, copied or removed, whatever the harness does; the tree under test is a five-file fake. No browser, no build.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)" || exit 3; H="$HERE/run-negative-tests.sh"
W="$(mktemp -d -t ak-harness-test.XXXXXXXX)" || exit 3; [[ -d "$W" && "$W" == /*/ak-harness-test.* ]] || exit 3
RM="$(command -v rm)"; trap '"$RM" -rf -- "$W"' EXIT
mkdir -p "$W/bin" "$W/tree/source" "$W/tree/qa/node_modules" "$W/tree/components" "$W/tmp" || exit 3
for f in source/build.ts source/components.css source/model.ts qa/run.ts qa/package.json components/bundle.css; do echo "// fake" > "$W/tree/$f"; done
track() { git -C "$1" init -q && git -C "$1" add -A -- . ; } # the harness takes the files that git tracks
printf '%s\n' node_modules '.env*' > "$W/tree/.gitignore"; track "$W/tree" || exit 3
stub() { # stub <name>: records the call, then: STUB_<name>=fail exits 1, empty prints nothing, root prints "/", inert does nothing; unset runs the real tool
  local real; real="$(command -v "$1")" || exit 3
  { echo '#!/usr/bin/env bash'; echo "echo \"$1 \$*\" >> \"$W/calls\""; echo "case \"\${STUB_$1:-}\" in fail) exit 1;; empty) exit 0;; root) echo /; exit 0;; inert) exit 0;; link) /bin/mkdir -p \"\${@: -1}\"; /bin/ln -s \"\$LINK_TO\" \"\${@: -1}qa\"; exit 0;; esac"; echo "exec '$real' \"\$@\""; } > "$W/bin/$1"; chmod +x "$W/bin/$1"; }
for c in realpath mktemp rsync ln rm patch sha256sum; do stub "$c"; done
# node: build.ts passes; run.ts answers from STUB_RESULT (crash = exit 1 without a result); anything else (check-result.mjs) is the real node
REAL_NODE="$(command -v node)" || exit 3
{ echo '#!/usr/bin/env bash'; echo "echo \"node \$*\" >> \"$W/calls\""
  echo 'r="${STUB_RESULT:-}"; [[ "${1:-}" == run-old.ts ]] && r="${STUB_OLD_RESULT:-}"'
  echo 'case "${1:-}" in source/build.ts) echo "build OK"; exit 0;; run.ts|run-old.ts) echo "env files in the copy: $(find "$PWD/.." -name ".env*" | wc -l)" >> "$CALLS"; [[ "$r" == crash ]] && exit 1; mkdir -p results; printf "{\"pages\":1,\"findings\":[%s]}" "$r" > results/latest.json; [[ -z "$r" ]]; exit $?;; esac'
  echo "exec '$REAL_NODE' \"\$@\""; } > "$W/bin/node"; chmod +x "$W/bin/node"
fail=0; n=0
harness() { : > "$W/calls"; n=$((n + 1)); out="$W/out-$n"; env CALLS="$W/calls" PATH="$W/bin:$PATH" TMPDIR="$W/tmp" "$@" > "$W/log" 2>&1; rc=$?; }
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
# 1b. links and credential files in the tree (DS102B-02, B-03): refused before any file operation, and the folder behind the link stays as it is
mkdir -p "$W/outside/results" "$W/outside/node_modules"; cp "$W/tree/qa/run.ts" "$W/tree/qa/package.json" "$W/outside/"; echo '{"sentinel":1}' > "$W/outside/results/latest.json"
outside() { ( cd "$W/outside" && find . -type f -exec sha256sum {} + | sort; find . | sort ); }; before="$(outside)"
for how in replaced tracked; do T="$W/linked-$how"; cp -r "$W/tree" "$T"; "$RM" -rf -- "$T/qa" "$T/.git"; [[ $how == replaced ]] && { cp -r "$W/tree/qa" "$T/qa"; track "$T"; "$RM" -rf -- "$T/qa"; }
  ln -s "$W/outside" "$T/qa"; [[ $how == tracked ]] && track "$T"
  harness "${INERT[@]}" bash "$H" "$T" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'mktemp|rsync|ln|rm|patch|node' && [[ ! -e "$out" && "$(outside)" == "$before" ]] && grep -q 'symbolic link' "$W/log"; ok "qa is a link to another folder ($how): refused, that folder is unchanged" $?; done
harness STUB_rsync=link LINK_TO="$W/outside" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'ln|patch' && [[ "$(outside)" == "$before" ]] && grep -q 'symbolic link' "$W/log"; ok "a link that appears in the copy: refused, the folder behind it is unchanged" $?
T="$W/secret"; cp -r "$W/tree" "$T"; echo 'SENTINEL=1' > "$T/.env.sentinel"; git -C "$T" add -f -- .env.sentinel; harness "${INERT[@]}" bash "$H" "$T" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'mktemp|rsync|ln|rm|patch|node' && ! grep -q '^sha256sum .*\.env' "$W/calls"; ok "a tracked file with the name of a credential file: refused" $?
harness "${INERT[@]}" bash "$H" "$W/tree/source" "$W/out-x"; [[ $rc == 3 ]]; ok "a part of the tree" $?
# 2. failed copies and links: exit 3 before patch, build or run
harness STUB_rsync=fail bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'ln|patch' && ! grep -q '^node .*\.ts' "$W/calls"; ok "rsync fails" $?
harness STUB_ln=fail bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 3 ]] && none 'patch' && ! grep -q '^node .*\.ts' "$W/calls"; ok "ln fails" $?
# 3. results (DS101A-09): patch is inert here, the runner's answer comes from the stub
K1='{"rule":"target-size","page":"SplitButton","mode":"320px","detail":"button.ak-menu__item \"Show grid\" 16x16"}'
N3='{"rule":"horizontal-scroll","page":"Table","mode":"320px","density":"default","dir":"rtl","detail":"scrollWidth 822; ak-table, ak-table-wrap"}'
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 0 ]] && grep -q '^K1.*PASS' "$W/log"; ok "control: the expected finding passes" $?
mkdir -p "$W/seeded"; echo "{\"pages\":1,\"findings\":[$K1]}" > "$W/seeded/K1-menuitemcheckbox-16px-not-focusable.latest.json"
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT=crash bash "$H" "$W/tree" "$W/seeded"; [[ $rc == 3 ]] && none 'rsync|node'; ok "an output folder with an earlier result is refused" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT=crash bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]] && grep -q 'crashed or left no result' "$W/log"; ok "a runner that exits 1 without a result fails" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT= bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]]; ok "a runner that reports nothing fails" $?
harness STUB_patch=inert AK_NEG_ONLY=N3 STUB_RESULT="$N3" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 0 ]]; ok "control: N3 with its own finding passes" $?
harness STUB_patch=inert AK_NEG_ONLY=N3 STUB_RESULT="${N3/horizontal-scroll/id-reference}" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]]; ok "N3 with an unrelated RTL finding fails" $?
harness STUB_patch=inert AK_NEG_ONLY=N8 STUB_RESULT='{"rule":"touch-target-size","page":"TopNav","mode":"1280px","density":"coarse","detail":"button.ak-btn \"Menu\" 40x40"}' bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 1 ]]; ok "N8 with a finding on another control fails" $?
# 3b. an ignored credential file is not opened, not copied and not part of the fingerprint (DS102B-03); mode 000 makes any read of it fail
fixture() { grep -o 'fixture version.*' "$out/SUMMARY.txt"; }
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))"; plain="$(fixture)"
for v in 1 2; do "$RM" -f -- "$W/tree/.env.sentinel"; echo "SENTINEL=$v" > "$W/tree/.env.sentinel"; chmod 000 "$W/tree/.env.sentinel"
  harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))"; [[ $rc == 0 && -n "$plain" && "$(fixture)" == "$plain" ]] && ! grep -qE '^(sha256sum|realpath) .*\.env' "$W/calls" && grep -q '^env files in the copy: 0$' "$W/calls"; ok "an ignored credential file, content $v: not read, not copied, same fingerprint" $?; done
"$RM" -f -- "$W/tree/.env.sentinel"
# 4. comparisons with an old version (DS101A-10, DS101B-09)
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))" no-such-ref; [[ $rc == 1 ]] && grep -q 'no such commit' "$W/log"; ok "an unknown old reference fails" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" STUB_OLD_RESULT= bash "$H" "$W/tree" "$W/out-$((n + 1))" ak-default-v1.0.0; [[ $rc == 0 ]] && grep -q "design/ak-default/qa/run.ts from $(git -C "$HERE" rev-parse 'ak-default-v1.0.0^{commit}') (git blob" "$out"/*.at-*.log; ok "control: an old runner that misses K1 passes, and its log names commit and blob" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" STUB_OLD_RESULT="$K1" bash "$H" "$W/tree" "$W/out-$((n + 1))" ak-default-v1.0.0; [[ $rc == 1 ]] && grep -q 'the old runner reported findings' "$W/log"; ok "an old runner that detects K1 fails the run" $?
harness STUB_patch=inert AK_NEG_ONLY=K1 STUB_RESULT="$K1" STUB_OLD_RESULT=crash bash "$H" "$W/tree" "$W/out-$((n + 1))" ak-default-v1.0.0; [[ $rc == 1 ]] && grep -q 'old runner crashed' "$W/log"; ok "an old runner that crashes fails the run" $?
# 5. qa/negative.test.ts takes only the result of its own run (DS102B-10). The runner is a stub: the setup run leaves a clean result, the --compare run leaves none
QA="$(cd "$HERE/../../../../../design/ak-default/qa" && pwd)" || exit 3; mkdir -p "$W/stub-runner"; echo '[]' > "$W/stub-runner/accepted.json"
cat > "$W/stub-runner/run.ts" <<'STUB'
import { mkdirSync, writeFileSync } from 'node:fs';
const compare = process.argv.includes('--compare'); mkdirSync('visual', { recursive: true });
for (const f of ['light-1280', 'light-390', 'dark-1280', 'hc-dark-390']) writeFileSync(`visual/Divider-${f}.png`, 'stub');
if (!compare || process.env.STUB_COMPARE === 'writes') { mkdirSync('results', { recursive: true }); writeFileSync('results/latest.json', process.env.STUB_JSON && compare ? process.env.STUB_JSON : '{"pages":1,"findings":[]}'); }
STUB
cases() { : > "$W/calls"; rc=0; env TMPDIR="$W/tmp" "$@" "$REAL_NODE" "$QA/negative.test.ts" --case P2-24b,P2-24c,P2-24d --old "$W/stub-runner" > "$W/log" 2>&1 || rc=$?; }
cases STUB_COMPARE=writes; [[ $rc == 0 && "$(grep -c '^PASS' "$W/log")" == 3 ]]; ok "control: a comparison run that writes a clean result counts" $?
cases STUB_COMPARE=silent; [[ $rc == 1 && "$(grep -c '^FAIL ' "$W/log")" == 3 ]]; ok "a comparison run that writes no result fails, the result of the setup is not used" $?
cases STUB_COMPARE=writes STUB_JSON='{"pages":0,"findings":[]}'; [[ $rc == 1 && "$(grep -c '^FAIL ' "$W/log")" == 3 ]]; ok "a result without a page fails" $?
cases STUB_COMPARE=writes STUB_JSON='{"pages":1}'; [[ $rc == 1 && "$(grep -c '^FAIL ' "$W/log")" == 3 ]]; ok "a result without a findings list fails" $?
[[ -z "$(ls -A "$W/tmp")" ]]; ok "no temporary folder is left" $?
if [[ $fail == 0 ]]; then echo 'HARNESS SELF-TEST OK'; else echo 'HARNESS SELF-TEST FAILED'; fi; exit $fail
