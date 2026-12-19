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
jq '.sandbox.failIfUnavailable = true' "$H/.claude/settings.json" > "$S/s" && cat "$S/s" > "$H/.claude/settings.json"

upd; rc=$?
chk "no change in the repository -> nothing to update (exit 0)" bash -c '[[ $1 == 0 ]] && grep -q "nothing to update" "$2"' _ "$rc" "$S/u.out"

printf '\n- test line added by the update test\n' >> "$R/tooling/claude/global/CLAUDE.md"
upd --dry-run; rc=$?
chk "dry run lists the replace and changes nothing" bash -c '[[ $1 == 0 ]] && grep -q "replace  ~/.claude/CLAUDE.md" "$2" && ! cmp -s "$3" "$4"' _ "$rc" "$S/u.out" "$R/tooling/claude/global/CLAUDE.md" "$H/.claude/CLAUDE.md"
upd; rc=$?
chk "update replaces the changed managed file" bash -c '[[ $1 == 0 ]] && cmp -s "$2" "$3"' _ "$rc" "$R/tooling/claude/global/CLAUDE.md" "$H/.claude/CLAUDE.md"
B="$(ls -d "$H"/.config/ak-setup/backups/* 2>/dev/null | head -1)"
chk "backup holds the previous version with its mode" bash -c '[[ -f "$1/.claude/CLAUDE.md" && "$(stat -c %a "$1/.claude/CLAUDE.md")" == "$(stat -c %a "$2/.claude/CLAUDE.md")" ]] && ! grep -q "test line" "$1/.claude/CLAUDE.md"' _ "$B" "$H"
chk "backup holds the previous manifest at its real path" test -f "$B/.config/ak-setup/manifest.sha256"
chk "manifest records the new hash" bash -c 'grep -q "^$(sha256sum < "$1" | cut -d" " -f1)  $2/.claude/CLAUDE.md$" "$2/.config/ak-setup/manifest.sha256"' _ "$H/.claude/CLAUDE.md" "$H"
chk "home .claude.json untouched" cmp -s "$S/claude.json.before" "$H/.claude.json"
chk "owner sandbox setting kept" bash -c 'jq -e ".sandbox.failIfUnavailable == true" "$1" >/dev/null' _ "$H/.claude/settings.json"
upd; chk "second update -> nothing to update" grep -q "nothing to update" "$S/u.out"

printf 'owner edit\n' >> "$H/.claude/CLAUDE.md"; cp "$H/.claude/CLAUDE.md" "$S/edited"
printf '\n- second repo change\n' >> "$R/tooling/claude/global/CLAUDE.md"
upd; rc=$?
chk "owner-edited managed file -> refused (65), file unchanged" bash -c '[[ $1 == 65 ]] && cmp -s "$2" "$3" && grep -q "edited since install" "$4"' _ "$rc" "$S/edited" "$H/.claude/CLAUDE.md" "$S/u.out"
# Undo the owner edit (drop the appended line) so the next cases start from the recorded bytes.
upd_restore() { local want; want="$(grep "  $H/.claude/CLAUDE.md$" "$H/.config/ak-setup/manifest.sha256" | cut -d' ' -f1)"
  head -n -1 "$S/edited" > "$H/.claude/CLAUDE.md"
  [[ "$(sha256sum < "$H/.claude/CLAUDE.md" | cut -d' ' -f1)" == "$want" ]]; }
chk "test setup: managed file restored to its recorded bytes" upd_restore

mkdir -p "$R/tooling/claude/global/rules"; printf '# test rule\n' > "$R/tooling/claude/global/rules/test-rule.md"
printf 'copy\t644\t.claude/rules/test-rule.md\ttooling/claude/global/rules/test-rule.md\n' >> "$R/tooling/agent-setup.inventory"
jq '.permissions.deny += ["Bash(test-update-deny *)"] | .permissions.disableBypassPermissionsMode = "disable"' \
  "$R/tooling/claude/global/settings.baseline.json" > "$S/b" && cat "$S/b" > "$R/tooling/claude/global/settings.baseline.json"
cp -p "$H/.claude/settings.json" "$S/settings.before"; cp -p "$H/.config/ak-setup/manifest.sha256" "$S/manifest.before"
upd; rc=$?
chk "new inventory file is created" bash -c '[[ $1 == 0 ]] && cmp -s "$2" "$3"' _ "$rc" "$R/tooling/claude/global/rules/test-rule.md" "$H/.claude/rules/test-rule.md"
chk "settings gain the new deny rule and the bypass lock" bash -c 'jq -e "(.permissions.deny | index(\"Bash(test-update-deny *)\")) and .permissions.disableBypassPermissionsMode == \"disable\"" "$1" >/dev/null' _ "$H/.claude/settings.json"
chk "settings keep the owner's sandbox setting after the merge" bash -c 'jq -e ".sandbox.failIfUnavailable == true" "$1" >/dev/null' _ "$H/.claude/settings.json"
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
chk "journal ends with 'end' and records mode (round 3 F-03/F-08)" bash -c 'tail -1 "$1" | grep -qx end && grep -qP "^create\t[0-9a-f]{64}\t644\t.claude/rules/test-rule.md$" "$1"' _ "$H/.config/ak-setup/backups/$ts2.journal"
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
upd >/dev/null 2>&1
# A manifest that differs from the inventory is repaired even when no file changes (Codex F-09).
sed -i '1d' "$H/.config/ak-setup/manifest.sha256"
upd; rc=$?
chk "manifest-only drift is repaired" bash -c '[[ $1 == 0 ]] && grep -q "manifest repaired" "$2"' _ "$rc" "$S/u.out"
upd; chk "after the repair -> nothing to update" grep -q "nothing to update" "$S/u.out"
chk "no work dir left in the home" bash -c '! ls -d "$1"/.ak-setup-update.* >/dev/null 2>&1' _ "$H"

echo "SUMMARY steps=$n pass=$((n - bad)) fail=$bad"
(( bad == 0 ))
