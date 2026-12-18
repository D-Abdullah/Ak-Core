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
req() { jq -cn --arg t "$1" --arg c "$2" --arg d "${REQ_CWD:-$S/hr}" '{hook_event_name:"PermissionRequest",cwd:$d,tool_name:$t,tool_input:{command:$c}}'; }
# Hook fixture: a throwaway clone (ROOT), its HEAD as the launch commit, and a fake home with a Codex configuration
# whose digest the launcher would record.
git clone -q --no-hardlinks "$REPO" "$S/hr" 2>/dev/null || { echo "clone failed" >&2; exit 2; }
HR="$S/hr"; HLC="$(git -C "$HR" rev-parse HEAD)"; FH="$S/fakehome"
mkdir -p "$FH/.codex/rules"; for f in config.toml ak-review.config.toml AGENTS.md rules/ak-protected.rules; do printf 'x\n' > "$FH/.codex/$f"; done
( cd "$FH" && sha256sum .codex/config.toml .codex/ak-review.config.toml .codex/AGENTS.md .codex/rules/ak-protected.rules ) > "$S/cx"
PURL="$(git -C "$HR" remote get-url --push origin)"; PUSHG=1
decide() { local o; o="$(req "$1" "$2" | HOME="$FH" bash "$H" "${3:-$BR}" "$HLC" "$PUSHG" "$HR" "$S/cx" "$PURL")"
  if [[ -z "$o" ]]; then echo none; else printf '%s' "$o" | jq -r '.hookSpecificOutput.decision.behavior // "invalid"' 2>/dev/null || echo invalid; fi; }
allow() { [[ "$(decide Bash "$1" "${2:-$BR}")" == allow ]]; }
none() { [[ "$(decide "${2:-Bash}" "$1")" == none ]]; }

chk "allow: Codex review adapter" allow 'tooling/agents/run-codex-review.sh diff 945f3d4 "scope text"'
chk "allow: push of the run branch" allow "git push origin $BR"
chk "allow: push -u of the run branch" allow "git push -u origin $BR"
chk "allow: fixed draft-PR wrapper" allow 'tooling/agents/open-draft-pr.sh'
chk "deny: Codex task adapter (not available unattended)" none 'tooling/agents/run-codex-task.sh T1 prompts/t1.md'
chk "deny: gh pr create, even with --draft (Codex F-03)" none 'gh pr create --draft --title x --body-file ai/pr.md'
chk "deny: draft-PR wrapper with arguments" none 'tooling/agents/open-draft-pr.sh --repo other/repo'
chk "deny: review adapter with an unknown mode" none 'tooling/agents/run-codex-review.sh --help'
chk "deny: push to main" none 'git push origin main'
chk "deny: push of another branch" none 'git push origin agent/claude/other'
chk "deny: push refs/heads/main" none 'git push origin refs/heads/main'
chk "deny: force push of the run branch" none "git push --force origin $BR"
chk "deny: push with refspec to main" none "git push origin $BR:main"
chk "deny: push option" none "git push -o ci.skip origin $BR"
chk "deny: quoted push" none "git push origin \"$BR\""
chk "deny: PR merge" none 'gh pr merge 3'
chk "deny: chained command" none "tooling/agents/run-codex-review.sh diff x y; rm -rf ai"
chk "deny: && chain" none "git push origin $BR && git push origin main"
chk "deny: command substitution" none 'tooling/agents/run-codex-review.sh diff $(id) y'
chk "deny: backticks" none 'tooling/agents/run-codex-review.sh diff `id` y'
chk "deny: redirection" none 'tooling/agents/run-codex-review.sh diff x y > /etc/x'
chk "deny: glob" none 'tooling/agents/run-codex-review.sh path x tooling/*'
chk "deny: newline" none "$(printf 'git push origin %s\nrm -rf ai' "$BR")"
chk "deny: tab" none "$(printf 'git push\torigin %s' "$BR")"
chk "deny: non-ASCII look-alike" none "$(printf 'tooling/agents/run-codex-review\xd1\x95h diff x y')"
chk "deny: look-alike path" none 'tooling/agents/run-codex-review.sh.evil diff x y'
chk "deny: env prefix" none 'AK_REVIEW_PROMPT=x tooling/agents/run-codex-review.sh diff x y'
chk "deny: non-Bash tool" none 'anything' Write
printf '# changed\n' >> "$HR/tooling/agents/run-codex-review.sh"
chk "deny: review adapter changed since launch (Codex F-02)" none 'tooling/agents/run-codex-review.sh diff 945f3d4 x'
git -C "$HR" checkout -q -- tooling/agents/run-codex-review.sh
printf 'y\n' >> "$FH/.codex/ak-review.config.toml"
chk "deny: Codex reviewer configuration changed since launch" none 'tooling/agents/run-codex-review.sh diff 945f3d4 x'
printf 'x\n' > "$FH/.codex/ak-review.config.toml"
chk "allow again once restored" allow 'tooling/agents/run-codex-review.sh diff 945f3d4 x'
PUSHG=0
chk "deny: push without the push grant" none "git push -u origin $BR"
chk "deny: draft-PR wrapper without the push grant" none 'tooling/agents/open-draft-pr.sh'
chk "allow: review without the push grant" allow 'tooling/agents/run-codex-review.sh diff 945f3d4 x'
PUSHG=1
out_for() { printf '%s' "$1" > "$S/in.json"; HOME="$FH" bash "$H" "$2" "$HLC" 1 "$HR" "$S/cx" "$PURL" < "$S/in.json" | wc -c; }
chk "deny: invalid run branch argument" test "$(out_for "$(req Bash 'git push origin main')" main)" = 0
chk "deny: malformed JSON" test "$(out_for 'not json' "$BR")" = 0
chk "deny: missing digest and URL arguments" test "$(req Bash "git push origin $BR" | bash "$H" "$BR" "$HLC" 1 "$HR" | wc -c)" = 0
# Review F5: approvals need the hook cwd to be the repository root (a look-alike tree elsewhere is not enough).
REQ_CWD="$S"; chk "deny: request from another working directory" none 'tooling/agents/run-codex-review.sh diff 945f3d4 x'; unset REQ_CWD
# Review F2: a push is approved only while nothing redirects it.
git -C "$HR" config remote.origin.push "+refs/heads/$BR:refs/heads/main"
chk "deny: push while remote.origin.push rewrites the refspec" none "git push -u origin $BR"
git -C "$HR" config --unset remote.origin.push
git -C "$HR" config url.https://example.invalid/.pushInsteadOf "$PURL"
chk "deny: push while url.*.pushInsteadOf redirects origin" none "git push -u origin $BR"
git -C "$HR" config --remove-section url.https://example.invalid/
git -C "$HR" remote set-url --push origin https://example.invalid/other.git
chk "deny: push when origin's push URL differs from the launch URL" none "git push -u origin $BR"
git -C "$HR" remote set-url --push origin "$PURL"
# Review F6: a branch carrying a workflow change is never pushed.
( cd "$HR" && git checkout -q -b "$BR" && mkdir -p .github/workflows && printf 'on: push\n' > .github/workflows/x.yml \
  && git add .github/workflows/x.yml && git -c user.name=t -c user.email=t@t commit -qm wf )
chk "deny: push of a branch that changes .github/workflows" none "git push -u origin $BR"
chk "allow: review is not affected by the workflow change" allow 'tooling/agents/run-codex-review.sh diff 945f3d4 x'


# Launcher refusals: run against a throwaway clone so the real repository is untouched.
git clone -q --no-hardlinks "$REPO" "$S/r" 2>/dev/null || { echo "clone failed" >&2; exit 2; }
( cd "$S/r" && git checkout -q -b feature/x )
chk "launcher refuses a branch outside agent/claude/" bash -c 'cd "$1" && bash tooling/agents/run-unattended.sh --dry-run >/dev/null 2>"$1/e"; [[ $? == 3 ]] && grep -q "is not agent/claude" "$1/e"' _ "$S/r"
( cd "$S/r" && git checkout -q -b agent/claude/t1 && touch dirty )
chk "launcher refuses a dirty tree" bash -c 'cd "$1" && bash tooling/agents/run-unattended.sh --dry-run >/dev/null 2>"$1/e"; [[ $? == 3 ]] && grep -q "not clean" "$1/e"' _ "$S/r"
( cd "$S/r" && rm dirty && jq '.max_budget_usd = null' tooling/agents/unattended.config.json > c && mv c tooling/agents/unattended.config.json && git -c user.name=t -c user.email=t@t commit -qam t )
chk "launcher refuses an unset budget" bash -c 'cd "$1" && bash tooling/agents/run-unattended.sh --dry-run >/dev/null 2>"$1/e"; [[ $? == 3 ]] && grep -q "max_budget_usd not set" "$1/e"' _ "$S/r"
( cd "$S/r" && jq '.max_budget_usd = 50' tooling/agents/unattended.config.json > c && mv c tooling/agents/unattended.config.json && git -c user.name=t -c user.email=t@t commit -qam t2 )
progress() { # progress <json or ''> : commit ai/PROGRESS.json in the clone (removed when empty)
  ( cd "$S/r" && rm -f e && if [[ -n "$1" ]]; then mkdir -p ai && printf '%s\n' "$1" > ai/PROGRESS.json && git add -f ai/PROGRESS.json; else git rm -q --ignore-unmatch ai/PROGRESS.json; fi
    git -c user.name=t -c user.email=t@t commit -qm p --allow-empty ); }
lr() { ( cd "$S/r" && bash tooling/agents/run-unattended.sh --dry-run >/dev/null 2>"$S/r.e"; echo $? ); }
progress ''
chk "launcher refuses without ai/PROGRESS.json" bash -c '[[ "$1" == 3 ]] && grep -q "PROGRESS.json is missing" "$2"' _ "$(lr)" "$S/r.e"
progress '{"workflow":{"state":"DATA_MODELING","pendingApproval":{"gate":"DOCS-REVIEW"}}}'
chk "launcher refuses a pending approval" bash -c '[[ "$1" == 3 ]] && grep -q "pending approval" "$2"' _ "$(lr)" "$S/r.e"
progress '{"akBuild":{"stage":"AK0","stageStatus":"in_review","gates":{}}}'
chk "launcher refuses a stage in review" bash -c '[[ "$1" == 3 ]] && grep -q "is in_review" "$2"' _ "$(lr)" "$S/r.e"
progress '{"akBuild":{"stage":"AK0","stageStatus":"in_progress","gates":{"AK-SPEC":"blocked"}}}'
chk "launcher refuses a blocked gate" bash -c '[[ "$1" == 3 ]] && grep -q "running or blocked" "$2"' _ "$(lr)" "$S/r.e"
progress '{"project":"x"}'
chk "launcher refuses state without workflow or akBuild" bash -c '[[ "$1" == 3 ]] && grep -q "no workflow or akBuild" "$2"' _ "$(lr)" "$S/r.e"
progress '{"akBuild":{"stage":"AK0","stageStatus":"in_progress","gates":{"AK-SPEC":"not_run"}}}'
chk "launcher passes the gate check for an active stage" bash -c '[[ "$1" == 3 ]] && ! grep -qE "PROGRESS|gate|approval" "$2"' _ "$(lr)" "$S/r.e"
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
