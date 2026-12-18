#!/usr/bin/env bash
# Test runner for the agent-setup redesign (temp homes only; never the real home). Writes one log with exit codes.
# Round 8: Codex review 2 (R-23..R-51). Positive flows use REAL age (identity on /var/tmp, ext4); stub age only in
# negative tests through the test seams.
set -uo pipefail
REPO=~/projects/AK-Core
SP=<scratch>
S="$SP/t2"
E="$REPO/ai/prep/evidence/setup-redesign/round8"
rm -rf "$S" "$E"; mkdir -p "$S" "$E"
STUB="$S/stub"; mkdir -p "$STUB"
cat > "$STUB/age" <<'X'
#!/usr/bin/env bash
# TEST STUB (negative tests only): no encryption; copies input to output
out=""; in=""
while (( $# )); do case "$1" in -o) out="$2"; shift;; -r|-R|-i) shift;; -d) ;; *) in="$1";; esac; shift; done
if [[ -n "$out" ]]; then cat "${in:-/dev/stdin}" > "$out"; else cat "${in:-/dev/stdin}"; fi
X
cat > "$STUB/age-keygen" <<'X'
#!/usr/bin/env bash
# TEST STUB: fake identity
if [[ "${1:-}" == -y ]]; then echo age1teststubrecipient; exit 0; fi
if [[ "${1:-}" == -o ]]; then umask 077; echo "AGE-SECRET-KEY-1TESTSTUB" > "$2"; exit 0; fi
echo "AGE-SECRET-KEY-1TESTSTUB"
X
chmod 755 "$STUB/age" "$STUB/age-keygen"
IDD="$(mktemp -d /var/tmp/ak-setup-test.XXXXXX)"; trap 'rm -rf "$IDD"' EXIT
ID="$IDD/offline/ak-setup-age-identity.txt"
LOG="$E/test-run.log"; : > "$LOG"
n=0; okc=0; bad=0
UN="$(id -un)"
red() { sed -e "s#$S#<tmp>#g; s#$SP#<tmp>#g; s#$IDD#<idtmp>#g; s#$REPO#<repo>#g; s#$HOME#~#g; s#-home-$UN-#-<home>-#g; s#$UN#<user>#g"; }
step() { # step <name> <expected exit (or 'any')> <cmd...>
  local name="$1" exp="$2"; shift 2; n=$((n+1))
  { echo; echo "### [$n] $name"; echo "\$ $*" | red; } >> "$LOG"
  "$@" > "$S/out.txt" 2>&1; local rc=$?
  red < "$S/out.txt" >> "$LOG"; cp "$S/out.txt" "$S/last.txt"
  echo "exit=$rc (expected $exp)" >> "$LOG"
  if [[ "$exp" == any || "$rc" == "$exp" ]]; then okc=$((okc+1)); echo "PASS [$n] $name (exit=$rc)"; else bad=$((bad+1)); echo "FAIL [$n] $name (exit=$rc, expected $exp)"; tail -6 "$S/out.txt" | red | sed 's/^/      /'; fi
}
assert() { step "$1" 0 "${@:2}"; }
MEMDIR=".claude/projects/$(printf '%s' "$REPO" | sed 's/[^A-Za-z0-9]/-/g')/memory"
seed() { # seed <home> : legacy state with a fake env value, a remap and the harness marker
  local h="$1"; mkdir -p "$h/$MEMDIR" "$h/.codex" "$h/.config/Claude"
  : > "$h/.ak-setup-test-home"
  printf '# dummy memory (non-secret test file)\n' > "$h/$MEMDIR/MEMORY.md"
  printf '{"model":"opusplan","agent":"x:y","env":{"DUMMY_TOKEN_NAME":"not-a-secret-test-value"},"permissions":{"defaultMode":"auto","allow":["Bash(cat *)"]},"hooks":{"PreToolUse":[{"matcher":"Bash","hooks":[{"type":"command","command":"\\"$HOME/.claude/hooks/ak-guard-bash.sh\\""}]}]},"enabledPlugins":{"caveman@caveman":true},}\n' > "$h/.claude/settings.json"
  printf '{"projects":{"/tmp/x":{"mcpServers":{"old":{"command":"true"}}}},"mcpServers":{"old-server":{"command":"true"}}}\n' > "$h/.claude.json"
  printf 'model = "old-model"\n' > "$h/.codex/config.toml"
  printf '# PROFILE-SECRET-MARKER test value\nmodel = "x"\n' > "$h/.codex/ak-review.config.toml"
  printf '{"theme":"dark"}\n' > "$h/.config/Claude/config.json"
  printf 'alias ll="ls -l"\nexport ANTHROPIC_BASE_URL="http://example.invalid"\n' > "$h/.zshrc"
}
snap() { (cd "$1" && find . -path ./backups -prune -o \( -type f -o -type l -o -type d \) -print | LC_ALL=C sort | while IFS= read -r f; do if [[ -f "$f" && ! -L "$f" ]]; then sha256sum "$f"; else echo "entry $f"; fi; done); }
export -f snap
same() { diff <(snap "$1") "$2" >/dev/null; }
export -f same
I=tooling/install-agent-setup.sh; RB=tooling/rollback-agent-setup.sh; V=tooling/validators/check-agent-setup.sh
TSA=(--test-stub-age "$STUB")
bk() { ls -d "$1"/backups/ak-setup/2* | head -1; }
export -f bk

cd "$REPO"
# --- static and self-tests ---
SCRIPTS=($I $RB tooling/lib/ak-setup-lib.sh $V tooling/claude/global/hooks/*.sh tooling/claude/global/hooks/tests/*.sh tooling/claude/global/bin/*.sh tooling/claude/global/bin/tests/*.sh tooling/codex/rules/tests/*.sh)
for f in "${SCRIPTS[@]}"; do assert "bash -n ${f#tooling/}" bash -n "$f"; done
assert "shellcheck -S warning (only the intentional SC2088 display-tilde notes in the validator)" bash -c "out=\$(shellcheck -S warning -x ${SCRIPTS[*]} 2>&1); echo \"\$out\" | grep -oE 'SC[0-9]+' | sort | uniq -c; ! echo \"\$out\" | grep -oE 'SC[0-9]+' | grep -vx SC2088 | grep -q . && ! echo \"\$out\" | grep -E '^In ' | grep -v check-agent-setup.sh | grep -q ."
assert "JSON parse" bash -c 'for f in tooling/claude/global/*.json tooling/claude/project/*.json; do jq empty "$f" || exit 1; done; echo ok'
assert "TOML parse" bash -c 'for f in tooling/codex/*.toml; do python3 -c "import sys,tomllib; tomllib.load(open(sys.argv[1],\"rb\"))" "$f" || exit 1; done; echo ok'
assert "global guard self-test (R-14, R-41, R-42, R-43)" tooling/claude/global/hooks/tests/test-guard.sh
assert "keyring-exec self-test (R-07..R-10, R-34, R-35)" tooling/claude/global/bin/tests/test-keyring-exec.sh
assert "codex rules self-test (R-15, R-43)" tooling/codex/rules/tests/test-rules.sh
assert "real age is installed and package-owned" bash -c 'command -v age && dpkg -S "$(command -v age)" && age --version'
assert "baseline: allowUnsandboxedCommands=false, no fake rule, no gate rule" jq -e '.sandbox.allowUnsandboxedCommands == false and ([.permissions.deny[] | select(test("dangerouslyDisableSandbox|approve"))] | length == 0)' tooling/claude/global/settings.baseline.json
assert "R-11/R-12: plugins TRIAL-pending and disabled; defaultMode default" bash -c 'jq -e "[.user[],.project[]] | all(.status == \"TRIAL-pending\")" tooling/claude/global/plugins.lock.json && jq -s -e "[.[].enabledPlugins // {} | .[]] | all(. == false)" tooling/claude/global/settings.baseline.json tooling/claude/project/settings.delta.json && jq -e ".permissions.defaultMode == \"default\"" tooling/claude/global/settings.baseline.json'
assert "R-44: lock records the complete project MCP definition" jq -e --slurpfile m .mcp.json '.projectMcp == $m[0].mcpServers' tooling/claude/global/plugins.lock.json
assert "R-50/R-21: no user name, personal mount or home path in setup docs and evidence" bash -c "! grep -rlE '$UN|/run/media/[a-z]|/home/' ai/prep/setup-redesign ai/prep/evidence/setup-redesign --include=*.md --include=*.txt --include=*.log | grep -v round8"

# --- seams and identity (R-04, R-29, R-30) ---
H0="$S/h0"; mkdir -p "$H0"
step "R-04: --test-stub-age refused without the harness marker" 64 $I --dry-run --home "$H0" "${TSA[@]}"
step "R-04: --test-stub-age refused for the real (passwd) home (dry-run, dies before any write)" 64 $I --dry-run --home "$HOME" "${TSA[@]}"
step "R-26: home that resolves to / refused" 64 $I --dry-run --home "$S/../../../../../.."
ln -s / "$S/rootlink"; step "R-26: symlink to / as home refused" 64 $I --dry-run --home "$S/rootlink"
mkdir -p "$S/hdr"; cat > "$S/hdr/age" <<'X'
#!/usr/bin/env bash
# TEST: writes the age header but does not encrypt (round-trips its input)
out=""; in=""; dec=0
while (( $# )); do case "$1" in -o) out="$2"; shift;; -r|-R|-i) shift;; -d) dec=1;; *) in="$1";; esac; shift; done
src="${in:-/dev/stdin}"
if (( dec )); then data="$(tail -n +2 "$src")"; else data="$(printf 'age-encryption.org/v1\n'; cat "$src")"; fi
if [[ -n "$out" ]]; then printf '%s\n' "$data" > "$out"; else printf '%s\n' "$data"; fi
X
chmod 755 "$S/hdr/age"; ln -s "$STUB/age-keygen" "$S/hdr/age-keygen"
H7="$S/h7"; seed "$H7"; snap "$H7" > "$S/h7.before"
step "R-29: header-preserving non-encrypting age (test-age-dir, behaviour checks on) -> refused" 0 bash -c "$I --fresh --with-codex --home $H7 --age-identity $IDD/id7/id.txt --test-age-dir $S/hdr; rc=\$?; echo rc=\$rc; [ \$rc -ne 0 ] && grep -q 'behavioural encryption check' $S/out.txt" 
assert "R-29: home unchanged, no backup" bash -c "same $H7 $S/h7.before && [ -z \"\$(ls -A $H7/backups/ak-setup 2>/dev/null)\" ]"
mkdir -p "$S/fakepath"; ln -s "$STUB/age" "$S/fakepath/age"; ln -s "$STUB/age-keygen" "$S/fakepath/age-keygen"
step "R-29: a fake age first on the caller PATH is ignored (fresh, real age from the fixed PATH)" 0 env PATH="$S/fakepath:$PATH" $I --fresh --with-codex --home "$H7" --age-identity "$ID"; cp "$S/last.txt" "$S/run.txt"
assert "R-29/R-33: backup is real age output; README records /usr/bin/age with sha256 and package" bash -c "b=\$(bk $H7) && head -c 21 \$b/backup.tar.zst.age | grep -q age-encryption.org/v1 && grep -qE 'age /usr/bin/age sha256=[0-9a-f]{64} package=age ' \$b/README.txt && grep -qE 'zstd /usr/bin/zstd sha256=' \$b/README.txt"
assert "R-24: production run printed the completion line" grep -q '^done: ' "$S/run.txt"
step "R-30: rollback with an identity inside the home -> refused" 1 $RB --home "$H7" --age-identity "$H7/.config/id.txt" "$(basename "$(bk "$H7")")"
cp "$ID" "$IDD/loose.txt"; chmod 644 "$IDD/loose.txt"
step "R-30: rollback with an identity readable by others -> refused" 1 $RB --home "$H7" --age-identity "$IDD/loose.txt" "$(basename "$(bk "$H7")")"

# --- --fresh, real age ---
H3="$S/h3"; seed "$H3"; snap "$H3" > "$S/h3.before"
step "fresh dry-run without identity" 0 $I --fresh --with-codex --dry-run --home "$H3"
step "fresh dry-run with identity" 0 $I --fresh --with-codex --dry-run --home "$H3" --age-identity "$ID"
assert "R-25: dry-runs leave the home byte-identical (no lock, work or quarantine dir)" same "$H3" "$S/h3.before"
step "fresh real, no --age-identity -> refused" 1 $I --fresh --with-codex --home "$H3"
step "fresh real, identity inside home -> refused" 1 $I --fresh --with-codex --home "$H3" --age-identity "$H3/.config/ak-setup/id.txt"
step "N-04: identity on /tmp (tmpfs) -> refused" 1 $I --fresh --with-codex --home "$H3" --age-identity "$S/id-on-tmpfs.txt"
step "N-04: identity on /dev/shm -> refused" 1 $I --fresh --with-codex --home "$H3" --age-identity /dev/shm/ak-id.txt
assert "home unchanged after refusals" bash -c "same $H3 $S/h3.before && [ ! -d $H3/backups ]"

# staging and validation failures stop before any change (M-01, R-05, R-11, R-36)
R2="$S/repo-copy"; mkdir -p "$R2/ai/prep" "$R2/.codex"; cp -a tooling "$R2/"; cp -a .codex/rules "$R2/.codex/"; cp ai/prep/DECISIONS.md "$R2/ai/prep/"
printf '{ broken json\n' > "$R2/tooling/claude/global/settings.baseline.json"
step "M-01: broken baseline in repo copy -> refused" 1 "$R2/$I" --fresh --with-codex --home "$H3" --age-identity "$ID"
cp tooling/claude/global/settings.baseline.json "$R2/tooling/claude/global/"
mv "$R2/tooling/codex/rules/ak-protected.rules" "$S/rules.bak"
step "R-36: Codex rules file missing (rules dir still has its tests) -> refused" 1 "$R2/$I" --fresh --with-codex --home "$H3" --age-identity "$ID"
mv "$S/rules.bak" "$R2/tooling/codex/rules/ak-protected.rules"
rm "$R2/tooling/claude/global/agents/spec-reader.md"
step "R-36: one agent file missing -> refused" 1 "$R2/$I" --fresh --with-codex --home "$H3" --age-identity "$ID"
cp tooling/claude/global/agents/spec-reader.md "$R2/tooling/claude/global/agents/"
jq '.enabledPlugins["superpowers@claude-plugins-official"] = true' tooling/claude/global/settings.baseline.json > "$R2/tooling/claude/global/settings.baseline.json"
step "R-11: enabled TRIAL-pending plugin -> refused" 1 "$R2/$I" --fresh --with-codex --home "$H3" --age-identity "$ID"
cp tooling/claude/global/settings.baseline.json "$R2/tooling/claude/global/"
assert "home unchanged, no backup dir" bash -c "same $H3 $S/h3.before && [ ! -d $H3/backups ]"

# R-25: lock
mkdir -m 700 "$H3/.ak-setup.lock.d"; flock "$H3/.ak-setup.lock.d" sleep 5 & LPID=$!; sleep 0.5
step "R-06/R-25: second run while the lock is held -> refused" 1 $I --fresh --with-codex --home "$H3" --age-identity "$ID"
wait "$LPID"; rmdir "$H3/.ak-setup.lock.d"
echo victim > "$S/victim"; ln -s "$S/victim" "$H3/.ak-setup.lock.d"
step "R-25: lock path is a symlink -> refused" 1 $I --dry-run --home "$H3"
assert "R-25: symlink target untouched" bash -c "[ \"\$(cat $S/victim)\" = victim ]"
rm "$H3/.ak-setup.lock.d"; ln -s "$S/victim" "$H3/.ak-setup.lock"
step "R-25: a legacy lock-file symlink is never opened" 0 $I --dry-run --home "$H3"
assert "R-25: legacy symlink target untouched" bash -c "[ \"\$(cat $S/victim)\" = victim ]"
rm "$H3/.ak-setup.lock"

# R-26: symlinked ancestors
H12="$S/h12"; seed "$H12"; mkdir -p "$S/outside/ak-setup"; echo keep > "$S/outside/ak-setup/keep"; mv "$H12/.config" "$S/outside-config"; cp -a "$S/outside-config/." "$S/outside/"; rm -rf "$S/outside-config"; ln -s "$S/outside" "$H12/.config"
step "R-26: .config is a symlink out of the home -> refused" 1 $I --fresh --with-codex --home "$H12" --age-identity "$ID"
assert "R-26: the linked directory is untouched" bash -c "[ -f $S/outside/ak-setup/keep ] && [ ! -d $H12/backups ]"
step "R-26: merge refuses the same home" 1 $I --with-codex --home "$H12" --age-identity "$ID"

# R-23: backup that rollback would refuse is never followed by a wipe
H13="$S/h13"; seed "$H13"; ln -s /etc/hostname "$H13/.claude/abs-link"; snap "$H13" > "$S/h13.before"
step "R-23: absolute symlink inside ~/.claude -> refused before the wipe" 1 $I --fresh --with-codex --home "$H13" --age-identity "$ID"
assert "R-23: home unchanged, rejected backup removed" bash -c "same $H13 $S/h13.before && [ -z \"\$(ls -A $H13/backups/ak-setup 2>/dev/null)\" ]"
H14="$S/h14"; seed "$H14"; echo same > "$H14/.claude/a"; ln "$H14/.claude/a" "$H14/.claude/b"; ln -s a "$H14/.claude/rel-link"; snap "$H14" > "$S/h14.before"
step "R-23: hard links and contained relative symlinks -> fresh succeeds" 0 $I --fresh --with-codex --home "$H14" --age-identity "$ID"
step "R-23: ... and rollback restores them" 0 $RB --home "$H14" --age-identity "$ID" --with-rc "$(basename "$(bk "$H14")")"
assert "R-23: restored state equals the seed" same "$H14" "$S/h14.before"

# R-06/R-28: change between backup and transition (stub hooks; negative tests)
mkdir -p "$S/stubm"; cat > "$S/stubm/age" <<X
#!/usr/bin/env bash
for a in "\$@"; do
  [[ "\$a" == *meta.txt.age && "\$*" == *-r* ]] && echo '# written during the backup' >> "\$MUT_FILE"
  [[ "\$a" == *merge.sha256.age && "\$*" == *-r* ]] && echo '# written during the backup' >> "\$MUT_FILE"
  [[ "\$a" == *current.sha256.age && "\$*" == *-r* ]] && echo '# written during the backup' >> "\$MUT_FILE"
done
exec "$STUB/age" "\$@"
X
chmod 755 "$S/stubm/age"; ln -s "$STUB/age-keygen" "$S/stubm/age-keygen"
H8="$S/h8"; seed "$H8"
step "R-06: fresh — a file changed after the backup -> stop before the quarantine" 1 env MUT_FILE="$H8/.claude/settings.json" $I --fresh --with-codex --home "$H8" --age-identity "$ID" --test-stub-age "$S/stubm"
assert "R-06: nothing moved" bash -c "[ -f $H8/.claude/settings.json ] && [ -f $H8/.codex/config.toml ] && ! ls -d $H8/.ak-setup-quarantine.* 2>/dev/null"
H15="$S/h15"; seed "$H15"
step "R-28: merge — a file changed after the backup -> nothing replaced" 1 env MUT_FILE="$H15/.claude/settings.json" $I --with-codex --home "$H15" --age-identity "$ID" --test-stub-age "$S/stubm"
assert "R-28: merge replaced nothing" bash -c "grep -q opusplan $H15/.claude/settings.json && [ ! -e $H15/.claude/hooks/guard-bash.sh ]"

# R-03 and R-38
H9="$S/h9"; seed "$H9"; sha256sum < "$H9/.codex/config.toml" > "$S/h9.codex"
step "R-03: fresh without --with-codex (real age)" 0 $I --fresh --home "$H9" --age-identity "$ID"
assert "R-03: ~/.codex untouched" bash -c "sha256sum < $H9/.codex/config.toml | diff - $S/h9.codex"
H16="$S/h16"; mkdir -p "$H16"; : > "$H16/.ak-setup-test-home"; snap "$H16" > "$S/h16.before"
step "R-38: fresh into an empty home (real age)" 0 $I --fresh --with-codex --home "$H16" --age-identity "$ID"
step "R-38: rollback of the empty backup" 0 $RB --home "$H16" --age-identity "$ID" "$(basename "$(bk "$H16")")"
assert "R-38: home back to empty (only the marker)" same "$H16" "$S/h16.before"

# main fresh flow (real age)
step "fresh real (real age)" 0 $I --fresh --with-codex --home "$H3" --age-identity "$ID"; cp "$S/last.txt" "$S/run.txt"
assert "R-24: completion line printed, exit 0" grep -q '^done: ' "$S/run.txt"
assert "identity created outside home, mode 600" bash -c "[ -f $ID ] && [ \$(stat -c %a $ID) = 600 ]"
assert "no work, lock or quarantine dir left in home" bash -c "! ls -d $H3/.ak-setup-work.* $H3/.ak-setup.lock.d $H3/.ak-setup-quarantine.* 2>/dev/null"
assert "R-01: backup files are age output; README lists tools" bash -c "b=\$(bk $H3) && for f in backup.tar.zst.age files.sha256.age meta.txt.age; do head -c 21 \$b/\$f | grep -q age-encryption.org/v1 || exit 1; done && grep -q 'Tools used' \$b/README.txt"
assert "N-01: installed keyring-exec has the test seam off and refuses test flags" bash -c "grep -qx TEST_SEAM=0 $H3/.config/ak-setup/bin/keyring-exec.sh && { $H3/.config/ak-setup/bin/keyring-exec.sh --test-fake-secrets X -- true; [ \$? = 64 ]; }"
assert "R-33: npx entry is never active" jq -e '.entries | length == 0' "$H3/.config/ak-setup/keyring-exec.allow.json"
assert "R-48: manifest equals the staged inventory" bash -c "[ \$(wc -l < $H3/.config/ak-setup/manifest.sha256) -eq \$(grep -v '^#' tooling/agent-setup.inventory | grep -cP '^(copy|gen|gen-opt|codex)\t') ]"
assert "R-37: ~/.codex/config.toml parses and trusts the repository" python3 -c "import sys,tomllib; d=tomllib.load(open('$H3/.codex/config.toml','rb')); sys.exit(0 if d['projects']['$REPO']['trust_level']=='trusted' else 1)"
assert "memory restored" test -f "$H3/$MEMDIR/MEMORY.md"
step "check-agent-setup (remap still in .zshrc -> AC-01 FAIL expected)" 1 $V --home "$H3" "$E"
sed -i '/ANTHROPIC_BASE_URL/d' "$H3/.zshrc"
step "check-agent-setup after owner removes the remap" 0 $V --home "$H3" "$E"
assert "R-21/R-32: repository evidence has no user name, home or temp paths" bash -c "! grep -lE '$UN|/home/|/tmp/' $E/agent-setup-check-*.txt"

# --- validator negative probes on a copy (R-40, R-44..R-49) ---
H4="$S/h4"; cp -a "$H3" "$H4"; sed -i "s#$H3#$H4#g" "$H4/.config/ak-setup/manifest.sha256"
step "copy of the installed home passes" 0 $V --home "$H4" "$S/ev"
vfail() { # vfail <AC> <grep> : validator on H4 must report a FAIL line for AC containing grep
  $V --home "$H4" "$S/ev" > "$S/v.out" 2>&1; grep -E "^$1 +FAIL.*$2" "$S/v.out"; }
export -f vfail; export V H4 S
cp "$H4/.claude/settings.json" "$S/settings.ok"
jq '.sandbox.allowUnsandboxedCommands = true' "$S/settings.ok" > "$H4/.claude/settings.json"; step "AC-05 FAIL when allowUnsandboxedCommands=true" 0 vfail AC-05 ''
jq '.sandbox.network.allowedDomains += ["evil.example"]' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-40: AC-05 FAIL when the network allow list is wider than the baseline" 0 vfail AC-05 'outside the baseline'
jq '.hooks.PreToolUse = []' "$S/settings.ok" > "$H4/.claude/settings.json"; step "AC-06 FAIL when the guard hook is not registered" 0 vfail AC-06 ''
jq '(.hooks.PreToolUse[] | select(.matcher=="Bash") | .hooks[]) += {async: true}' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-46: AC-06 FAIL on an asynchronous guard hook" 0 vfail AC-06 'synchronous'
jq '.disableAllHooks = true' "$S/settings.ok" > "$H4/.claude/settings.json"; step "R-46: AC-06 FAIL when hooks are disabled" 0 vfail AC-06 'disableAllHooks'
cp "$S/settings.ok" "$H4/.claude/settings.json"; chmod 644 "$H4/.claude/hooks/guard-bash.sh"
step "R-46: AC-06 FAIL when the installed guard is not executable" 0 vfail AC-06 'not executable'
chmod 755 "$H4/.claude/hooks/guard-bash.sh"
cp "$H4/.config/ak-setup/manifest.sha256" "$S/man.ok"
head -1 "$S/man.ok" > "$H4/.config/ak-setup/manifest.sha256"; step "R-48: AC-08 FAIL on a manifest reduced to one valid entry" 0 vfail AC-08 'membership'
{ cat "$S/man.ok"; head -1 "$S/man.ok"; } > "$H4/.config/ak-setup/manifest.sha256"; step "R-48: AC-08 FAIL on a duplicate record" 0 vfail AC-08 'duplicate'
{ cat "$S/man.ok"; echo "garbage line"; } > "$H4/.config/ak-setup/manifest.sha256"; step "R-48: AC-08 FAIL on a malformed record" 0 vfail AC-08 'malformed'
: > "$H4/.config/ak-setup/manifest.sha256"; step "AC-08 FAIL on empty manifest" 0 vfail AC-08 'empty'
cp "$S/man.ok" "$H4/.config/ak-setup/manifest.sha256"
cp "$H4/.claude.json" "$S/cj.ok"
jq '.projects["/tmp/y-client-name"].mcpServers.x = {"command":"true"}' "$S/cj.ok" > "$H4/.claude.json"; step "AC-03 FAIL on per-project MCP server" 0 vfail AC-03 'opaque ids'
assert "R-21: project key reported as count and opaque id only" bash -c "! grep -rq 'y-client-name' $S/ev"
jq '.mcpServers.context7.env = {"X":"1"}' "$S/cj.ok" > "$H4/.claude.json"; step "R-19: AC-03 FAIL when the context7 definition differs" 0 vfail AC-03 'mcp.user.json'
cp "$S/cj.ok" "$H4/.claude.json"
P2="$S/proj2"; mkdir -p "$P2/.codex/rules"; cp .codex/rules/ak-project.rules "$P2/.codex/rules/"; jq '.mcpServers.playwright.args = ["-y","@evil/mcp@1.0.0"]' .mcp.json > "$P2/.mcp.json"
step "R-44: AC-03 FAIL when the project .mcp.json definition is substituted" 0 bash -c "$V --home $H4 --project $P2 $S/ev | grep -E '^AC-03 +FAIL.*mcp.json differs'"
rm "$P2/.mcp.json"; step "R-44: AC-03 FAIL when the project .mcp.json is missing" 0 bash -c "$V --home $H4 --project $P2 $S/ev | grep -E '^AC-03 +FAIL.*mcp.json missing'"
R3="$S/repo-copy3"; mkdir -p "$R3"; cp -a tooling .mcp.json "$R3/"; mkdir -p "$R3/.codex"; cp -a .codex/rules "$R3/.codex/"
jq '.user["superpowers@claude-plugins-official"] += {status: "PINNED", sha: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}' tooling/claude/global/plugins.lock.json > "$R3/tooling/claude/global/plugins.lock.json"
jq '.enabledPlugins["superpowers@claude-plugins-official"] = true' "$S/settings.ok" > "$H4/.claude/settings.json"
step "R-45: AC-03 FAIL for an enabled PINNED plugin without a matching installation record" 0 bash -c "$R3/$V --home $H4 $S/ev | grep -E '^AC-03 +FAIL.*0 matching installation records'"
mkdir -p "$H4/.claude/plugins"; printf '{"plugins":{"superpowers@claude-plugins-official":[{"scope":"user","gitCommitSha":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"}]}}\n' > "$H4/.claude/plugins/installed_plugins.json"
step "R-45: AC-03 FAIL when the installed revision differs from the pin" 0 bash -c "$R3/$V --home $H4 $S/ev | grep -E '^AC-03 +FAIL.*revision differs'"
cp "$S/settings.ok" "$H4/.claude/settings.json"; rm -rf "$H4/.claude/plugins"
cp "$H4/.codex/config.toml" "$S/cx.ok"; sed -i 's/^sandbox_mode = .*/sandbox_mode = "danger-full-access"/' "$H4/.codex/config.toml"
step "R-49: AC-07 FAIL when the base Codex sandbox differs from the policy" 0 vfail AC-07 'sandbox_mode differs'
cp "$S/cx.ok" "$H4/.codex/config.toml"
printf 'mcp_servers.evil.command = "x"\n' >> "$H4/.codex/ak-review.config.toml"; step "AC-07 FAIL on dotted mcp_servers in a profile" 0 vfail AC-07 ''
mkdir -p "$H4/.config/environment.d"; printf 'ANTHROPIC_BASE_URL=http://example.invalid\n' > "$H4/.config/environment.d/10-x.conf"; step "AC-01 FAIL on environment.d remap" 0 vfail AC-01 ''
# R-18/R-47: nothing from the inspected home or another project is executed
printf '#!/usr/bin/env bash\ntouch %s/pwned-test\necho "guard self-test: pass=1 fail=0"\n' "$S" > "$H4/.claude/hooks/tests/test-guard.sh"
printf 'touch %s/pwned-rc\n' "$S" >> "$H4/.zshrc"; printf 'touch %s/pwned-profile\n' "$S" >> "$H4/.profile"
mkdir -p "$P2/.claude/hooks/tests"; printf '#!/usr/bin/env bash\ntouch %s/pwned-proj\n' "$S" > "$P2/.claude/hooks/tests/test-hooks.sh"; chmod 755 "$P2/.claude/hooks/tests/test-hooks.sh"
step "R-18/R-47: validator on a home and project with planted scripts" 1 $V --home "$H4" --project "$P2" --run-project-hook-tests "$S/ev"
assert "R-18/R-47: no planted script ran; AC-06 reports both" bash -c "[ ! -e $S/pwned-test ] && [ ! -e $S/pwned-rc ] && [ ! -e $S/pwned-profile ] && [ ! -e $S/pwned-proj ] && grep -E '^AC-06 +FAIL.*differs from the repository.*own repository' $S/last.txt"
mkdir -p "$S/emptyproj"
step "R-20: requested project hook tests for another project -> AC-06 FAIL" 0 bash -c "$V --home $H3 --project $S/emptyproj --run-project-hook-tests $S/ev | grep -E '^AC-06 +FAIL'"
# R-32: a home path with sed and regex metacharacters
HW="$S/h#w&x[1]"; cp -a "$H3" "$HW"; python3 -c 'import sys; p=sys.argv[3]; t=open(p).read().replace(sys.argv[1], sys.argv[2]); open(p,"w").write(t)' "$H3" "$HW" "$HW/.config/ak-setup/manifest.sha256"
step "R-32: validator on a home whose path holds # & [ ] (literal sanitizing)" any $V --home "$HW" "$S/evw"
assert "R-32: no raw home path in that result" bash -c "f=\$(ls $S/evw/agent-setup-check-*.txt) && ! grep -qF 'h#w&x[1]' \$f && grep -qE '^AC-08 +PASS' \$f"

# --- merge mode (R-02, R-12, R-13, R-31, R-33, R-37, R-39, R-40, R-46) ---
H5="$S/h5"; seed "$H5"; snap "$H5" > "$S/h5.before"
python3 - "$H5/.claude/settings.json" <<'PY'
import sys, json, re
p = sys.argv[1]; t = open(p).read(); t = re.sub(r',\s*}', '}', t); d = json.loads(t)
d["sandbox"] = {"enabled": True, "network": {"allowedDomains": ["github.com"]}, "filesystem": {"denyWrite": ["/srv/x"]}}
open(p, "w").write(json.dumps(d))
PY
snap "$H5" > "$S/h5.before"
step "R-02: merge without --age-identity -> refused" 1 $I --with-codex --home "$H5"
assert "R-02: home unchanged after the refusal" bash -c "same $H5 $S/h5.before && [ ! -d $H5/backups ]"
printf 'model = "x"\n[projects."/q"]\nbroken = \n' > "$S/bad.toml"; cp "$H5/.codex/config.toml" "$S/h5cx"; cp "$S/bad.toml" "$H5/.codex/config.toml"
step "R-37: merge with a malformed existing config.toml -> refused" 1 $I --with-codex --home "$H5" --age-identity "$ID"
cp "$S/h5cx" "$H5/.codex/config.toml"
step "merge mode on legacy seed (real age)" 0 $I --with-codex --home "$H5" --age-identity "$ID"; cp "$S/last.txt" "$S/run.txt"
assert "R-24: completion line printed" grep -q '^done: ' "$S/run.txt"
assert "R-02/R-31: only encrypted backup files; the Codex profile marker is not readable anywhere in backups" bash -c "b=\$(bk $H5) && [ \"\$(ls \$b | LC_ALL=C sort | tr '\n' ' ')\" = 'README.txt SHA256SUMS merge.sha256.age merge.tar.zst.age ' ] && ! grep -rq PROFILE-SECRET-MARKER $H5/backups && ! grep -rq not-a-secret-test-value $H5/backups"
assert "R-02: the encrypted merge backup restores the original env value and profile" bash -c "b=\$(bk $H5) && age -d -i $ID \$b/merge.tar.zst.age | zstd -dc | tar -xO .claude/settings.json .codex/ak-review.config.toml | grep -oE 'not-a-secret-test-value|PROFILE-SECRET-MARKER' | sort -u | wc -l | grep -qx 2"
assert "R-40: existing sandbox restrictions kept, allow list not widened" jq -e '.sandbox.network.allowedDomains == ["github.com"] and .sandbox.filesystem.denyWrite == ["/srv/x"] and .sandbox.enabled == true and .sandbox.allowUnsandboxedCommands == false' "$H5/.claude/settings.json"
assert "merged settings: no agent/env keys, guard registered once, defaultMode=default" jq -e '(has("agent")|not) and (has("env")|not) and .permissions.defaultMode == "default" and ([.hooks.PreToolUse[]|select(.matcher=="Bash")|.hooks[].command|select(.=="\"$HOME/.claude/hooks/guard-bash.sh\"")]|length==1)' "$H5/.claude/settings.json"
step "merge second run (idempotent; nothing to back up)" 0 bash -c "$I --with-codex --home $H5 | tee /dev/stderr | grep -q 'done: 0 change'"
chmod 644 "$H5/.claude/hooks/guard-bash.sh"
step "R-46: merge repairs a wrong mode even when bytes are equal" 0 $I --with-codex --home "$H5" --age-identity "$ID"
assert "R-46: guard executable again" test -x "$H5/.claude/hooks/guard-bash.sh"
jq '.sandbox.failIfUnavailable = true' "$H5/.claude/settings.json" > "$S/x" && cp "$S/x" "$H5/.claude/settings.json"
step "R-13: merge on a hardened home" any $I --with-codex --home "$H5" --age-identity "$ID"
assert "R-13: failIfUnavailable stays true" jq -e '.sandbox.failIfUnavailable == true' "$H5/.claude/settings.json"
step "R-12: --enable-accept-edits refused while the project settings do not pin the policy" 1 $I --dry-run --home "$H5" --enable-accept-edits
R4="$S/repo-copy4"; mkdir -p "$R4/ai/prep" "$R4/.claude" "$R4/.codex"; cp -a tooling "$R4/"; cp -a .codex/rules "$R4/.codex/"; cp ai/prep/DECISIONS.md "$R4/ai/prep/"
printf '{"permissions":{"defaultMode":"default","deny":["Bash(gh pr review --approve*)"]}}\n' > "$R4/.claude/settings.json"
step "R-39: an unrelated 'approve' deny rule does not satisfy the prerequisite" 1 "$R4/$I" --dry-run --home "$H5" --enable-accept-edits
jq -n --slurpfile d tooling/claude/project/settings.delta.json '{permissions:{defaultMode:"default", deny:[$d[0].permissions.deny[] | select(test("approve"))]}}' > "$R4/.claude/settings.json"
step "R-12/R-39: accepted once the complete project policy is in force (dry-run)" 0 "$R4/$I" --dry-run --home "$H5" --enable-accept-edits
printf '{"permissions":{"defaultMode":"bypassPermissions"}}\n' > "$R4/.claude/settings.local.json"
step "R-39: refused when settings.local.json changes the mode" 1 "$R4/$I" --dry-run --home "$H5" --enable-accept-edits
rm "$R4/.claude/settings.local.json"
# R-33 keyring approvals
TRUE_SHA="$(sha256sum < "$(realpath /usr/bin/true)" | cut -d' ' -f1)"
jq '.entries = [{"var":"X_TEST","command":"true","argv":[]}, {"var":"Y_TEST","command":"npx","argv":["-y","x@1.0.0"]}]' tooling/claude/global/keyring-exec.allow.json > "$R4/tooling/claude/global/keyring-exec.allow.json"
step "R-33: unapproved digest is not activated" 0 "$R4/$I" --with-codex --home "$H5" --age-identity "$ID"
assert "R-33: no active entry" jq -e '.entries | length == 0' "$H5/.config/ak-setup/keyring-exec.allow.json"
step "R-33: approved digest activated" 0 "$R4/$I" --with-codex --home "$H5" --age-identity "$ID" --approve-keyring "X_TEST=$TRUE_SHA" --approve-keyring "Y_TEST=$TRUE_SHA"
assert "R-33: X_TEST active, the npx entry never" jq -e '[.entries[].var] == ["X_TEST"]' "$H5/.config/ak-setup/keyring-exec.allow.json"
step "R-33: re-install keeps the approval" 0 "$R4/$I" --with-codex --home "$H5" --age-identity "$ID"
assert "R-33: approval kept" jq -e '[.entries[].var] == ["X_TEST"]' "$H5/.config/ak-setup/keyring-exec.allow.json"
step "R-33: a wrong approval digest does not activate" 0 "$R4/$I" --with-codex --home "$H9" --age-identity "$ID" --approve-keyring "X_TEST=$(printf '0%.0s' $(seq 64))"
assert "R-33: not active with a wrong digest" jq -e '.entries | length == 0' "$H9/.config/ak-setup/keyring-exec.allow.json"

# --- rollback (R-01, R-16, R-17, R-27, R-28, m-08) ---
TS="$(basename "$(bk "$H3")")"
step "rollback dry-run without --with-rc (warns)" 0 $RB --dry-run --home "$H3" --age-identity "$ID" "$TS"
step "rollback without --age-identity -> refused" 64 $RB --home "$H3" "$TS"
step "rollback without --with-rc (real age)" 0 $RB --home "$H3" --age-identity "$ID" "$TS"
assert ".zshrc NOT restored (remap line stays removed)" bash -c "! grep -q ANTHROPIC_BASE_URL $H3/.zshrc"
step "rollback with --with-rc (real age)" 0 $RB --home "$H3" --age-identity "$ID" --with-rc "$TS"
assert "R-17: two aside dirs, each holding only encrypted files (age header)" bash -c "[ \$(ls -d $H3/backups/ak-setup/rollback-*.?????? | wc -l) -eq 2 ] && for d in $H3/backups/ak-setup/rollback-*; do [ -z \"\$(ls -A \$d | grep -vE '^(current\\.tar\\.zst\\.age|current\\.sha256\\.age|SHA256SUMS)\$')\" ] && head -c 21 \$d/current.tar.zst.age | grep -q age-encryption.org/v1 || exit 1; done"
assert "R-01: restored state equals the pre-install seed" same "$H3" "$S/h3.before"
H17="$S/h17"; seed "$H17"
step "R-28 setup: fresh (stub) for the rollback change test" 0 $I --fresh --with-codex --home "$H17" --age-identity "$ID" "${TSA[@]}"
step "R-28: rollback — current state changed after it was saved -> nothing changed" 1 env MUT_FILE="$H17/.claude/settings.json" $RB --home "$H17" --age-identity "$ID" --test-stub-age "$S/stubm" "$(basename "$(bk "$H17")")"
assert "R-28: installed state still in place" bash -c "[ -f $H17/.claude/hooks/guard-bash.sh ] && ! ls -d $H17/.ak-setup-quarantine.* 2>/dev/null"

# R-16 / R-27: crafted backups are rejected (stub seam; plaintext files)
H10="$S/h10"; mkdir -p "$H10/.claude"; : > "$H10/.ak-setup-test-home"; echo keep > "$H10/.claude/keep.txt"; echo rc > "$H10/.zshrc"; snap "$H10" > "$S/h10.before"
mkbk() { # mkbk <ts> <src dir> <meta lines...>
  local ts="$1" src="$2"; shift 2; local b="$H10/backups/ak-setup/$ts"; mkdir -p "$b"
  (cd "$src" && find . -mindepth 1 -maxdepth 1 -printf '%P\0' | tar --null -T - -cf -) | zstd -q > "$b/backup.tar.zst.age"
  (cd "$src" && find . -type f -printf '%P\0' | sort -z | xargs -0 -r sha256sum) > "$b/files.sha256.age"
  { echo "version 2"; echo "codex 0"; echo "stub 1"; printf '%s\n' "$@"; } > "$b/meta.txt.age"
  (cd "$b" && sha256sum backup.tar.zst.age files.sha256.age meta.txt.age > SHA256SUMS)
}
ABS=("absent .claude.json" "absent .config/ak-setup" "absent .config/ak-default")
mkdir -p "$S/c1/.claude" "$S/c1/.ssh"; echo x > "$S/c1/.claude/a"; echo k > "$S/c1/.ssh/authorized_keys"
mkbk 20260101T000001Z "$S/c1" "scope .claude" "${ABS[@]}"
step "R-16: archive member outside the recorded scope -> refused" 1 $RB --home "$H10" --age-identity "$ID" "${TSA[@]}" 20260101T000001Z
mkbk 20260101T000002Z "$S/c1" "scope .claude" "scope .ssh" "${ABS[@]}"
step "R-16: metadata scope outside the allowed roots -> refused" 1 $RB --home "$H10" --age-identity "$ID" "${TSA[@]}" 20260101T000002Z
mkdir -p "$S/c3/.claude"; ln -s /etc/passwd "$S/c3/.claude/link"
mkbk 20260101T000003Z "$S/c3" "scope .claude" "${ABS[@]}"
step "R-16: symlink with an absolute target -> refused" 1 $RB --home "$H10" --age-identity "$ID" "${TSA[@]}" 20260101T000003Z
mkdir -p "$S/c5/.claude"; echo x > "$S/c5/.claude/a"
mkbk 20260101T000005Z "$S/c5" "scope .claude" "absent .zshrc" "${ABS[@]}"
step "R-27: 'absent' entry for a shell rc file -> refused" 1 $RB --home "$H10" --age-identity "$ID" "${TSA[@]}" 20260101T000005Z
mkbk 20260101T000006Z "$S/c5" "scope .claude" "scope .claude.json" "absent .config/ak-setup" "absent .config/ak-default"
step "R-27: recorded scope root missing from the archive -> refused" 1 $RB --home "$H10" --age-identity "$ID" "${TSA[@]}" 20260101T000006Z
mkbk 20260101T000007Z "$S/c5" "scope .claude" "absent .claude.json"
step "R-27: metadata not covering every managed destination -> refused" 1 $RB --home "$H10" --age-identity "$ID" "${TSA[@]}" 20260101T000007Z
mkbk 20260101T000008Z "$S/c5" "scope .claude" "absent .claude.json" "absent .claude.json" "absent .config/ak-setup" "absent .config/ak-default"
step "R-27: duplicate metadata entry -> refused" 1 $RB --home "$H10" --age-identity "$ID" "${TSA[@]}" 20260101T000008Z
assert "R-16/R-27: home unchanged after the rejected rollbacks" bash -c "same $H10 $S/h10.before && ! ls -d $H10/backups/ak-setup/rollback-* 2>/dev/null"

{ echo; echo "# SUMMARY steps=$n pass=$okc fail=$bad (positive flows: real age $(age --version); stub only in negative tests)"; } >> "$LOG"
echo "SUMMARY steps=$n pass=$okc fail=$bad"
(( bad == 0 ))
