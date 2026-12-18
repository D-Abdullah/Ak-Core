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
t0=$SECONDS; capped 10 "$S/o1" "$S/runaway.sh"; rc=$?; dt=$((SECONDS - t0))
sleep 1; sz1=$(stat -c %s "$S/o1"); sleep 1; sz2=$(stat -c %s "$S/o1")
chk "F-02: runaway descendant -> exit 125 (got $rc)" test "$rc" = 125
chk "F-02: finished within 10 s (took ${dt}s)" test "$dt" -le 10
chk "F-02: capture withdrawn and not growing after return ($sz1 -> $sz2 bytes)" test "$sz1" = 0 -a "$sz2" = 0
chk "F-02: no process left carrying the marker" bash -c '! grep -lz "^AK_CAPPED_ID=" /proc/[0-9]*/environ 2>/dev/null | grep -q .'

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
awk_prog="$(python3 -I -c 'import sys; s=open(sys.argv[1]).read(); a=s.index("    awk \x27/^[^[:space:]]")+9; b=s.index("\x27 \"$WD/plist\"", a); print(s[a:b])' "$V")"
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
done

echo "SUMMARY steps=$n pass=$((n - bad)) fail=$bad"
(( bad == 0 ))
