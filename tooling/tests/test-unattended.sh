#!/usr/bin/env bash
# test-unattended.sh — tests for the CR-SD-09 unattended-run tooling: the run-scoped PermissionRequest hook
# (tooling/agents/unattended-permission.sh) and the launcher's refusals (tooling/agents/run-unattended.sh --dry-run).
# Usage: bash tooling/tests/test-unattended.sh   (from the repository root; needs bash, jq, git)
set -uo pipefail
REPO="$(git rev-parse --show-toplevel)" || exit 2
H="$REPO/tooling/agents/unattended-permission.sh"; L="$REPO/tooling/agents/run-unattended.sh"
S="$(mktemp -d "${TMPDIR:-/tmp}/ua-test.XXXXXX")" || exit 2
trap 'rm -rf -- "$S"' EXIT
n=0; bad=0; BR=agent/claude/t1
chk() { local name="$1"; shift; n=$((n+1)); if "$@"; then echo "PASS [$n] $name"; else bad=$((bad+1)); echo "FAIL [$n] $name"; fi; }
req() { jq -cn --arg t "$1" --arg c "$2" '{hook_event_name:"PermissionRequest",tool_name:$t,tool_input:{command:$c}}'; }
decide() { local o; o="$(req "$1" "$2" | bash "$H" "${3:-$BR}")"
  if [[ -z "$o" ]]; then echo none; else printf '%s' "$o" | jq -r '.hookSpecificOutput.decision.behavior // "invalid"' 2>/dev/null || echo invalid; fi; }
allow() { [[ "$(decide Bash "$1" "${2:-$BR}")" == allow ]]; }
none() { [[ "$(decide "${2:-Bash}" "$1")" == none ]]; }

chk "allow: Codex review adapter" allow 'tooling/agents/run-codex-review.sh diff 945f3d4~1 "scope text"'
chk "allow: Codex task adapter" allow 'tooling/agents/run-codex-task.sh T1 prompts/t1.md'
chk "allow: push of the run branch" allow "git push origin $BR"
chk "allow: push -u of the run branch" allow "git push -u origin $BR"
chk "allow: draft PR" allow 'gh pr create --draft --title "x" --body-file ai/pr.md'
chk "deny: push to main" none 'git push origin main'
chk "deny: push of another branch" none 'git push origin agent/claude/other'
chk "deny: push refs/heads/main" none 'git push origin refs/heads/main'
chk "deny: force push of the run branch" none "git push --force origin $BR"
chk "deny: push with refspec to main" none "git push origin $BR:main"
chk "deny: non-draft PR" none 'gh pr create --title x'
chk "deny: PR merge" none 'gh pr merge 3'
chk "deny: chained command" none "tooling/agents/run-codex-review.sh diff x y; rm -rf ai"
chk "deny: && chain" none "git push origin $BR && git push origin main"
chk "deny: command substitution" none 'tooling/agents/run-codex-review.sh diff $(id) y'
chk "deny: backticks" none 'tooling/agents/run-codex-review.sh diff `id` y'
chk "deny: redirection" none 'tooling/agents/run-codex-review.sh diff x y > /etc/x'
chk "deny: newline" none "$(printf 'git push origin %s\nrm -rf ai' "$BR")"
chk "deny: look-alike path" none 'tooling/agents/run-codex-review.sh.evil diff x y'
chk "deny: non-Bash tool" none 'anything' Write
out_for() { local in="$1" br="$2"; printf '%s' "$in" > "$S/in.json"; bash "$H" "$br" < "$S/in.json" | wc -c; }
chk "deny: invalid run branch argument" test "$(out_for "$(req Bash 'git push origin main')" main)" = 0
chk "deny: malformed JSON" test "$(out_for 'not json' "$BR")" = 0

# Launcher refusals: run against a throwaway clone so the real repository is untouched.
git clone -q --no-hardlinks "$REPO" "$S/r" 2>/dev/null || { echo "clone failed" >&2; exit 2; }
( cd "$S/r" && git checkout -q -b feature/x )
chk "launcher refuses a branch outside agent/claude/" bash -c 'cd "$1" && bash tooling/agents/run-unattended.sh --dry-run >/dev/null 2>"$1/e"; [[ $? == 3 ]] && grep -q "is not agent/claude" "$1/e"' _ "$S/r"
( cd "$S/r" && git checkout -q -b agent/claude/t1 && touch dirty )
chk "launcher refuses a dirty tree" bash -c 'cd "$1" && bash tooling/agents/run-unattended.sh --dry-run >/dev/null 2>"$1/e"; [[ $? == 3 ]] && grep -q "not clean" "$1/e"' _ "$S/r"
( cd "$S/r" && rm dirty && jq '.max_budget_usd = null' tooling/agents/unattended.config.json > c && mv c tooling/agents/unattended.config.json && git -c user.name=t -c user.email=t@t commit -qam t )
chk "launcher refuses an unset budget" bash -c 'cd "$1" && bash tooling/agents/run-unattended.sh --dry-run >/dev/null 2>"$1/e"; [[ $? == 3 ]] && grep -q "max_budget_usd not set" "$1/e"' _ "$S/r"
chk "launcher rejects unknown arguments" bash -c 'bash "$1" --yes >/dev/null 2>&1; [[ $? == 2 ]]' _ "$L"

# AC-10 in the validator: auto/bypass/dontAsk as a file default is a FAIL; a clean test home is not.
V="$REPO/tooling/validators/check-agent-setup.sh"
ac10() { # ac10 <mode or ''> : prints the AC-10 line for a throwaway home
  local h="$S/h-${1:-none}" o="$S/o-${1:-none}"; mkdir -p "$h/.claude" "$o"
  [[ -n "$1" ]] && jq -n --arg m "$1" '{permissions:{defaultMode:$m}}' > "$h/.claude/settings.json"
  timeout 200 "$V" --home "$h" --claude-only "$o" >/dev/null 2>&1
  grep -h '^AC-10' "$o"/agent-setup-check-* 2>/dev/null; }
for m in auto bypassPermissions dontAsk; do
  chk "AC-10 FAIL when a settings file defaults to $m" bash -c '[[ "$1" == "AC-10  FAIL"*"defaultMode=$2"* ]]' _ "$(ac10 "$m")" "$m"
done
chk "AC-10 FAIL for a home without a default mode (built-in start is auto)" bash -c '[[ "$1" == "AC-10  FAIL"*"no permissions.defaultMode"* ]]' _ "$(ac10 '')"
chk "AC-10 not FAIL for a home that pins defaultMode=acceptEdits" bash -c '[[ -n "$1" && "$1" != "AC-10  FAIL"* ]]' _ "$(ac10 acceptEdits)"

echo "SUMMARY steps=$n pass=$((n - bad)) fail=$bad"
(( bad == 0 ))
