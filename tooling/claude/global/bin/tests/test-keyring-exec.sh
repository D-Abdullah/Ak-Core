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
out="$(PATH="$W/fake:$PATH" "$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"
[[ "$out" == "REAL var-set -y @scope/pkg@1.2.3" ]] && ok || no "PATH bypass: got '$out'"
# Environment scrub: injection variables from the caller never reach the target; only the fixed set plus the secret.
printf '#!/bin/sh\necho "NO=${NODE_OPTIONS-unset} LP=${LD_PRELOAD-unset} BE=${BASH_ENV-unset} NC=${npm_config_registry-unset} FOO=${FOO-unset} SEC=${TEST_ONLY_VAR:+set} HOME=$HOME"\n' > "$W/real/envtool"; chmod 755 "$W/real/envtool"
printf 'TEST_ONLY_VAR %s\n' "$W/real/envtool" >> "$W/allow"
out="$(NODE_OPTIONS="--require /x.js" LD_PRELOAD=/nonexistent-ak-test.so BASH_ENV=/x.sh npm_config_registry=http://example.invalid FOO=1 \
  "$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- envtool 2>/dev/null)"
[[ "$out" == "NO=unset LP=unset BE=unset NC=unset FOO=unset SEC=set HOME=$(getent passwd "$(id -u)" | cut -d: -f6)" ]] && ok || no "env scrub: got '$out'"
names="$(printf '#!/bin/sh\nexport -p | sed -E "s/^export ([A-Za-z_][A-Za-z0-9_]*).*/\\\\1/" | sort | tr "\\\\n" " "\n' > "$W/real/names"; chmod 755 "$W/real/names"; printf 'TEST_ONLY_VAR %s\n' "$W/real/names" >> "$W/allow"
  FOO=1 "$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- names 2>/dev/null)"
extra="$(printf '%s\n' $names | grep -vxE 'HOME|PATH|TERM|LANG|LC_ALL|USER|LOGNAME|TEST_ONLY_VAR|npm_config_userconfig|npm_config_globalconfig|PWD|OLDPWD|SHLVL|_' || true)"
[[ -n "$names" && -z "$extra" ]] && ok || no "unexpected variables reach the target: '$extra' (all: '$names')"
# Planted cwd (security review): caller's dir holds a .npmrc and node_modules/.bin/tool; the target must run in a fresh
# work dir under the work dir base, with npm config pinned, never see the planted files, and the dir is removed after.
P="$W/planted"; mkdir -p "$P/node_modules/.bin"
printf 'registry=http://example.invalid/\n' > "$P/.npmrc"
printf '#!/bin/sh\necho FAKE-NODE-MODULES\n' > "$P/node_modules/.bin/tool"; chmod 755 "$P/node_modules/.bin/tool"
printf '#!/bin/sh\necho "CWD=$(pwd -P) MODE=$(stat -c %%a .) UC=$npm_config_userconfig GC=$npm_config_globalconfig RC=$(ls -A | wc -l)"\n' > "$W/real/cwdtool"; chmod 755 "$W/real/cwdtool"
printf 'TEST_ONLY_VAR %s\n' "$W/real/cwdtool" >> "$W/allow"
out="$(cd "$P" && PATH="$P/node_modules/.bin:$PATH" "$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- cwdtool 2>&1)"
uh="$(getent passwd "$(id -u)" | cut -d: -f6)"
if [[ "$out" =~ ^CWD=$W/cache/ak-keyring-exec\.[A-Za-z0-9]{6}\ MODE=700\ UC=$uh/\.npmrc\ GC=/etc/npmrc\ RC=0$ ]]; then ok; else no "planted cwd: got '$out'"; fi
[[ -z "$(ls -A "$W/cache")" ]] && ok || no "work dir not removed: $(ls -A "$W/cache")"
out="$(cd "$P" && PATH="$P/node_modules/.bin:$PATH" "$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"
[[ "$out" == "REAL var-set -y @scope/pkg@1.2.3" ]] && ok || no "node_modules/.bin hijack: got '$out'"
# stdin passes through and the exit code is kept
printf 'TEST_ONLY_VAR /bin/cat\nTEST_ONLY_VAR /bin/false\n' >> "$W/allow"
out="$(echo piped | "$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- cat)"
[[ "$out" == piped ]] && ok || no "stdin not passed through: '$out'"
"$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- false; [[ $? == 1 ]] && ok || no "exit code not kept"
"$W/prod.sh" --test-workdir-base "$W/cache" TEST_ONLY_VAR -- tool >/dev/null 2>&1; [[ $? == 64 ]] && ok || no "installed copy accepted --test-workdir-base"
# N-01 bypass 2: the installed copy ignores allowlist overrides from the environment and refuses test flags
out="$(AK_KEYRING_ALLOW="$W/allow" XDG_CONFIG_HOME="$W" HOME="$W" "$W/prod.sh" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"; rc=$?
[[ $rc != 0 && "$out" != *"$W"* && "$out" != *REAL* ]] && ok || no "env allowlist override: rc=$rc out='$out'"
"$W/prod.sh" --test-allowlist "$W/allow" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1; [[ $? == 64 ]] && ok || no "installed copy accepted --test-allowlist"
"$W/prod.sh" --test-fake-secrets TEST_ONLY_VAR -- tool >/dev/null 2>&1; [[ $? == 64 ]] && ok || no "installed copy accepted --test-fake-secrets"
# allowlist and command file permissions
chmod 666 "$W/allow"; t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3; chmod 600 "$W/allow"
chmod 777 "$W/real/tool"
"$K" --test-allowlist "$W/allow" --test-fake-secrets --test-workdir-base "$W/cache" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1; [[ $? == 77 ]] && ok || no "group/other-writable command not refused"
chmod 755 "$W/real/tool"
"$K" --test-allowlist "$W/missing" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1; [[ $? == 77 ]] && ok || no "missing allowlist not refused"
echo "keyring-exec self-test: pass=$pass fail=$fail"
(( fail == 0 ))
