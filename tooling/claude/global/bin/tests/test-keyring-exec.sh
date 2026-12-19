#!/usr/bin/env bash
# Self-test for keyring-exec.sh (reviews M-02, N-01, security review, Codex review R-07..R-09).
# Never queries the real keyring: every call uses a --test-* flag or a copy whose provider path is rewritten.
# Fake-backend runs use a copy whose fixed provider path points at a trap; the production lookup path runs only in an
# isolated test build whose provider, allowlist and work dir lines are rewritten (Codex review R-34, R-35, R-56). The installed-copy checks use a copy
# whose provider is the trap, so no self-test can reach the real keyring.
# Usage: test-keyring-exec.sh   (exit 0 = all pass)
set -uo pipefail
K="$(cd "$(dirname "$0")/.." && pwd)/keyring-exec.sh"
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
mkdir -p "$W/real" "$W/fake" "$W/trap" "$W/cache"; chmod 755 "$W" "$W/real" "$W/fake" "$W/trap"; chmod 700 "$W/cache"
sha() { sha256sum < "$1" | cut -d' ' -f1; }
mk() { printf '#!/bin/sh\n%s\n' "$2" > "$W/real/$1"; chmod 755 "$W/real/$1"; }
mk tool 'echo REAL ${TEST_ONLY_VAR:+var-set} "$@"'
mk envtool 'echo "NO=${NODE_OPTIONS-unset} LP=${LD_PRELOAD-unset} BE=${BASH_ENV-unset} NC=${npm_config_registry-unset} FOO=${FOO-unset} SEC=${TEST_ONLY_VAR:+set} HOME=$HOME"'
mk names 'export -p | sed -E "s/^export ([A-Za-z_][A-Za-z0-9_]*).*/\1/" | sort | tr "\n" " "'
mk cwdtool 'echo "CWD=$(pwd -P) MODE=$(stat -c %a .) UC=$npm_config_userconfig GC=$npm_config_globalconfig RC=$(ls -A | wc -l)"'
mk failtool 'exit 3'
mk cattool 'cat'
mk bothtool 'echo "A=${VAR_A-unset} B=${VAR_B-unset}"'
printf '#!/bin/sh\n{ echo "CALL $*"; env | cut -d= -f1 | sort | tr "\\n" " "; echo; env | grep -c "^.*=sec-" ; } >> "%s/prov.log"\necho "sec-$5"\n' "$W" > "$W/real/prov"; chmod 755 "$W/real/prov"
printf '#!/bin/sh\necho FAKE\n' > "$W/fake/tool"; chmod 755 "$W/fake/tool"
printf '#!/bin/sh\necho LIVE-LOOKUP >> "%s/live"\nexit 1\n' "$W" > "$W/trap/secret-tool"; chmod 755 "$W/trap/secret-tool"
ent() { # ent <var> <name> <argv json>
  printf '{"var":"%s","command":"%s","exec":"%s","pathDir":"%s","sha256":"%s","argv":%s}' "$1" "$2" "$W/real/$2" "$W/real" "$(sha "$W/real/$2")" "$3"
}
{
  printf '{"entries":['
  ent TEST_ONLY_VAR tool '["-y","@scope/pkg@1.2.3"]'; printf ','
  ent TEST_ONLY_VAR envtool '[]'; printf ','
  ent TEST_ONLY_VAR names '[]'; printf ','
  ent TEST_ONLY_VAR cwdtool '[]'; printf ','
  ent TEST_ONLY_VAR failtool '[]'; printf ','
  ent TEST_ONLY_VAR cattool '[]'; printf ','
  ent VAR_A bothtool '[]'; printf ','
  ent VAR_B bothtool '[]'; printf ','
  printf '{"var":"SH_VAR","command":"bash","exec":"/bin/bash","sha256":"%s","argv":[]},' "$(sha /bin/bash)"
  printf '{"var":"REL_VAR","command":"tool","exec":"tool","sha256":"%s","argv":["-y","@scope/pkg@1.2.3"]}' "$(sha "$W/real/tool")"
  printf ']}\n'
} > "$W/allow"; chmod 600 "$W/allow"
sed -e 's/^TEST_SEAM=1$/TEST_SEAM=0/' -e "s#^SECRET_TOOL_BIN=.*#SECRET_TOOL_BIN=$W/trap/secret-tool#" "$K" > "$W/prod.sh"; chmod 755 "$W/prod.sh"
sed -e "s#^SECRET_TOOL_BIN=.*#SECRET_TOOL_BIN=$W/trap/secret-tool#" "$K" > "$W/ktrap.sh"; chmod 755 "$W/ktrap.sh"
TF=(--test-allowlist "$W/allow" --test-workdir-base "$W/cache")
pass=0; fail=0
ok() { pass=$((pass+1)); }
no() { fail=$((fail+1)); echo "FAIL $*"; }
t() { # t <expected exit codes> <args...>
  local exp="$1"; shift; local got
  PATH="$W/trap:$PATH" "$K" "${TF[@]}" "$@" >/dev/null 2>&1; got=$?
  [[ ",$exp," == *",$got,"* ]] && ok || no "expected $exp got $got: $*"
}
# usage and exact argv matching (R-08)
t 64 TEST_ONLY_VAR
t 64 bad-name -- tool -y @scope/pkg@1.2.3
t 0  TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3
t 77 TEST_ONLY_VAR -- tool -y @scope/other@1.0.0
t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.4
t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 --extra          # no unrestricted suffix
t 77 TEST_ONLY_VAR -- tool "-y @scope/pkg@1.2.3"                 # argument boundaries count
t 77 TEST_ONLY_VAR -- tool -y "@scope/pkg@1.2.3 --registry=x"
t 77 TEST_ONLY_VAR -- tool -y
t 77 OTHER_VAR -- tool -y @scope/pkg@1.2.3
t 77 REL_VAR -- tool -y @scope/pkg@1.2.3                         # entry without an absolute exec never matches
t 77 TEST_ONLY_VAR -- "$W/fake/tool" -y @scope/pkg@1.2.3
# shells, interpreters, wrappers, inline code
t 77 SH_VAR -- bash
t 77 SH_VAR -- /bin/sh -c 'echo x'
t 77 TEST_ONLY_VAR -- python3 -c 'print(1)'
t 77 TEST_ONLY_VAR -- node -e 1
t 77 TEST_ONLY_VAR -- env X=1 tool -y @scope/pkg@1.2.3
# R-07/R-35: a fake-backend run never reaches the provider (a copy whose provider path is the trap)
"$W/ktrap.sh" "${TF[@]}" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1
[[ $? == 0 && ! -e "$W/live" ]] && ok || no "a fake-backend run reached the provider"
# R-34/R-35: production lookup path with an instrumented provider; an exported 'val' and the first secret must not
# reach the second lookup; the provider sees only HOME, PATH and the session-bus variables
# isolated test build (R-56): provider, allowlist and work dir base are rewritten in a copy; no runtime flag involved
sed -e 's/^TEST_SEAM=1$/TEST_SEAM=0/' -e "s#^SECRET_TOOL_BIN=.*#SECRET_TOOL_BIN=$W/real/prov#" \
  -e "s#^ALLOW=.*#ALLOW=$W/allow#" -e "s#^WBASE=.*#WBASE=$W/cache#" "$K" > "$W/provbuild.sh"; chmod 755 "$W/provbuild.sh"
grep -qx "SECRET_TOOL_BIN=$W/real/prov" "$W/provbuild.sh" && grep -qx "ALLOW=$W/allow" "$W/provbuild.sh" && ok || no "cannot build the provider test copy"
out="$(val=LEAKED-OLD-VALUE VAR_A=caller-a DBUS_SESSION_BUS_ADDRESS=unix:path=/nonexistent "$W/provbuild.sh" VAR_A,VAR_B -- bothtool 2>&1)"
[[ "$out" == "A=sec-VAR_A B=sec-VAR_B" ]] && ok || no "provider path: got '$out'"
[[ "$(grep -c '^CALL lookup service ak-setup account VAR_' "$W/prov.log")" == 2 ]] && ok || no "provider not called twice"
pn="$(sed -n 2p "$W/prov.log") $(sed -n 5p "$W/prov.log")"
extra="$(printf '%s\n' $pn | grep -vxE 'HOME|PATH|DBUS_SESSION_BUS_ADDRESS|XDG_RUNTIME_DIR|PWD|SHLVL|_' || true)"
[[ -z "$extra" ]] && ok || no "provider saw extra variables: '$extra'"
[[ "$(sed -n 3p "$W/prov.log")$(sed -n 6p "$W/prov.log")" == 00 ]] && ok || no "a secret reached a provider call"
! grep -q 'LEAKED-OLD-VALUE\|caller-a' "$W/prov.log" && ok || no "inherited value reached the provider"
[[ ! -e "$W/live" ]] && ok || no "trap reached"
# R-56: no runtime option selects a provider. The trap copy keeps TEST_SEAM=1; a provider flag must be refused before
# any lookup, and combining it with a test allowlist must not re-enable the production path.
"$W/ktrap.sh" --test-allowlist "$W/allow" --test-secret-tool "$W/trap/secret-tool" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1
[[ $? == 64 && ! -e "$W/live" ]] && ok || no "R-56: a provider flag reached the lookup (or was accepted)"
"$W/ktrap.sh" --test-secret-tool "$W/trap/secret-tool" --test-allowlist "$W/allow" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1
[[ $? == 64 && ! -e "$W/live" ]] && ok || no "R-56: provider flag first was accepted"
! grep -q -- '--test-secret-tool' "$K" && ok || no "R-56: the wrapper still knows a provider flag"
# digest pinning: a changed target is refused
cp "$W/real/tool" "$W/tool.bak"; printf '# changed\n' >> "$W/real/tool"
t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3
cp "$W/tool.bak" "$W/real/tool"; chmod 755 "$W/real/tool"
# PATH hijack: the allowlisted file runs, not a fake earlier in PATH
out="$(PATH="$W/fake:$PATH" "$K" "${TF[@]}" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"
[[ "$out" == "REAL var-set -y @scope/pkg@1.2.3" ]] && ok || no "PATH bypass: got '$out'"
# environment scrub
out="$(NODE_OPTIONS="--require /x.js" LD_PRELOAD=/nonexistent-ak-test.so BASH_ENV=/x.sh npm_config_registry=http://example.invalid FOO=1 \
  "$K" "${TF[@]}" TEST_ONLY_VAR -- envtool 2>/dev/null)"
[[ "$out" == "NO=unset LP=unset BE=unset NC=unset FOO=unset SEC=set HOME=$(getent passwd "$(id -u)" | cut -d: -f6)" ]] && ok || no "env scrub: got '$out'"
names="$(FOO=1 "$K" "${TF[@]}" TEST_ONLY_VAR -- names 2>/dev/null)"
extra="$(printf '%s\n' $names | grep -vxE 'HOME|PATH|TERM|LANG|LC_ALL|USER|LOGNAME|TEST_ONLY_VAR|npm_config_userconfig|npm_config_globalconfig|PWD|OLDPWD|SHLVL|_' || true)"
[[ -n "$names" && -z "$extra" ]] && ok || no "unexpected variables reach the target: '$extra'"
# R-09: secrets are not exported in the wrapper itself (helper processes cannot inherit them)
# (static check: the only `export "$v=` in the wrapper is inside the subshell that execs the target)
[[ "$(grep -c 'export "\$v=' "$K")" == 1 ]] && grep -qE '^\( for v in "\$\{!SEC\[@\]\}"; do export "\$v=\$\{SEC\[\$v\]\}"; done; exec "\$target"' "$K" \
  && ok || no "secrets exported outside the target subshell"
# planted cwd: fresh 700 work dir, pinned npm config, removed afterwards
P="$W/planted"; mkdir -p "$P/node_modules/.bin"
printf 'registry=http://example.invalid/\n' > "$P/.npmrc"
printf '#!/bin/sh\necho FAKE-NODE-MODULES\n' > "$P/node_modules/.bin/tool"; chmod 755 "$P/node_modules/.bin/tool"
out="$(cd "$P" && PATH="$P/node_modules/.bin:$PATH" "$K" "${TF[@]}" TEST_ONLY_VAR -- cwdtool 2>&1)"
uh="$(getent passwd "$(id -u)" | cut -d: -f6)"
if [[ "$out" =~ ^CWD=$W/cache/ak-keyring-exec\.[A-Za-z0-9]{6}\ MODE=700\ UC=$uh/\.npmrc\ GC=/etc/npmrc\ RC=0$ ]]; then ok; else no "planted cwd: got '$out'"; fi
out="$(cd "$P" && PATH="$P/node_modules/.bin:$PATH" "$K" "${TF[@]}" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"
[[ "$out" == "REAL var-set -y @scope/pkg@1.2.3" ]] && ok || no "node_modules/.bin hijack: got '$out'"
# stdin passthrough; exit code kept; R-09 work dir removed on a failing target and on a refused request
out="$(echo piped | "$K" "${TF[@]}" TEST_ONLY_VAR -- cattool)"
[[ "$out" == piped ]] && ok || no "stdin not passed through: '$out'"
"$K" "${TF[@]}" TEST_ONLY_VAR -- failtool >/dev/null 2>&1; [[ $? == 3 ]] && ok || no "exit code not kept"
[[ -z "$(ls -A "$W/cache")" ]] && ok || no "work dir left behind: $(ls -A "$W/cache")"
# installed copy: test flags refused, env allowlist overrides ignored
out="$(AK_KEYRING_ALLOW="$W/allow" XDG_CONFIG_HOME="$W" HOME="$W" "$W/prod.sh" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 2>&1)"; rc=$?
[[ $rc != 0 && "$out" != *"$W"* && "$out" != *REAL* ]] && ok || no "env allowlist override: rc=$rc out='$out'"
[[ ! -e "$W/live" ]] && ok || no "installed-copy run reached a provider"
for f in --test-allowlist --test-fake-secrets --test-workdir-base --test-secret-tool; do
  "$W/prod.sh" "$f" "$W/allow" TEST_ONLY_VAR -- tool >/dev/null 2>&1; [[ $? == 64 ]] && ok || no "installed copy accepted $f"
done
# permissions
chmod 666 "$W/allow"; t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3; chmod 600 "$W/allow"
chmod 777 "$W/real/tool"; t 77 TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3; chmod 755 "$W/real/tool"
"$K" --test-allowlist "$W/missing" TEST_ONLY_VAR -- tool -y @scope/pkg@1.2.3 >/dev/null 2>&1; [[ $? == 77 ]] && ok || no "missing allowlist not refused"
echo "keyring-exec self-test: pass=$pass fail=$fail"
(( fail == 0 ))
