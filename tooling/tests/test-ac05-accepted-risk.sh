#!/usr/bin/env bash
# test-ac05-accepted-risk.sh — AC-05 and the owner-accepted risk "Bash sandbox off" (CR-034, AR-001, PD-027).
# Usage: tooling/tests/test-ac05-accepted-risk.sh [repo-root-to-test]
# Works on a copy of the tooling in a temporary git repository with temporary homes. Inherited GIT_* variables are
# dropped, HOME points to a temporary home, and claude, codex and bwrap are substitutes: the caller's repository, the
# real home, the network and the real CLIs are never used. Run it against an older tree to see it fail. Exit 1 when
# any check fails, 2 when the fixture cannot be built safely.
set -uo pipefail
export LC_ALL=C
die() { echo "fixture: $*" >&2; exit 2; }
while IFS= read -r v; do unset "$v"; done < <(compgen -e GIT_)
ROOT="$(cd "${1:-$(dirname "$0")/../..}" && pwd)" || die "no tree to test"
# cp follows a symlink that is named as its source: refuse one in any path that is copied below.
SREC="$ROOT/governance/accepted-risks.json"
for f in tooling .mcp.json .claude .claude/settings.json .claude/hooks .claude/hooks/protected-paths.conf governance governance/accepted-risks.json; do
  [[ ! -L "$ROOT/$f" ]] || die "$f is a symlink; nothing was copied"
done
[[ ! -e "$SREC" || -f "$SREC" ]] || die "the record is not a regular file"
S="$(mktemp -d "${TMPDIR:-/tmp}/ak-ac05.XXXXXX")" && S="$(realpath -- "$S")" || die "no temporary directory"
trap 'rm -rf -- "$S"' EXIT
R="$S/repo"; H="$S/home"; P="$S/project"; BIN="$S/bin"
mkdir -p "$R/governance" "$R/.claude/hooks" "$H/.claude" "$P/.claude" "$BIN" || die "cannot create the folders"
export HOME="$H" GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
for c in claude codex; do printf '#!/bin/sh\necho "0.0.0 (test substitute)"\n' > "$BIN/$c"; done
probe() { printf '#!/bin/sh\nexit %s\n' "$1" > "$BIN/bwrap"; chmod 755 "$BIN/bwrap"; }
GIT="$(command -v git)" || die "no git"
gitbad() { # git substitute: cat-file prints the right bytes and then reports an error
  printf '#!/bin/sh\n"%s" "$@" || exit\n[ "$1" != cat-file ] || exit 1\n' "$GIT" > "$BIN/git"; chmod 755 "$BIN/git"; hash -r; }
gitgood() { rm -f -- "$BIN/git"; hash -r; }
probe 0; chmod 755 "$BIN/claude" "$BIN/codex"; export PATH="$BIN:$PATH"
cp -a "$ROOT/tooling" "$R/" && cp "$ROOT/.mcp.json" "$R/" && cp "$ROOT/.claude/settings.json" "$R/.claude/" \
  && cp "$ROOT/.claude/hooks/protected-paths.conf" "$R/.claude/hooks/" || die "copy failed"
# cp -a keeps symlinks, and a later write through one would leave the fixture: refuse a tree that has any.
links="$(find "$R/tooling" -type l -print -quit)" && [[ -z "$links" ]] || die "the tooling folder holds a symlink; nothing was written"
# This test covers AC-05 only; the slow guard self-test that AC-06 runs is replaced in the copy.
GT="$R/tooling/claude/global/hooks/tests/test-guard.sh"
rm -f -- "$GT" && printf '#!/bin/sh\necho "guard self-test: replaced"\n' > "$GT" && chmod 755 "$GT" || die "cannot replace the guard test"
V="$R/tooling/validators/check-agent-setup.sh"; BL="$R/tooling/claude/global/settings.baseline.json"
REC="$R/governance/accepted-risks.json"
good='{
  "version": 1,
  "risks": [
    {
      "id": "AR-001",
      "check": "AC-05",
      "decision": "PD-027",
      "scope": "user",
      "setting": "sandbox.enabled",
      "value": false
    }
  ]
}'
git init -q "$R" || die "git init failed"
[[ "$(git -C "$R" rev-parse --absolute-git-dir)" == "$R/.git" && "$(git -C "$R" rev-parse --show-toplevel)" == "$R" ]] \
  || die "the repository is not inside the temporary directory"
git -C "$R" config user.email t@example.invalid; git -C "$R" config user.name t
commit() { git -C "$R" add -A && git -C "$R" commit -qm t --allow-empty || die "commit failed"; }
record() { rm -f -- "$REC"; [[ -z "$1" ]] || printf '%s\n' "$1" > "$REC"; commit; }
user() { jq "$1" "$BL" > "$H/.claude/settings.json"; }         # user settings = baseline + a change
proj() { rm -f -- "$P/.claude/settings.local.json"; [[ -z "$1" ]] || printf '%s\n' "$1" > "$P/.claude/settings.local.json"; }
n=0; bad=0; L=""; RC=0; EV=""
run() { # each run has its own evidence folder
  EV="$(mktemp -d "$S/ev.XXXXXX")" || die "no evidence folder"
  "$V" --claude-only --home "$1" --project "$2" "$EV" > "$S/v.out" 2>&1; RC=$?; L="$(grep -E '^AC-05 ' "$S/v.out")"; }
fails() { sed -n 's/^# result: fails=\([0-9]*\) .*/\1/p' "$S/v.out"; }
ok() { n=$((n+1)); echo "PASS [$n] $1"; }
no() { n=$((n+1)); bad=$((bad+1)); echo "FAIL [$n] $1"; }
line() { # line <name> <status> <text that the AC-05 line must contain>
  if [[ "$L" =~ ^AC-05\ +$2\  && "$L" == *"$3"* ]]; then ok "$1"
  else no "$1"; printf '      wanted %s with "%s"; got: %s\n' "$2" "$3" "${L:0:150}"; fi; }
is() { run "$H" "$P"; line "$@"; }
chk() { local name="$1"; shift; if "$@" >/dev/null 2>&1; then ok "$name"; else no "$name"; fi; }
off_fail() { is "$1 -> FAIL" FAIL "sandbox disabled"; }
OFF='.sandbox.enabled = false'; ON='.sandbox.enabled = true'

echo "== the accepted risk"
record "$good"; user "$OFF"; proj ""
is "sandbox off with the record -> RISK that names PD-027" RISK "accepted risk PD-027 (record AR-001)"; f0="$(fails)"
record ""; off_fail "sandbox off without a record"
chk "the missing record adds exactly one FAIL" test "$(fails)" = "$((f0 + 1))"

echo "== records that do not count (one case per reason)"
dup="${good/\"decision\"/\"decision\": \"PD-026\", \"decision\"}"
record "${good/PD-027/PD-026}"; off_fail "committed, but another content (PD-026)"
record "$dup"; off_fail "committed, but a key is there twice"
record ""; printf '%s\n' "$good" > "$REC"; off_fail "valid, but not committed"
record "$dup"; printf '%s\n' "$good" > "$REC"; git -C "$R" update-index --assume-unchanged governance/accepted-risks.json
chk "(setup) git diff does not see the next case" git -C "$R" diff --quiet HEAD -- governance/accepted-risks.json
off_fail "valid in the working tree only, hidden with assume-unchanged"
git -C "$R" update-index --no-assume-unchanged governance/accepted-risks.json
record "$good"; printf ' \n' >> "$REC"; off_fail "committed, but the working file differs"
record "$good"; mv "$REC" "$S/real.json"; ln -s "$S/real.json" "$REC"; off_fail "committed, but the working file is a symlink"
record "$good"; gitbad; off_fail "committed, but git reports an error after the right bytes"; gitgood
record ""; mkdir -p "$P/governance"; printf '%s\n' "$good" > "$P/governance/accepted-risks.json"; off_fail "only in the inspected project"

echo "== the record covers nothing else"
record "$good"
user "$OFF | .sandbox.allowUnsandboxedCommands = true"; is "off, allowUnsandboxedCommands=true -> FAIL" FAIL "allowUnsandboxedCommands=true"
user "$OFF | .sandbox.network.allowedDomains += [\"evil.example\"]"; is "off, wider network list -> FAIL" FAIL "outside the baseline"
user "$OFF"; proj '{"sandbox":{"enabled":false}}'; off_fail "off in the project too"
proj '{"sandbox":{"enabled":true}}'; off_fail "off for the user, on in the project (effectively on)"
probe 1; off_fail "the same with a failing bwrap probe"
user "$ON"; proj ""; is "on, the bwrap probe fails -> FAIL" FAIL "bwrap probe failed"; probe 0
proj '{"sandbox":{"enabled":false}}'; off_fail "on for the user, off in the project"; proj ""
user "$ON | .sandbox.allowUnsandboxedCommands = true"; is "on, allowUnsandboxedCommands=true -> FAIL" FAIL "allowUnsandboxedCommands=true"
user "$ON | .sandbox.network.allowedDomains += [\"evil.example\"]"; is "on, wider network list -> FAIL" FAIL "outside the baseline"
user '.sandbox.enabled = null'; is "sandbox.enabled = null -> FAIL" FAIL "non-boolean"
user 'del(.sandbox)'; is "no sandbox section -> FAIL" FAIL "effective sandbox.enabled is unset"
user "$ON"; is "on, not hardened -> MANUAL" MANUAL "effective over all scopes"
user "$ON | .sandbox.failIfUnavailable = true"; is "on and hardened -> MANUAL hardened" MANUAL "  hardened"

echo "== a complete default install (sandbox off): result file and exit status"
I="$S/installed"; mkdir -m 700 "$I" && : > "$I/.ak-setup-test-home"; record "$good"
"$R/tooling/install-agent-setup.sh" --home "$I" > "$S/i.out" 2>&1 || die "the installer failed"
stored() { # stored <regex> : this run wrote exactly one file, and it holds exactly one AC-05 line, which matches
  local f=("$EV"/*); [[ ${#f[@]} == 1 && -f "${f[0]}" && "$(grep -c '^AC-05 ' "${f[0]}")" == 1 ]] && grep -qE "$1" "${f[0]}"; }
for p in 0 1; do
  probe "$p"; run "$I" "$R"; line "accepted risk, bwrap probe exit $p -> RISK" RISK "PD-027"
  chk "... the validator ends with fails=0 and exit 0" test "$(fails) $RC" = "0 0"
  chk "... the file of this run holds the RISK line" stored '^AC-05 +RISK .*PD-027'
done
probe 0

if [[ -f "$SREC" ]]; then
  rm -f -- "$REC"; cp "$SREC" "$REC"; commit; user "$OFF"; is "the record of this repository -> RISK" RISK "PD-027"
else echo "SKIP the record of this repository (governance/accepted-risks.json is not there yet)"; fi

echo "ac05-accepted-risk: checks=$n fail=$bad"
(( bad == 0 ))
