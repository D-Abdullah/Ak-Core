#!/usr/bin/env bash
# test-validator-hardening.sh — regression tests for the Codex review of 2026-12-18 on the validator hang fix
# (ai/reviews/codex-review-20261218T191411Z-1380015.json): F-01 (AC-07 probe status), F-02 (bounded capture, no
# surviving writer), F-03 (built-in plugin classification), F-04 (version from stdout only).
# Usage: bash tooling/tests/test-validator-hardening.sh   (from the repository root; needs bash, awk, jq, timeout)
set -uo pipefail
REPO="$(git rev-parse --show-toplevel)" || exit 2
V="$REPO/tooling/validators/check-agent-setup.sh"
S="$(mktemp -d "${TMPDIR:-/tmp}/vh-test.XXXXXX")" || exit 2
trap 'rm -rf -- "$S"' EXIT
n=0; bad=0
ok() { n=$((n+1)); echo "PASS [$n] $1"; }
no() { n=$((n+1)); bad=$((bad+1)); echo "FAIL [$n] $1"; }
chk() { local name="$1"; shift; if "$@"; then ok "$name"; else no "$name"; fi; }

# Load only the helper functions (between CAP_KB= and the line after safev) from the validator under test.
sed -n '/^CAP_KB=/,/^safev()/p' "$V" > "$S/helpers.sh"
grep -q '^capped1()' "$S/helpers.sh" || { echo "helpers not found in $V" >&2; exit 2; }
# shellcheck disable=SC1091
PY="$(PATH=/usr/local/bin:/usr/bin:/bin command -v python3)"; AK_REAP="$REPO/tooling/lib/ak-reap.py"
source "$S/helpers.sh"
CAP_KB=64   # small cap for the tests

# F-02a: a child that keeps appending after the command exits 0 -> bounded size, bounded time, explicit overflow.
cat > "$S/runaway.sh" <<'EOF'
#!/usr/bin/env bash
( while :; do printf '%01024d\n' 0; done ) &
echo started
exit 0
EOF
chmod +x "$S/runaway.sh"
printf '#!/usr/bin/env bash\n( while :; do printf "%%01024d\\n" 0; done ) &\nsleep 1\nexit 0\n' > "$S/runaway.sh"
t0=$SECONDS; capped 10 "$S/o1" "$S/runaway.sh"; rc=$?; dt=$((SECONDS - t0))
sleep 1; sz1=$(stat -c %s "$S/o1"); sleep 1; sz2=$(stat -c %s "$S/o1")
chk "F-02: runaway descendant -> non-zero exit + overflow flag (got $rc)" test "$rc" != 0 -a "$CAPPED_OVERFLOW" = 1
chk "F-02: finished within 10 s (took ${dt}s)" test "$dt" -le 10
chk "F-02: capture withdrawn and not growing after return ($sz1 -> $sz2 bytes)" test "$sz1" = 0 -a "$sz2" = 0
chk "F-02: no process of the runaway script left" bash -c '! pgrep -fx "bash $1" >/dev/null' _ "$S/runaway.sh"

# F-02c (independent review A5): a slow writer far below the cap survives the command unless it is reaped.
printf '#!/usr/bin/env bash\n( while :; do echo tick; sleep 0.2; done ) &\nexit 0\n' > "$S/slow.sh"; chmod +x "$S/slow.sh"
capped 10 "$S/o3" "$S/slow.sh"; rc=$?
s1=$(stat -c %s "$S/o3"); sleep 1; s2=$(stat -c %s "$S/o3")
chk "F-02: slow writer below the cap -> exit 0, not overflow (rc=$rc)" test "$rc" = 0 -a "$CAPPED_OVERFLOW" = 0
chk "F-02: slow writer reaped, capture stops growing ($s1 -> $s2)" test "$s1" = "$s2"
chk "F-02: no survivor of the slow writer" bash -c '! pgrep -fx "bash $1" >/dev/null' _ "$S/slow.sh"
# Codex F-10: a descendant that starts its own session (out of the process group) and clears its environment is
# re-parented to the subreaper helper and killed too; the validator never reads another process's environment.
printf '#!/usr/bin/env bash\nsetsid env -i /bin/sleep 301 &\nexit 0\n' > "$S/escape.sh"; chmod +x "$S/escape.sh"
capped 10 "$S/o8" "$S/escape.sh"
chk "F-10: new-session, env-clearing descendant is killed" bash -c '! pgrep -fx "/bin/sleep 301" >/dev/null'
chk "F-10: the validator reads no /proc/<pid>/environ" bash -c '! grep -qE "/proc/[^ ]*/environ" "$1"' _ "$V"
t0=$SECONDS; capped 2 "$S/o9" /bin/sleep 30; rc=$?; dt=$((SECONDS - t0))
chk "F-10: time limit enforced by the helper (rc=$rc in ${dt}s)" test "$rc" = 124 -a "$dt" -le 6
# Codex re-review F-12: the shell enforces its own deadline even when the helper stalls (here: a helper that ignores
# its time limit).
printf 'import time\ntime.sleep(600)\n' > "$S/stall.py"
t0=$SECONDS; AK_REAP="$S/stall.py" capped 2 "$S/o10" /bin/true; rc=$?; dt=$((SECONDS - t0))
chk "F-12: stalled helper stopped by the shell deadline (rc=$rc in ${dt}s)" test "$rc" = 124 -a "$dt" -le 25
chk "F-12: stalled helper does not survive" bash -c '! pgrep -f -- "-I $1" >/dev/null' _ "$S/stall.py"
# Owner run 2026-12-19: the default helper path resolved to /lib/ak-reap.py (the validator runs from /), which made
# AC-03/06/07 fail. Run the real validator without AK_REAP and check that every capture could start the helper.
mkdir -p "$S/vh-home/.claude" "$S/vh-out"
( unset AK_REAP; timeout 200 "$V" --home "$S/vh-home" --claude-only "$S/vh-out" >/dev/null 2>"$S/vh.err" ); rc=$?
chk "default helper path: validator completes (rc=$rc)" test "$rc" -le 1
chk "default helper path: no 'can't open file' in the result" bash -c '! grep -rqs "open file" "$1" "$2"' _ "$S/vh-out" "$S/vh.err"
# A4: a descendant that clears its environment but stays in the process group is still killed.
printf '#!/usr/bin/env bash\nenv -i /bin/sleep 300 &\nexit 0\n' > "$S/envi.sh"; chmod +x "$S/envi.sh"
capped 10 "$S/o4" "$S/envi.sh"
chk "F-02: env-clearing descendant in the process group is killed" bash -c '! pgrep -fx "/bin/sleep 300" >/dev/null'
# A1: writes to other files above the cap are not cut.
printf '#!/usr/bin/env bash\nhead -c %s /dev/zero > "$1" && echo ok\n' $((64*1024*3)) > "$S/big.sh"; chmod +x "$S/big.sh"
capped 10 "$S/o5" "$S/big.sh" "$S/bigfile"; rc=$?
chk "F-02: a non-capture file over the cap is written in full (rc=$rc)" test "$rc" = 0 -a "$(stat -c %s "$S/bigfile")" = $((64*1024*3))
# A2: a command that exits 125 by itself keeps its status and is not reported as overflow.
capped 5 "$S/o6" bash -c 'exit 125'; rc=$?
chk "F-02: own exit 125 kept, no overflow flag (rc=$rc, flag=$CAPPED_OVERFLOW)" test "$rc" = 125 -a "$CAPPED_OVERFLOW" = 0
# A2: output of exactly the cap is not overflow.
capped 5 "$S/o7" head -c $((64*1024)) /dev/zero; rc=$?
chk "F-02: output of exactly the cap is accepted (rc=$rc)" test "$rc" = 0 -a "$CAPPED_OVERFLOW" = 0

# F-02b: a silent child holding stdout and stderr open must not block the call.
printf '#!/usr/bin/env bash\nsleep 300 &\necho done\nexit 0\n' > "$S/silent.sh"; chmod +x "$S/silent.sh"
t0=$SECONDS; capped1 10 "$S/o2" "$S/silent.sh"; rc=$?; dt=$((SECONDS - t0))
chk "F-02: silent child holding stdout/stderr -> exit 0 in ${dt}s" test "$rc" = 0 -a "$dt" -le 5
chk "F-02: silent child was reaped" bash -c '! pgrep -f "^sleep 300$" >/dev/null'

# F-04: a warning on stderr never reaches the recorded version.
printf '#!/usr/bin/env bash\necho "WARNING: $RANDOM" >&2\necho "tool 1.2.3"\n' > "$S/ver.sh"; chmod +x "$S/ver.sh"
capped1 5 "$S/v1" "$S/ver.sh"; a="$(head -1 "$S/v1")"; capped1 5 "$S/v2" "$S/ver.sh"; b="$(head -1 "$S/v2")"
chk "F-04: version line is stdout only and stable ('$a')" test "$a" = "tool 1.2.3" -a "$a" = "$b"
chk "F-04: the validator uses capped1 for both version probes" \
  bash -c "grep -c 'capped1 20 \"\$WD/[cx]v\"' '$V' | grep -qx 2"

# F-03: classification of 'claude plugin list' output.
awk_prog="$(python3 -I -c 'import sys; s=open(sys.argv[1]).read(); a=s.index("    awk \x27{ gsub(")+9; b=s.index("\x27 \"$WD/plist\"", a); print(s[a:b])' "$V")"
[[ -n "$awk_prog" ]] || { no "F-03: classifier program not found in the validator"; awk_prog='{}'; }
cat > "$S/plist" <<'EOF'
Built-in plugins:

  ❯ trusted@builtin
    Status: ✔ enabled

Installed plugins:

  ❯ unexpected@builtin
    Status: ✔ enabled

  ❯ external@builtin-fork
    Status: ✔ enabled
EOF
awk "$awk_prog" "$S/plist" > "$S/cls"
chk "F-03: exactly one built-in (trusted@builtin)" bash -c "grep '^B ' '$S/cls' | tr '\n' ' ' | grep -qx 'B trusted@builtin '"
chk "F-03: unexpected@builtin in another section is scored" grep -qx 'S unexpected@builtin' "$S/cls"
chk "F-03: external@builtin-fork is scored" grep -qx 'S external@builtin-fork' "$S/cls"
printf 'Something new:\n  ❯ odd@builtin\n' > "$S/plist2"; awk "$awk_prog" "$S/plist2" > "$S/cls2"
printf 'Built-in plugins:  \r\n  \033[1m❯ coloured@builtin\033[0m\r\n' > "$S/plist3"; awk "$awk_prog" "$S/plist3" > "$S/cls3"
chk "F-03: CRLF, ANSI colour and trailing blanks in the header still classify built-ins" grep -qx 'B coloured@builtin' "$S/cls3"
chk "F-03: unknown section fails closed (scored)" grep -qx 'S odd@builtin' "$S/cls2"

# F-01: a probe that prints a valid "forbidden" decision and then fails or times out is a FAIL, not a PASS.
mkdir -p "$S/bin" "$S/home" "$S/out"
for mode in fail hang; do
  { echo '#!/usr/bin/env bash'
    echo 'if [[ "${1:-}" == execpolicy ]]; then echo "{\"decision\":\"forbidden\"}"'
    [[ "$mode" == fail ]] && echo '  exit 1; fi' || echo '  exec sleep 120; fi'
    echo 'echo "codex-cli 0.0.0"'; } > "$S/bin/codex"
  chmod +x "$S/bin/codex"; rm -f "$S/out"/*
  PATH="$S/bin:$PATH" timeout 200 "$V" --home "$S/home" --with-codex "$S/out" >/dev/null 2>&1
  f="$(ls "$S/out"/agent-setup-check-* 2>/dev/null | head -1)"
  line="$(grep '^AC-07' "$f" 2>/dev/null)"
  want='failed (exit 1)'; [[ "$mode" == hang ]] && want='timed out'
  chk "F-01: probe that prints forbidden then $mode -> AC-07 FAIL naming '$want'" \
    bash -c "[[ \"\$1\" == 'AC-07  FAIL'* && \"\$1\" == *\"rules probe 'git push origin main' $want\"* ]]" _ "$line"
  chk "F-01: evidence report completed ($mode)" bash -c "grep -q '^# result:' '$f'"
  chk "F-01: project rules probe (gate approval) also reported as $mode" \
    bash -c "[[ \"\$1\" == *\"project rules probe (gate approval) $want\"* ]]" _ "$line"
done

echo "SUMMARY steps=$n pass=$((n - bad)) fail=$bad"
(( bad == 0 ))
