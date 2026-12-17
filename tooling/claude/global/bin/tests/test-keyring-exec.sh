#!/usr/bin/env bash
# Self-test for keyring-exec.sh (reviews M-02, N-01). Never reads a real secret: real lookups stop at secret-tool
# (exit 65 no entry, 69 not installed); exec paths use --test-fake-secrets (a fixed non-secret value).
# Usage: test-keyring-exec.sh   (exit 0 = all pass)
set -uo pipefail
K="$(cd "$(dirname "$0")/.." && pwd)/keyring-exec.sh"
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
mkdir -p "$W/real" "$W/fake"
printf '#!/bin/sh\necho REAL ${TEST_ONLY_VAR:+var-set} "$@"\n' > "$W/real/tool"
printf '#!/bin/sh\necho FAKE\n' > "$W/fake/tool"
chmod 755 "$W/real/tool" "$W/fake/tool"
printf 'TEST_ONLY_VAR %s -y @scope/pkg@1.2.3\nSH_VAR /bin/bash\nREL_VAR tool -y @scope/pkg@1.2.3\n' "$W/real/tool" > "$W/allow"; chmod 600 "$W/allow"
sed 's/^TEST_SEAM=1$/TEST_SEAM=0/' "$K" > "$W/prod.sh"; chmod 755 "$W/prod.sh"
pass=0; fail=0
ok() { pass=$((pass+1)); }
no() { fail=$((fail+1)); echo "FAIL $*"; }
t() { # t <expected exit codes, comma-separated> <args after the test flags...>
  local exp="$1"; shift
  local got; "$K" --test-allowlist "$W/allow" "$@" >/dev/null 2>&1; got=$?
  [[ ",$exp," == *",$got,"* ]] && ok || no "expected $exp got $got: $*"
}
# usage and allowlist matching
t 64 TEST_ONLY_VAR
t 64 bad-name -- tool -y @scope/pkg@1.2.3
t 77 TEST_ONLY_VAR -- tool -y @scope/other@1.0.0
t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.4
t 77 OTHER_VAR -- tool -y @scope/pkg@1.2.3
t 77 REL_VAR -- tool -y @scope/pkg@1.2.3                 # entry without an absolute path never matches
t 77 TEST_ONLY_VAR -- "$W/fake/tool" -y @scope/pkg@1.2.3  # different absolute path
# shells, interpreters, wrappers, inline code
t 77 SH_VAR -- bash
t 77 SH_VAR -- /bin/sh -c 'echo x'
t 77 TEST_ONLY_VAR -- python3 -c 'print(1)'
t 77 TEST_ONLY_VAR -- node -e 1
t 77 TEST_ONLY_VAR -- env X=1 tool -y @scope/pkg@1.2.3
t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 -c 'id'
# allowlisted, real lookup: stops at secret-tool (no value ever read in this test)
t 65,69 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 --flag
# N-01 bypass 1: fake command earlier in the caller's PATH is never executed; the allowlisted absolute path is
out="$(PATH="$W/fake:$PATH" "$K" --test-allowlist "$W/allow" --test-fake-secrets TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"
[[ "$out" == "REAL var-set -y @scope/pkg@1.2.3" ]] && ok || no "PATH bypass: got '$out'"
# N-01 bypass 2: the installed copy ignores allowlist overrides from the environment and refuses test flags
out="$(AK_KEYRING_ALLOW="$W/allow" XDG_CONFIG_HOME="$W" HOME="$W" "$W/prod.sh" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"; rc=$?
[[ $rc != 0 && "$out" != *"$W"* && "$out" != *REAL* ]] && ok || no "env allowlist override: rc=$rc out='$out'"
"$W/prod.sh" --test-allowlist "$W/allow" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1; [[ $? == 64 ]] && ok || no "installed copy accepted --test-allowlist"
"$W/prod.sh" --test-fake-secrets TEST_ONLY_VAR -- tool >/dev/null 2>&1; [[ $? == 64 ]] && ok || no "installed copy accepted --test-fake-secrets"
# allowlist and command file permissions
chmod 666 "$W/allow"; t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3; chmod 600 "$W/allow"
chmod 777 "$W/real/tool"
"$K" --test-allowlist "$W/allow" --test-fake-secrets TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1; [[ $? == 77 ]] && ok || no "group/other-writable command not refused"
chmod 755 "$W/real/tool"
"$K" --test-allowlist "$W/missing" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1; [[ $? == 77 ]] && ok || no "missing allowlist not refused"
echo "keyring-exec self-test: pass=$pass fail=$fail"
(( fail == 0 ))
