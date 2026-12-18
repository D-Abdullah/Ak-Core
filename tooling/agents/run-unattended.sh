#!/usr/bin/env bash
# run-unattended.sh — start an unattended Claude Code run that works until the next owner gate (CR-SD-09 rev 2).
# Usage (owner, from a plain terminal in the repository): tooling/agents/run-unattended.sh [--dry-run]
# The owner starting this script is the explicit consent for auto mode (CR-SD-09 4.1); no settings file ever makes auto
# the default. Preconditions (refuses and changes nothing otherwise; every check must complete, Codex review F-04):
#   - current branch agent/claude/<task>, working tree clean (git status must succeed);
#   - ai/PROGRESS.json present and valid, and the current stage is not waiting on a gate (CR 4.2; Codex F-01):
#     refused when workflow.pendingApproval is set, akBuild.stageStatus is in_review or blocked, or any gate is
#     running or blocked; refused when neither workflow nor akBuild is present;
#   - Claude Code version equals the pin in tooling/agents/unattended.config.json;
#   - a fresh validator run exits 0 with "fails=0", AC-05 hardened, AC-10 MANUAL, and no PENDING line other than AC-07
#     (AC-07 PENDING is accepted only with the stored adapter selftest summary showing 5/5);
#   - .claude/settings.json denies exactly Edit(.github/workflows/**) and Write(.github/workflows/**) (Codex F-05).
# Push grant: the run may push its own branch and open a draft PR only when GitHub reports main as protected (ruleset
# or branch protection) and no workflow file references repository secrets; otherwise the run works locally only.
# The run: up to max_runs invocations of
#   claude -p --permission-mode auto --permission-prompts none --output-format json --max-turns <left> --max-budget-usd <left>
# with a run-scoped --settings overlay: the PermissionRequest hook (a private copy of unattended-permission.sh, outside
# the repository) and the sandbox grants the Codex review adapter needs (Codex state directory, Codex API hosts:
# ASSUMPTION, verified live by AC-10). No command is excluded from the sandbox (Codex F-02). Codex TASK mode is not
# available to unattended runs (it creates worktrees outside the repository).
# Continuation (Codex F-06): the run ends its final message with one line "AK-RUN-STATUS: GATE|BLOCKER|CHECKPOINT|DONE".
# Only CHECKPOINT starts another invocation from the handoff, within the remaining budget and turns (cumulative).
# Three consecutive failed invocations stop the run. If an invocation ends without updating a handoff file, the launcher
# writes ai/runs/unattended-<UTC>-summary.md so the next session can recover.
# Logs: ai/runs/unattended-<UTC>-<n>.json (git-ignored). Exit: 0 stopped at GATE/DONE/CHECKPOINT limit; 2 usage;
# 3 refused; 4 stopped on BLOCKER, failures, budget or turns.
set -uo pipefail
DRY=0; [[ "${1:-}" == --dry-run ]] && DRY=1
[[ $# -le 1 && ( $# -eq 0 || $DRY -eq 1 ) ]] || { sed -n '2,28p' "$0" >&2; exit 2; }
REPO="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "run-unattended: not in a git repository" >&2; exit 3; }
cd "$REPO" || exit 3
CFG=tooling/agents/unattended.config.json
refuse() { echo "run-unattended: refused: $*" >&2; exit 3; }
for b in jq git claude timeout gh sha256sum; do command -v "$b" >/dev/null 2>&1 || refuse "missing $b"; done
BUD="$(jq -er '.max_budget_usd | select(type=="number" and . > 0)' "$CFG" 2>/dev/null)" || refuse "max_budget_usd not set in $CFG"
TURNS="$(jq -er '.max_turns | select(type=="number" and . > 0 and floor == .)' "$CFG" 2>/dev/null)" || refuse "max_turns not set in $CFG"
PIN="$(jq -er '.claude_version_pin | select(type=="string" and length > 0)' "$CFG" 2>/dev/null)" || refuse "claude_version_pin not set"
RUNS="$(jq -er '(.max_runs // 3) | select(type=="number" and . >= 1 and . <= 10 and floor == .)' "$CFG" 2>/dev/null)" || refuse "max_runs invalid"

# Git state.
BR="$(git symbolic-ref --quiet --short HEAD)" || refuse "detached HEAD"
[[ "$BR" =~ ^agent/claude/[A-Za-z0-9._-]{1,80}$ ]] || refuse "branch '$BR' is not agent/claude/<task>"
st="$(git status --porcelain)" || refuse "git status failed"
[[ -z "$st" ]] || refuse "working tree is not clean"
LC="$(git rev-parse --verify HEAD)" || refuse "cannot resolve HEAD"

# Owner gates (CR 4.2).
P=ai/PROGRESS.json
[[ -f "$P" ]] || refuse "$P is missing (unattended runs start only from a recorded stage; AK-PREP has none)"
jq -e 'type == "object"' "$P" >/dev/null 2>&1 || refuse "$P is not valid JSON"
gate="$(jq -r '
  if (.workflow == null and .akBuild == null) then "no workflow or akBuild state"
  elif (.workflow.pendingApproval // null) != null then "pending approval: \(.workflow.pendingApproval | tostring)"
  elif ((.akBuild.stageStatus // "") | IN("in_review", "blocked")) then "stage \(.akBuild.stage) is \(.akBuild.stageStatus)"
  elif ([(.gates // {}), (.akBuild.gates // {})] | map(to_entries[] | select(.value | IN("running", "blocked"))) | length) > 0
    then "a gate is running or blocked"
  else "" end' "$P" 2>/dev/null)" || refuse "cannot read the gate state from $P"
[[ -z "$gate" ]] || refuse "waiting on a gate or unclear state: $gate"

# Tooling.
CV="$(timeout 20 claude --version </dev/null 2>/dev/null | head -1 | awk '{print $1}')"
[[ "$CV" == "$PIN" ]] || refuse "claude version '$CV' differs from the pin '$PIN' (update the pin only after review)"
jq -e '(.permissions.deny // []) as $d | ($d | index("Edit(.github/workflows/**)")) != null and ($d | index("Write(.github/workflows/**)")) != null' \
  .claude/settings.json >/dev/null 2>&1 || refuse ".claude/settings.json does not deny Edit(.github/workflows/**) and Write(.github/workflows/**)"
allow_hits="$(for f in "$HOME/.claude/settings.json" .claude/settings.json .claude/settings.local.json; do
  [[ -f "$f" ]] && jq -r '.permissions.allow[]? | select(test("^Bash(\\(\\*?\\))?$|^Bash\\((\\*|git \\*|gh \\*|git (-c|push|config|remote [^-])|gh (api|auth|pr (create|merge|edit)|release|repo|secret|workflow)|curl|wget|tooling/agents/)"))' "$f" 2>/dev/null; done)"
[[ -z "$allow_hits" ]] || refuse "allow rules for pushing, git config, GitHub writes, curl, wget or the agent adapters would bypass the run's approver: $(printf '%s ' $allow_hits)"
TMPV="$(mktemp -d "${TMPDIR:-/tmp}/ak-unattended.XXXXXX")" || refuse "cannot create a temp dir"
trap 'rm -rf -- "$TMPV"' EXIT
tooling/validators/check-agent-setup.sh --with-codex "$TMPV" > "$TMPV/v.out" 2>&1 || refuse "the validator did not complete successfully"
grep -q '^# result: fails=0 ' "$TMPV/v.out" || refuse "validator reports failures"
grep -q '^AC-05  MANUAL   hardened' "$TMPV/v.out" || refuse "AC-05 is not hardened (sandbox.failIfUnavailable)"
grep -q '^AC-10  MANUAL ' "$TMPV/v.out" || refuse "AC-10 is not ready: $(grep '^AC-10' "$TMPV/v.out" | cut -c1-200)"
pend="$(grep -E '^AC-[0-9]+ +PENDING' "$TMPV/v.out" | grep -v '^AC-07 ' | cut -c1-120)"
[[ -z "$pend" ]] || refuse "open validator items: $pend"
if grep -q '^AC-07  PENDING' "$TMPV/v.out"; then
  ST=ai/prep/evidence/codex-selftest
  grep -qsE '^RESULT: 5/5 ' "$ST/SUMMARY.txt" || refuse "AC-07 PENDING without a stored 5/5 adapter selftest ($ST/SUMMARY.txt; run tooling/agents/selftest/run-selftest.sh)"
  grep -v '^#' "$ST/manifest.txt" | sha256sum -c --quiet --strict - >/dev/null 2>&1 \
    || refuse "the Codex adapters changed since the stored selftest; run tooling/agents/selftest/run-selftest.sh again"
fi

# Push grant: main must be protected on GitHub and no workflow may read repository secrets (Codex F-05).
PUSH=0; why_nopush=""
url="$(git remote get-url origin 2>/dev/null)"
if [[ "$url" =~ ^(git@github\.com:|https://github\.com/)([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)$ ]]; then
  slug="${BASH_REMATCH[2]%.git}"
  rules="$(timeout 30 gh api "repos/$slug/rules/branches/main" --jq '[.[].type] | join(",")' 2>/dev/null)"
  prot="$(timeout 30 gh api "repos/$slug/branches/main/protection" --jq '.url' 2>/dev/null)"
  if [[ "$rules" == *pull_request* || "$rules" == *non_fast_forward* || -n "$prot" ]]; then PUSH=1
  else why_nopush="GitHub does not report main as protected (ruleset with pull_request/non_fast_forward or branch protection)"; fi
else why_nopush="origin is not a github.com repository"; fi
if (( PUSH )) && [[ -d .github/workflows ]] && grep -rqsE 'secrets\.[A-Za-z_]' .github/workflows; then
  PUSH=0; why_nopush="a workflow references repository secrets; agent branches must not trigger it"
fi

# Private copy of the approver, outside the repository (Codex F-02).
HOOK="$TMPV/unattended-permission.sh"
cp -- tooling/agents/unattended-permission.sh "$HOOK" && chmod 500 "$HOOK" || refuse "cannot stage the permission hook"
# The run gets write access to the Codex state directory; the hook approves a review only while the reviewer's
# configuration still has the bytes recorded here.
CX="$TMPV/codex.sha256"
( cd "$HOME" && sha256sum .codex/config.toml .codex/ak-review.config.toml .codex/AGENTS.md .codex/rules/ak-protected.rules ) > "$CX" 2>/dev/null \
  || refuse "cannot record the Codex configuration digest (is the Codex setup installed?)"
chmod 400 "$CX"; chmod 500 "$TMPV"
PURL="$(git remote get-url --push origin 2>/dev/null)" || refuse "no origin remote"
hc="$(printf '%q ' "$HOOK" "$BR" "$LC" "$PUSH" "$REPO" "$CX" "$PURL")"
OVL="$(jq -cn --arg c "${hc% }" '{
  hooks: {PermissionRequest: [{matcher: "Bash", hooks: [{type: "command", command: $c}]}]},
  sandbox: {filesystem: {allowWrite: ["~/.codex"]}, network: {allowedDomains: ["api.openai.com", "chatgpt.com", "auth.openai.com"]}}}')"
STATUS_RULE="End your final message with exactly one line: AK-RUN-STATUS: GATE (an owner gate is reached; phase summary and pending gate request written), BLOCKER, CHECKPOINT (context checkpoint; handoff written; more work remains) or DONE."
PUSH_RULE="Do not push and do not open pull requests in this run (${why_nopush:-no push grant})."
(( PUSH )) && PUSH_RULE="You may push only with 'git push -u origin $BR' and open the pull request only with 'tooling/agents/open-draft-pr.sh'."
PROMPT="Unattended AK-Core run on branch $BR. Resume per MP-ORCH (AK-Core-Master-Prompt.md Part B) from ai/PROGRESS.json and ai/HANDOFF.md. Nobody answers questions or permission prompts during this run: record each question in ai/OPEN-QUESTIONS.md with numbered options and a recommended option, and continue with work that does not depend on it. Owner gates stop the run: write the AK-CORE.md 2.4 phase summary and the pending gate request, then stop. Automated gates pass only with green evidence and every required review stored; for Codex reviews use tooling/agents/run-codex-review.sh only. Stop after three consecutive failures of the same check. Always update ai/HANDOFF.md before stopping. Never approve a gate, merge, release, deploy or delete data. $PUSH_RULE $STATUS_RULE"

mkdir -p ai/runs; TS="$(date -u +%Y%m%dT%H%M%SZ)"
if (( DRY )); then
  printf 'dry run: preconditions met\nbranch=%s launch_commit=%s budget_usd=%s max_turns=%s max_runs=%s claude=%s push_grant=%s %s\noverlay=%s\n' \
    "$BR" "$LC" "$BUD" "$TURNS" "$RUNS" "$CV" "$PUSH" "$why_nopush" "$OVL"
  exit 0
fi
echo "run-unattended: starting on $BR (budget USD $BUD, $TURNS turns, up to $RUNS invocations, push=$PUSH)"
spent=0; used=0; fails=0; i=0; final=4; status=""
while (( i < RUNS )); do
  i=$((i+1))
  left_b="$(jq -n --argjson b "$BUD" --argjson s "$spent" '($b - $s) * 100 | floor / 100')"
  left_t=$((TURNS - used))
  if jq -e -n --argjson l "$left_b" '$l < 1' >/dev/null || (( left_t < 10 )); then status="LIMIT"; break; fi
  OUT="ai/runs/unattended-$TS-$i.json"; before="$(git rev-parse HEAD)"
  p="$PROMPT"; (( i > 1 )) && p="$PROMPT This is continuation $i after a CHECKPOINT: resume from the handoff."
  claude -p "$p" --permission-mode auto --permission-prompts none --output-format json \
    --max-turns "$left_t" --max-budget-usd "$left_b" --settings "$OVL" </dev/null > "$OUT" 2> "$OUT.stderr"
  rc=$?
  # Cumulative accounting; a missing cost counts as the whole remaining budget (field names: ASSUMPTION, see CR).
  c="$(jq -r '.total_cost_usd // empty' "$OUT" 2>/dev/null)"; t="$(jq -r '.num_turns // empty' "$OUT" 2>/dev/null)"
  spent="$(jq -n --argjson s "$spent" --argjson c "${c:-$left_b}" '$s + $c')"; used=$((used + ${t:-$left_t}))
  status="$(jq -r '.result // ""' "$OUT" 2>/dev/null | grep -oE 'AK-RUN-STATUS: (GATE|BLOCKER|CHECKPOINT|DONE)' | tail -1 | cut -d' ' -f2)"
  if (( rc != 0 )) || [[ -z "$status" ]]; then fails=$((fails+1)); else fails=0; fi
  if ! git diff --name-only "$before" HEAD -- ai/HANDOFF.md ai/prep/HANDOFF.md 2>/dev/null | grep -q . \
     && ! git status --porcelain -- ai/HANDOFF.md ai/prep/HANDOFF.md 2>/dev/null | grep -q .; then
    printf '# Unattended run %s invocation %s\n\nEnded (exit %s, status %s) without updating a handoff file.\nBranch %s, commits %s..%s. Cost so far USD %s, turns %s.\nRecover per AK-CORE.md (resume protocol) before continuing.\n' \
      "$TS" "$i" "$rc" "${status:-none}" "$BR" "$before" "$(git rev-parse HEAD)" "$spent" "$used" > "ai/runs/unattended-$TS-summary.md"
  fi
  case "$status" in
    GATE|DONE) final=0; break;;
    CHECKPOINT) final=0; continue;;
    BLOCKER) final=4; break;;
  esac
  (( fails >= 3 )) && { status="FAILURES"; final=4; break; }
done
echo "run-unattended: stopped after $i invocation(s): status=${status:-none}, cost USD $spent, turns $used; logs ai/runs/unattended-$TS-*.json"
command -v notify-send >/dev/null 2>&1 && notify-send "AK-Core unattended run stopped" "${status:-none} on $BR" 2>/dev/null
exit "$final"
