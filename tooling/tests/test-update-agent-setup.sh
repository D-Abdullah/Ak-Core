#!/usr/bin/env bash
# test-update-agent-setup.sh — tests for tooling/update-agent-setup.sh (CR-SD-09: safe in-place update).
# Works on a copy of the repository tooling and throwaway homes; never touches the real home.
# Usage: bash tooling/tests/test-update-agent-setup.sh   (from the repository root)
set -uo pipefail
REPO="$(git rev-parse --show-toplevel)" || exit 2
S="$(mktemp -d "${TMPDIR:-/tmp}/upd-test.XXXXXX")" || exit 2
trap 'chmod -R u+w "$S" 2>/dev/null; rm -rf -- "$S"' EXIT
n=0; bad=0
chk() { local name="$1"; shift; n=$((n+1)); if "$@"; then echo "PASS [$n] $name"; else bad=$((bad+1)); echo "FAIL [$n] $name"; fi; }
R="$S/repo"; mkdir -p "$R/.claude" "$R/.codex"
cp -a "$REPO/tooling" "$R/"; cp -a "$REPO/.codex/rules" "$R/.codex/" 2>/dev/null; cp "$REPO/.claude/settings.json" "$R/.claude/"
H="$S/home"; mkdir -m 700 "$H"
I="$R/tooling/install-agent-setup.sh"; U="$R/tooling/update-agent-setup.sh"
upd() { "$U" --home "$H" "$@" > "$S/u.out" 2>&1; }

upd; chk "refuses a home without an install (exit 65)" test $? = 65
"$I" --home "$H" > "$S/i.out" 2>&1 || { echo "fresh install into the test home failed:"; tail -5 "$S/i.out"; exit 2; }
echo '{"owner":"state"}' > "$S/cj"; jq -s '.[0] + .[1]' "$H/.claude.json" "$S/cj" > "$S/cj2" && cat "$S/cj2" > "$H/.claude.json"
cp "$H/.claude.json" "$S/claude.json.before"
jq '.sandbox.enabled = true | .sandbox.failIfUnavailable = true' "$H/.claude/settings.json" > "$S/s" && cat "$S/s" > "$H/.claude/settings.json"

upd; rc=$?
chk "no change in the repository -> nothing to update (exit 0)" bash -c '[[ $1 == 0 ]] && grep -q "nothing to update" "$2"' _ "$rc" "$S/u.out"

printf '\n- test line added by the update test\n' >> "$R/tooling/claude/global/CLAUDE.global.md"
upd --dry-run; rc=$?
chk "dry run lists the replace and changes nothing" bash -c '[[ $1 == 0 ]] && grep -q "replace  ~/.claude/CLAUDE.md" "$2" && ! cmp -s "$3" "$4"' _ "$rc" "$S/u.out" "$R/tooling/claude/global/CLAUDE.global.md" "$H/.claude/CLAUDE.md"
upd; rc=$?
chk "update replaces the changed managed file" bash -c '[[ $1 == 0 ]] && cmp -s "$2" "$3"' _ "$rc" "$R/tooling/claude/global/CLAUDE.global.md" "$H/.claude/CLAUDE.md"
B="$(ls -d "$H"/.config/ak-setup/backups/* 2>/dev/null | head -1)"
chk "backup holds the previous version with its mode" bash -c '[[ -f "$1/.claude/CLAUDE.md" && "$(stat -c %a "$1/.claude/CLAUDE.md")" == "$(stat -c %a "$2/.claude/CLAUDE.md")" ]] && ! grep -q "test line" "$1/.claude/CLAUDE.md"' _ "$B" "$H"
chk "backup holds the previous manifest at its real path" test -f "$B/.config/ak-setup/manifest.sha256"
chk "manifest records the new hash" bash -c 'grep -q "^$(sha256sum < "$1" | cut -d" " -f1)  $2/.claude/CLAUDE.md$" "$2/.config/ak-setup/manifest.sha256"' _ "$H/.claude/CLAUDE.md" "$H"
chk "home .claude.json untouched" cmp -s "$S/claude.json.before" "$H/.claude.json"
chk "owner sandbox setting kept" bash -c 'jq -e ".sandbox.enabled == true and .sandbox.failIfUnavailable == true" "$1" >/dev/null' _ "$H/.claude/settings.json"
upd; chk "second update -> nothing to update" grep -q "nothing to update" "$S/u.out"

printf 'owner edit\n' >> "$H/.claude/CLAUDE.md"; cp "$H/.claude/CLAUDE.md" "$S/edited"
printf '\n- second repo change\n' >> "$R/tooling/claude/global/CLAUDE.global.md"
upd; rc=$?
chk "owner-edited managed file -> refused (65), file unchanged" bash -c '[[ $1 == 65 ]] && cmp -s "$2" "$3" && grep -q "edited since install" "$4"' _ "$rc" "$S/edited" "$H/.claude/CLAUDE.md" "$S/u.out"
# Undo the owner edit (drop the appended line) so the next cases start from the recorded bytes.
upd_restore() { local want; want="$(grep "  $H/.claude/CLAUDE.md$" "$H/.config/ak-setup/manifest.sha256" | cut -d' ' -f1)"
  head -n -1 "$S/edited" > "$H/.claude/CLAUDE.md"
  [[ "$(sha256sum < "$H/.claude/CLAUDE.md" | cut -d' ' -f1)" == "$want" ]]; }
chk "test setup: managed file restored to its recorded bytes" upd_restore

mkdir -p "$R/tooling/claude/global/rules"; printf '# test rule\n' > "$R/tooling/claude/global/rules/test-rule.md"
printf 'copy\t644\t.claude/rules/test-rule.md\ttooling/claude/global/rules/test-rule.md\n' >> "$R/tooling/agent-setup.inventory"
jq '.permissions.deny += ["Bash(test-update-deny *)"]' \
  "$R/tooling/claude/global/settings.baseline.json" > "$S/b" && cat "$S/b" > "$R/tooling/claude/global/settings.baseline.json"
cp -p "$H/.claude/settings.json" "$S/settings.before"; cp -p "$H/.config/ak-setup/manifest.sha256" "$S/manifest.before"
upd; rc=$?
chk "new inventory file is created" bash -c '[[ $1 == 0 ]] && cmp -s "$2" "$3"' _ "$rc" "$R/tooling/claude/global/rules/test-rule.md" "$H/.claude/rules/test-rule.md"
chk "settings gain the new deny rule" bash -c 'jq -e ".permissions.deny | index(\"Bash(test-update-deny *)\")" "$1" >/dev/null' _ "$H/.claude/settings.json"
chk "settings keep the owner's sandbox setting after the merge" bash -c 'jq -e ".sandbox.enabled == true and .sandbox.failIfUnavailable == true" "$1" >/dev/null' _ "$H/.claude/settings.json"
chk "home .claude.json still untouched" cmp -s "$S/claude.json.before" "$H/.claude.json"
# Undo (Codex F-08, re-review F-11): restores what the update wrote, file by file, and never discards a later change.
ts="$(sed -n 's|^== apply (backup: .*/backups/\([0-9TZ]*\))$|\1|p' "$S/u.out")"
chk "update names its backup and writes a journal" bash -c '[[ -n "$1" && -s "$2/.config/ak-setup/backups/$1.journal" ]]' _ "$ts" "$H"
chk "update prints the undo helper, not a raw shell command" grep -q 'undo-agent-setup.sh --home' "$S/u.out"
printf 'owner note\n' >> "$H/.claude/rules/test-rule.md"; cp -p "$H/.claude/rules/test-rule.md" "$S/rule.owner"
bash "$R/tooling/undo-agent-setup.sh" --home "$H" "$ts" > "$S/undo.out" 2>&1; rc=$?
chk "undo restores settings and manifest" bash -c 'cmp -s "$1" "$2/.claude/settings.json" && cmp -s "$3" "$2/.config/ak-setup/manifest.sha256"' _ "$S/settings.before" "$H" "$S/manifest.before"
chk "undo keeps a created file the owner edited afterwards (exit 66, CONFLICT)" bash -c '[[ $1 == 66 ]] && cmp -s "$2" "$3" && grep -q "^CONFLICT" "$4"' _ "$rc" "$S/rule.owner" "$H/.claude/rules/test-rule.md" "$S/undo.out"
rm -f "$H/.claude/rules/test-rule.md"
chk "undo refuses an unknown backup" bash -c 'bash "$1" --home "$2" 20000101T000000Z >/dev/null 2>&1; [[ $? == 65 ]]' _ "$R/tooling/undo-agent-setup.sh" "$H"
upd >/dev/null 2>&1
ts2="$(sed -n 's|^== apply (backup: .*/backups/\([0-9TZ]*\))$|\1|p' "$S/u.out")"
chk "journal: format 2 header, mode, confirmation and 'end' (round 3 F-03/F-08, round 4 F-03/F-09)" bash -c 'head -1 "$1" | grep -qx "ak-setup-journal 2" && tail -1 "$1" | grep -qx end && grep -qP "^create\t[0-9a-f]{64}\t644\t.claude/rules/test-rule.md$" "$1" && grep -qP "^ok\t.claude/rules/test-rule.md$" "$1"' _ "$H/.config/ak-setup/backups/$ts2.journal"
# Round 3 F-03: a permission-only change made after the update is a conflict, not an update write.
chmod 600 "$H/.claude/rules/test-rule.md"
bash "$R/tooling/undo-agent-setup.sh" --home "$H" "$ts2" > "$S/undo.out" 2>&1; rc=$?
chk "undo: mode-only change after the update -> CONFLICT, file kept (exit 66)" bash -c '[[ $1 == 66 && -e "$2/.claude/rules/test-rule.md" ]] && grep -q "^CONFLICT" "$3"' _ "$rc" "$H" "$S/undo.out"
chmod 644 "$H/.claude/rules/test-rule.md"
bash "$R/tooling/undo-agent-setup.sh" --home "$H" "$ts2" > "$S/undo.out" 2>&1; rc=$?
chk "undo again: already restored entries are 'original', created file removed (exit 0)" bash -c '[[ $1 == 0 && ! -e "$2/.claude/rules/test-rule.md" ]] && grep -q "^original" "$3"' _ "$rc" "$H" "$S/undo.out"
# Round 3 F-08: a malformed journal stops the undo before any change.
mkdir -p "$H/.config/ak-setup/backups/20000101T000001Z"; printf 'replace\tnot-a-digest\t600\t.claude/settings.json\nend\n' > "$H/.config/ak-setup/backups/20000101T000001Z.journal"
cp -p "$H/.claude/settings.json" "$S/settings.mid"
chk "undo refuses a malformed journal and changes nothing (exit 65)" bash -c 'bash "$1" --home "$2" 20000101T000001Z >/dev/null 2>&1; [[ $? == 65 ]] && cmp -s "$3" "$2/.claude/settings.json"' _ "$R/tooling/undo-agent-setup.sh" "$H" "$S/settings.mid"
# Round 4 F-03: an entry the update never confirmed is never acted on, even when the file has the recorded bytes.
B3="$H/.config/ak-setup/backups"; mkdir -p "$B3/20000101T000002Z" "$H/.claude/rules"
printf 'foreign\n' > "$H/.claude/rules/foreign.md"; chmod 644 "$H/.claude/rules/foreign.md"
fd="$(sha256sum < "$H/.claude/rules/foreign.md" | cut -d' ' -f1)"
printf 'ak-setup-journal 2\ncreate\t%s\t644\t.claude/rules/foreign.md\n' "$fd" > "$B3/20000101T000002Z.journal"
chk "undo leaves a file the update never confirmed creating (CONFLICT, exit 66)" bash -c 'bash "$1" --home "$2" 20000101T000002Z > "$3" 2>&1; [[ $? == 66 && -e "$2/.claude/rules/foreign.md" ]] && grep -q "never confirmed" "$3"' _ "$R/tooling/undo-agent-setup.sh" "$H" "$S/undo3.out"
# Round 4 F-05: a torn last line is ignored, never read as a shorter path.
mkdir -p "$B3/20000101T000003Z"; printf 'ak-setup-journal 2\ncreate\t%s\t644\t.claude/rules/foreign.m' "$fd" > "$B3/20000101T000003Z.journal"
chk "undo ignores a torn last journal line" bash -c 'bash "$1" --home "$2" 20000101T000003Z > "$3" 2>&1; grep -q "incomplete" "$3" && [[ -e "$2/.claude/rules/foreign.md" ]]' _ "$R/tooling/undo-agent-setup.sh" "$H" "$S/undo4.out"
# Round 4 F-09: a legacy journal (written after each successful write, no mode) is still usable.
mkdir -p "$B3/20000101T000004Z"; printf 'create\t%s\t.claude/rules/foreign.md\n' "$fd" > "$B3/20000101T000004Z.journal"
chk "undo reports a legacy entry without changing it (mode unknown, exit 66; round 5 F-03)" bash -c 'bash "$1" --home "$2" 20000101T000004Z > "$3" 2>&1; [[ $? == 66 && -e "$2/.claude/rules/foreign.md" ]] && grep -q "legacy entry, mode unknown" "$3"' _ "$R/tooling/undo-agent-setup.sh" "$H" "$S/undo5.out"
chk "undo --legacy-ignore-mode removes the legacy-created file (exit 0)" bash -c 'bash "$1" --legacy-ignore-mode --home "$2" 20000101T000004Z > "$3" 2>&1; [[ $? == 0 && ! -e "$2/.claude/rules/foreign.md" ]]' _ "$R/tooling/undo-agent-setup.sh" "$H" "$S/undo5.out"
# Round 5 F-02: round-3 journals (headerless, with mode, written before each write) count only when "end" is present.
printf 'foreign\n' > "$H/.claude/rules/foreign.md"; chmod 644 "$H/.claude/rules/foreign.md"
mkdir -p "$B3/20000101T000005Z"; printf 'create\t%s\t644\t.claude/rules/foreign.md\n' "$fd" > "$B3/20000101T000005Z.journal"
chk "undo: round-3 journal without 'end' -> CONFLICT, file kept" bash -c 'bash "$1" --home "$2" 20000101T000005Z >/dev/null 2>&1; [[ $? == 66 && -e "$2/.claude/rules/foreign.md" ]]' _ "$R/tooling/undo-agent-setup.sh" "$H"
printf 'end\n' >> "$B3/20000101T000005Z.journal"
chk "undo: round-3 journal with 'end' -> created file removed (exit 0)" bash -c 'bash "$1" --home "$2" 20000101T000005Z >/dev/null 2>&1; [[ $? == 0 && ! -e "$2/.claude/rules/foreign.md" ]]' _ "$R/tooling/undo-agent-setup.sh" "$H"
# Round 5 F-07: a torn last line of a legacy journal is an unresolved write, reported as a conflict.
mkdir -p "$B3/20000101T000006Z"; printf 'create\t%s\t.claude/rules/foreig' "$fd" > "$B3/20000101T000006Z.journal"
chk "undo: torn legacy record -> CONFLICT (exit 66)" bash -c 'bash "$1" --home "$2" 20000101T000006Z > "$3" 2>&1; [[ $? == 66 ]] && grep -q "cannot be identified" "$3"' _ "$R/tooling/undo-agent-setup.sh" "$H" "$S/undo6.out"
upd >/dev/null 2>&1
# A manifest that differs from the inventory is repaired even when no file changes (Codex F-09).
sed -i '1d' "$H/.config/ak-setup/manifest.sha256"
upd; rc=$?
chk "manifest-only drift is repaired" bash -c '[[ $1 == 0 ]] && grep -q "manifest repaired" "$2"' _ "$rc" "$S/u.out"
upd; chk "after the repair -> nothing to update" grep -q "nothing to update" "$S/u.out"

# T32: no script sets, adds, changes, removes or demands the owner's lock of the bypass permission mode; a new install
# has the sandbox off (PD-027, PD-059); an owner's own sandbox value stays. This is the only place that names the key.
export AK_TEST_LOCK_KEY=disableBypassPermissionsMode   # jq reads it as env.AK_TEST_LOCK_KEY
absent() { grep -q "$@"; [[ $? == 1 ]]; }   # only "nothing found" counts: an error of the search (exit 2) is a failure
holds() { jq -e "$1" "$2" >/dev/null; }   # holds <jq condition> <file>
only_this_test() { # the search succeeds and finds the key in this test and in no other file below tooling/
  local found
  found="$(grep -rlF -- "$AK_TEST_LOCK_KEY" "$REPO/tooling")" && [[ "$found" == "$REPO/tooling/tests/test-update-agent-setup.sh" ]]
}
chk "no other file below tooling/ names $AK_TEST_LOCK_KEY" only_this_test
# Each case gives the owner's settings.json a value, adds a new deny rule to the baseline so that the updater rewrites
# the file, and checks that the rule arrived, the owner's value is as before and the output does not name the key.
kn=0
kept() { # kept <update exit status> <the new rule> <jq condition>
  [[ "$1" == 0 ]] && holds "(.permissions.deny | index(\"$2\") != null) and ($3)" "$H/.claude/settings.json" \
    && absent -F -- "$AK_TEST_LOCK_KEY" "$S/u.out"
}
keeps() { # keeps <name> <jq change that makes the owner's value> <jq condition that must hold after the update>
  local rule rc; kn=$((kn+1)); rule="Bash(test-keeps-$kn *)"
  jq "$2" "$H/.claude/settings.json" > "$S/s" && cat "$S/s" > "$H/.claude/settings.json"
  jq ".permissions.deny += [\"$rule\"]" "$R/tooling/claude/global/settings.baseline.json" > "$S/b" \
    && cat "$S/b" > "$R/tooling/claude/global/settings.baseline.json"
  upd; rc=$?
  chk "$1" kept "$rc" "$rule" "$3"
}
keeps "update adds no $AK_TEST_LOCK_KEY where the owner has none" 'del(.permissions[env.AK_TEST_LOCK_KEY])' \
  '.permissions | has(env.AK_TEST_LOCK_KEY) | not'
keeps "update keeps the owner's value \"disable\"" '.permissions[env.AK_TEST_LOCK_KEY] = "disable"' \
  '.permissions[env.AK_TEST_LOCK_KEY] == "disable"'
keeps "update keeps another value of the owner" '.permissions[env.AK_TEST_LOCK_KEY] = "owner-value"' \
  '.permissions[env.AK_TEST_LOCK_KEY] == "owner-value"'
keeps "update keeps a sandbox that the owner switched off" '.sandbox.enabled = false | .sandbox.allowUnsandboxedCommands = true' \
  '.sandbox.enabled == false and .sandbox.allowUnsandboxedCommands == true'
keeps "update adds no sandbox section where the owner has none" 'del(.sandbox)' 'has("sandbox") | not'
keeps "update keeps a deny rule and a hook of the owner's own" '.permissions.deny += ["Bash(owner-own *)"] | .hooks.Stop = [{"hooks":[]}]' \
  '(.permissions.deny | index("Bash(owner-own *)") != null) and .hooks.Stop == [{"hooks":[]}]'

# A settings file that jq would read with a loss, or cannot merge, is refused and nothing in the home changes: not the
# settings, not the manifest and not the managed file for which an update is waiting.
cp -p "$H/.claude/settings.json" "$S/settings.good"
printf '\n- change that waits for the refused updates\n' >> "$R/tooling/claude/global/CLAUDE.global.md"
jq '.permissions.deny += ["Bash(test-waiting *)"]' "$R/tooling/claude/global/settings.baseline.json" > "$S/b" \
  && cat "$S/b" > "$R/tooling/claude/global/settings.baseline.json"
cp -p "$H/.config/ak-setup/manifest.sha256" "$S/manifest.good"; cp -p "$H/.claude/CLAUDE.md" "$S/claude.md.good"
untouched() { # untouched <update exit status> <text that the refusal must hold>
  [[ "$1" == 65 ]] && grep -qF -- "$2" "$S/u.out" && absent -F -- "OWNER-MARKER" "$S/u.out" \
    && cmp -s "$S/settings.bad" "$H/.claude/settings.json" && cmp -s "$S/manifest.good" "$H/.config/ak-setup/manifest.sha256" \
    && cmp -s "$S/claude.md.good" "$H/.claude/CLAUDE.md"
}
refuses() { # refuses <name> <text of the owner's settings.json> <text that the refusal must hold>
  local rc; printf '%s\n' "$2" > "$H/.claude/settings.json"; cp "$H/.claude/settings.json" "$S/settings.bad"
  upd; rc=$?
  chk "$1" untouched "$rc" "$3"
}
refuses "two permissions objects are refused" \
  '{"permissions":{"deny":["Bash(owner-own *)"]},"permissions":{"deny":[]}}' "each name once"
refuses "a repeated name deeper down is refused" '{"permissions":{"deny":["Bash(owner-own *)"],"deny":[]}}' "each name once"
refuses "two documents one after the other are refused" \
  '{"permissions":{"deny":["Bash(owner-own *)"]}} {"permissions":{"deny":[]}}' "each name once"
refuses "permissions that is not an object is refused" '{"permissions":["OWNER-MARKER"]}' "permissions in "
refuses "deny that is not a list is refused, and its value is not shown" \
  '{"permissions":{"deny":"OWNER-MARKER"}}' "permissions.deny in "
cat "$S/settings.good" > "$H/.claude/settings.json"
upd; rc=$?; chk "with a normal settings file the waiting update goes through" bash -c '[[ $1 == 0 ]] && cmp -s "$2" "$3"' _ \
  "$rc" "$R/tooling/claude/global/CLAUDE.global.md" "$H/.claude/CLAUDE.md"

# Substitutes for bwrap (the probe), claude and codex (version lines), so that the cases below start no real program.
mkdir -p "$S/bin"; for c in claude codex bwrap; do printf '#!/bin/sh\necho "0.0.0 (test substitute)"\n' > "$S/bin/$c"; chmod 755 "$S/bin/$c"; done
HN="$S/new-home"; mkdir -m 700 "$HN"
PATH="$S/bin:$PATH" "$I" --home "$HN" > "$S/n.out" 2>&1; rc=$?
installed() { [[ "$1" == 0 ]] && holds "$2" "$3"; }   # installed <install exit status> <jq condition> <settings>
chk "a new install sets no $AK_TEST_LOCK_KEY" installed "$rc" '.permissions | has(env.AK_TEST_LOCK_KEY) | not' "$HN/.claude/settings.json"
chk "a new install has the sandbox off and no unsandboxed commands" installed "$rc" \
  '.sandbox.enabled == false and .sandbox.allowUnsandboxedCommands == false and .sandbox.failIfUnavailable == false' "$HN/.claude/settings.json"
HS="$S/sandbox-home"; mkdir -m 700 "$HS"
PATH="$S/bin:$PATH" "$I" --home "$HS" --sandbox-hardened > "$S/n.out" 2>&1; rc=$?
chk "--sandbox-hardened installs the sandbox on and required" installed "$rc" \
  '.sandbox.enabled == true and .sandbox.failIfUnavailable == true and .sandbox.allowUnsandboxedCommands == false' "$HS/.claude/settings.json"
jq 'del(.permissions[env.AK_TEST_LOCK_KEY])' "$HN/.claude/settings.json" > "$S/s" && cat "$S/s" > "$HN/.claude/settings.json"   # a home without the lock
PATH="$S/bin:$PATH" "$R/tooling/validators/check-agent-setup.sh" --claude-only --home "$HN" --project "$R" "$S/ev" > "$S/v.out" 2>&1
chk "the check reports AC-10 and finds no auto or bypass default" grep -qE '^AC-10 +(MANUAL|PENDING) ' "$S/v.out"
chk "the check demands no $AK_TEST_LOCK_KEY" absent -iE -- "$AK_TEST_LOCK_KEY|bypass disabled" "$S/v.out"
chk "sandbox off without a committed record is still no pass (AC-05 FAIL)" grep -qE '^AC-05 +FAIL +.*sandbox disabled' "$S/v.out"

chk "no work dir left in the home" bash -c '! ls -d "$1"/.ak-setup-update.* >/dev/null 2>&1' _ "$H"

echo "SUMMARY steps=$n pass=$((n - bad)) fail=$bad"
(( bad == 0 ))
