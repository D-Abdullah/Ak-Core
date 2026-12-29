#!/usr/bin/env bash
# test-setup-review5.sh — regression tests for Codex review 5 findings on the installer, backup and validator
# (R-86, R-90, R-91, R-92, R-93, R-94, R-95, R-96, R-104).
# Usage: tooling/tests/test-setup-review5.sh [repo-root-to-test]
#   repo-root-to-test defaults to this repository. Run it against an older tree (git archive <rev> | tar -x) to show
#   that each check fails there. Test homes live under a mktemp dir (${TMPDIR:-/tmp}); the age identity lives under
#   /var/tmp (deleted on exit). Real age from /usr/bin is used. Never touches the real home.
# Prints PASS/FAIL per finding and a summary; exit 1 when any check fails.
set -uo pipefail
for git_var in "${!GIT_@}"; do unset "$git_var"; done
export LC_ALL=C
ROOT="$(cd "${1:-$(dirname "$0")/../..}" && pwd)"
I="$ROOT/tooling/install-agent-setup.sh"; B="$ROOT/tooling/backup-agent-setup.sh"; V="$ROOT/tooling/validators/check-agent-setup.sh"
for f in "$I" "$B" "$V"; do [[ -x "$f" ]] || { echo "missing $f" >&2; exit 64; }; done
S="$(mktemp -d "${TMPDIR:-/tmp}/ak-review5.XXXXXX")" || { echo "cannot allocate test directory" >&2; exit 1; }
IDD=
trap 'if [[ -n "$IDD" ]]; then rm -rf -- "$IDD"; fi
      if [[ -n "$S" ]]; then chmod -R u+w -- "$S" 2>/dev/null; rm -rf -- "$S"; fi' EXIT
IDD="$(mktemp -d /var/tmp/ak-review5.XXXXXX)" || { echo "cannot allocate identity directory" >&2; exit 1; }
ID="$IDD/offline/ak-setup-age-identity.txt"

pass=0; fail=0
res() { if [[ "$2" == 0 ]]; then pass=$((pass+1)); echo "PASS $1"; else fail=$((fail+1)); echo "FAIL $1"; fi; }
snap() { (cd "$1" && find . -printf '%y %m %p %l\n' | LC_ALL=C sort; find . -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum); }
newhome() { local h; h="$(mktemp -d "$S/home.XXXXXX")" || { echo "cannot allocate test home" >&2; return 1; }; chmod 755 "$h"; : > "$h/.ak-setup-test-home"; printf '%s' "$h"; }
bkdir() { find "$1/backups/ak-setup" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | head -1; }

# R-86: a pre-existing group/other-writable managed directory or backup parent is refused before anything is written.
h="$(newhome)" || exit 1; mkdir "$h/.claude"; chmod 777 "$h/.claude"; snap "$h" > "$S/r86.before"
"$I" --home "$h" > "$S/r86.out" 2>&1; rc=$?
ok=1; [[ $rc != 0 ]] && diff -q <(snap "$h") "$S/r86.before" >/dev/null && ok=0
h2="$(newhome)" || exit 1; echo 'export X=1' > "$h2/.bashrc"; mkdir -p "$h2/backups/ak-setup"; chmod 777 "$h2/backups/ak-setup"
"$B" --home "$h2" --age-identity "$ID" > "$S/r86b.out" 2>&1; rc2=$?
[[ $rc2 != 0 && -z "$(find "$h2/backups/ak-setup" -mindepth 1 -print -quit)" ]] || ok=1
res "R-86: install refuses a mode-0777 ~/.claude and backup refuses a mode-0777 backups/ak-setup, writing nothing (rc=$rc,$rc2)" "$ok"

# R-90: an empty DIRECTORY at the file destination .claude.json is refused by dry run and install, home unchanged.
h="$(newhome)" || exit 1; mkdir "$h/.claude.json"; snap "$h" > "$S/r90.before"
"$I" --dry-run --home "$h" > "$S/r90a.out" 2>&1; rca=$?
"$I" --home "$h" > "$S/r90b.out" 2>&1; rcb=$?
ok=1; [[ $rca != 0 && $rcb != 0 ]] && diff -q <(snap "$h") "$S/r90.before" >/dev/null && ok=0
res "R-90: empty .claude.json directory refused by --dry-run and install, home unchanged (rc=$rca,$rcb)" "$ok"

# R-91: UNDO stops (nonzero) when the first moved original is missing, and relocates nothing.
h="$(newhome)" || exit 1; mkdir -p "$h/.claude" "$h/.codex"; echo a > "$h/.claude/a"; echo c > "$h/.codex/c"
"$B" --home "$h" --age-identity "$ID" > "$S/r91.out" 2>&1; BK="$(bkdir "$h")"
ok=1
if [[ -n "$BK" && -f "$BK/MOVE-ASIDE.txt" ]] && bash "$BK/MOVE-ASIDE.txt" > /dev/null 2>&1; then
  mkdir -p "$S/r91-gone"; mv "$BK/moved/.claude" "$S/r91-gone/"
  bash "$BK/UNDO.txt" > "$S/r91u.out" 2>&1; rc=$?
  [[ $rc != 0 && ! -e "$h/.codex" && -d "$BK/moved/.codex" && ! -e "$BK/installed" ]] && ok=0
fi
res "R-91: UNDO exits nonzero when a moved original is missing and restores nothing (rc=${rc:-none})" "$ok"

# R-92: a managed root that appears after scope discovery is never named in the printed move-aside commands.
h="$(newhome)" || exit 1; echo 'export X=1' > "$h/.bashrc"
mkdir -p "$S/r92age"
printf '#!/usr/bin/env bash\nfor a in "$@"; do [[ "$a" == */backup.tar.zst.age ]] && { mkdir -p %q/.claude; echo late > %q/.claude/late; }; done\nexec /usr/bin/age "$@"\n' "$h" "$h" > "$S/r92age/age"
printf '#!/usr/bin/env bash\nexec /usr/bin/age-keygen "$@"\n' > "$S/r92age/age-keygen"; chmod 755 "$S/r92age/age" "$S/r92age/age-keygen"
"$B" --home "$h" --age-identity "$ID" --test-age-dir "$S/r92age" > "$S/r92.out" 2>&1; rc=$?
ok=0; while IFS= read -r -d '' m; do grep -q '\.claude' "$m" && ok=1; done < <(find "$h/backups" -name MOVE-ASIDE.txt -print0 2>/dev/null)
[[ -e "$h/.claude/late" ]] || ok=1   # the race was really injected
res "R-92: a managed root created during the backup is not in MOVE-ASIDE (backup rc=$rc)" "$ok"

# R-93: a read-only directory in the backed-up tree leaves no decrypted work dir behind; the original mode is kept.
h="$(newhome)" || exit 1; mkdir -p "$h/.claude/ro/sub"; echo secret-marker > "$h/.claude/ro/sub/f"; chmod 555 "$h/.claude/ro/sub" "$h/.claude/ro"
"$B" --home "$h" --age-identity "$ID" > "$S/r93.out" 2>&1; rc=$?
ok=1; [[ $rc == 0 && -z "$(find "$h" -maxdepth 1 -name '.ak-setup-work.*' -print -quit)" && "$(stat -c %a "$h/.claude/ro")" == 555 ]] && ok=0
res "R-93: backup with a mode-0555 directory exits 0, leaves no .ak-setup-work.* and keeps the mode (rc=$rc)" "$ok"

# Fresh installed home for the validator checks (R-94..R-96, R-104).
HV="$(newhome)" || exit 1; "$I" --home "$HV" > "$S/hv.out" 2>&1 || { echo "setup: fresh install failed"; tail -3 "$S/hv.out"; }
P="$S/proj"; mkdir -p "$P/.claude"
# R-94a: a non-PINNED plugin enabled in project settings.json, no settings.local.json -> AC-03 FAIL naming it.
printf '{"enabledPlugins":{"typescript-lsp@claude-plugins-official":true}}\n' > "$P/.claude/settings.json"
"$V" --home "$HV" --project "$P" "$S/ev94a" > "$S/r94a.out" 2>&1
grep -qE '^AC-03 +FAIL.*project plugin typescript-lsp@claude-plugins-official enabled but TRIAL-pending' "$S/r94a.out"; a=$?
# R-94b: a PINNED project plugin with exactly one matching installation record is not rejected (the --arg project
#        path is data, not an input file).
RC="$S/repo94"; mkdir -p "$RC"; cp -a "$ROOT/tooling" "$RC/"
SHA=0123456789abcdef0123456789abcdef01234567
jq --arg s "$SHA" '.project["code-review@claude-plugins-official"] = {status: "PINNED", sha: $s}' "$ROOT/tooling/claude/global/plugins.lock.json" > "$RC/tooling/claude/global/plugins.lock.json"
printf '{"enabledPlugins":{"code-review@claude-plugins-official":true}}\n' > "$P/.claude/settings.json"
mkdir -p "$HV/.claude/plugins"
jq -n --arg pp "$(realpath "$P")" --arg s "$SHA" '{plugins: {"code-review@claude-plugins-official": [{scope: "project", projectPath: $pp, gitCommitSha: $s}]}}' > "$HV/.claude/plugins/installed_plugins.json"
"$RC/tooling/validators/check-agent-setup.sh" --home "$HV" --project "$P" "$S/ev94b" > "$S/r94b.out" 2>&1
grep -E '^AC-03' "$S/r94b.out" | grep -q 'code-review'; b=$?
rm -f "$HV/.claude/plugins/installed_plugins.json"
res "R-94: AC-03 fails a non-PINNED project plugin without settings.local.json, and accepts a valid pinned project installation" "$(( a != 0 || b == 0 ))"

# R-95: an allowlist with entries:[1] (manifest digest updated) -> AC-08 FAIL.
AL="$HV/.config/ak-setup/keyring-exec.allow.json"; MAN="$HV/.config/ak-setup/manifest.sha256"
cp "$AL" "$S/al.ok"; cp "$MAN" "$S/man.ok"
printf '{"comment":"x","entries":[1]}\n' > "$AL"
nh="$(sha256sum < "$AL" | cut -d' ' -f1)"
awk -v p="$AL" -v h="$nh" 'substr($0,67) == p {print h "  " p; next} {print}' "$S/man.ok" > "$MAN"
"$V" --home "$HV" --project "$P" "$S/ev95" > "$S/r95.out" 2>&1
cp "$S/al.ok" "$AL"; cp "$S/man.ok" "$MAN"
grep -qE '^AC-08 +FAIL.*allowlist' "$S/r95.out"; res "R-95: AC-08 FAIL on a malformed allowlist entry with a matching manifest digest" "$?"

# R-96: with a frozen timestamp, a pre-planted result-path symlink is never written through, and two concurrent runs
#       produce two complete, independent results.
mkdir -p "$S/fakedate" "$S/ev96"; printf '#!/bin/sh\necho 20991231T235959Z\n' > "$S/fakedate/date"; chmod 755 "$S/fakedate/date"
echo sentinel > "$S/sentinel"; ln -s "$S/sentinel" "$S/ev96/agent-setup-check-20991231T235959Z.txt"
HV2="$S/hv2"; cp -a "$HV" "$HV2"; python3 -I -c 'import sys; p=sys.argv[3]; t=open(p).read().replace(sys.argv[1], sys.argv[2]); open(p,"w").write(t)' "$HV" "$HV2" "$HV2/.config/ak-setup/manifest.sha256"
PATH="$S/fakedate:$PATH" "$V" --home "$HV" --project "$P" "$S/ev96" > "$S/r96a.out" 2>&1 &
PATH="$S/fakedate:$PATH" "$V" --home "$HV2" --project "$P" "$S/ev96" > "$S/r96b.out" 2>&1 &
wait
ok=1
if [[ "$(cat "$S/sentinel")" == sentinel ]]; then
  n=0; for f in "$S"/ev96/agent-setup-check-*; do [[ -f "$f" && ! -L "$f" ]] && [[ "$(grep -c '^# result:' "$f")" == 1 && "$(grep -c '^AC-09' "$f")" == 1 ]] && n=$((n+1)); done
  [[ $n == 2 ]] && ok=0
fi
res "R-96: result files are never written through a planted symlink; concurrent runs give 2 complete results" "$ok"

# R-104: a home whose owner switched the sandbox on, not hardened, with a working bwrap gets the v8 owner-edit
# guidance, not a reinstall.
jq '.sandbox.enabled = true' "$HV/.claude/settings.json" > "$S/s104" && cat "$S/s104" > "$HV/.claude/settings.json"
"$V" --home "$HV" --project "$P" "$S/ev104" > "$S/r104.out" 2>&1
l="$(grep -E '^AC-05' "$S/r104.out")"
ok=1; [[ "$l" == *MANUAL* && "$l" == *failIfUnavailable=true* && "$l" != *--sandbox-hardened* && "$l" != *"re-run the installer"* ]] && ok=0
grep -rqE -- '--fresh|rollback-agent-setup' "$ROOT/tooling/codex/config.toml" "$ROOT/tooling/codex/rules/ak-protected.rules" && ok=1
res "R-104: AC-05 MANUAL describes the settings edit (no reinstall); Codex config and rules have no --fresh/rollback references" "$ok"

echo "review5: pass=$pass fail=$fail (tree: $ROOT)"
(( fail == 0 ))
