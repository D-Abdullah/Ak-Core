#!/usr/bin/env bash
# run-unattended.sh — start an unattended Claude Code run that works until the next owner gate (CR-SD-09 rev 3).
# Usage (owner, from a plain terminal in the repository): tooling/agents/run-unattended.sh [--dry-run]
# The owner starting this script is the explicit consent for auto mode (CR-SD-09 4.1); no settings file ever makes auto
# the default. Unattended runs are LOCAL ONLY (owner decision 2026-12-19): they commit to their agent/claude/<task>
# branch and never push, open pull requests or write to GitHub; the owner reviews the branch and publishes it.
# Preconditions (refuses and changes nothing otherwise; every probe must succeed, Codex reviews F-04, re-review F-05):
#   - current branch agent/claude/<task>, working tree clean;
#   - ai/PROGRESS.json describes a runnable stage (Codex F-01, re-review F-01), re-checked before EVERY invocation:
#     akBuild: stage AK0..AK9 with stageStatus not_started, in_progress or needs_revision; or, without akBuild,
#     workflow.state set and workflow.pendingApproval present and null; and no gate running or blocked;
#   - exactly one remote, origin, with one URL and no push/URL rewriting configuration (its refs are compared after
#     every invocation);
#   - Claude Code version equals the pin in tooling/agents/unattended.config.json (the probe must succeed);
#   - a fresh validator run exits 0 with "fails=0", AC-05 hardened, AC-10 MANUAL, and no PENDING line other than AC-07
#     (AC-07 PENDING is accepted only with the stored adapter selftest summary showing 5/5 over unchanged adapters);
#   - .claude/settings.json denies exactly Edit(.github/workflows/**) and Write(.github/workflows/**);
#   - no allow rule in any settings scope pre-approves every Bash command or the agent adapters.
# The run: up to max_runs invocations of
#   claude -p --permission-mode auto --permission-prompts none --output-format json --max-turns <left> --max-budget-usd <left>
# with a run-scoped --settings overlay holding private, read-only copies (outside the repository) of
#   - unattended-guard.sh (PreToolUse, every tool call): blocks push, PR, remote and network tools, indirect commands
#     and every adapter call the approver would not accept (re-review F-02, round 3 F-01/F-04);
#   - unattended-permission.sh (PermissionRequest): approves only the Codex review adapter on a review pack, while the
#     adapter and the files that it runs are byte-identical to the launch commit and the Codex configuration matches the
#     launch digest;
# and the sandbox grants the review adapter needs (Codex state directory, Codex API hosts: ASSUMPTION, verified live
# by AC-10). No command is excluded from the sandbox. Codex TASK mode is not available to unattended runs.
# Continuation (Codex F-06, re-review F-09, round 3 F-06/F-07): an invocation succeeds only when claude exits 0, the
# output is exactly one JSON object with a valid cost and turn count, and the LAST line of the result is exactly
# "AK-RUN-STATUS: GATE|BLOCKER|CHECKPOINT|DONE". Only CHECKPOINT starts another invocation (cumulative budget and
# turns). Any failure stops the run. Before and after every invocation the branch must still be the launch branch.
# If an invocation ends without updating a handoff file, the launcher writes ai/runs/unattended-<UTC>-summary.md.
# Logs: ai/runs/unattended-<UTC>-<n>.json (git-ignored).
# Exit: 0 stopped at GATE or DONE; 2 usage; 3 refused; 4 stopped on BLOCKER, failures, exhausted budget/turns/runs,
# a gate appearing mid-run, BRANCH_CHANGED, or REMOTE_CHANGED (the remote's refs or remote configuration changed:
# investigate).
set -uo pipefail
DRY=0; [[ "${1:-}" == --dry-run ]] && DRY=1
[[ $# -le 1 && ( $# -eq 0 || $DRY -eq 1 ) ]] || { sed -n '2,36p' "$0" >&2; exit 2; }
REPO="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "run-unattended: not in a git repository" >&2; exit 3; }
cd "$REPO" || exit 3
CFG=tooling/agents/unattended.config.json
refuse() { echo "run-unattended: refused: $*" >&2; exit 3; }
# LOCK (owner decision 2026-12-19, CR-SD-09 4.2b): matching command text is not a security boundary. Every real run is
# refused here, before any other step, until the unlock conditions in CR-SD-09 4.2b are met by a reviewed change.
# --dry-run still checks every precondition.
(( DRY )) || refuse "real runs are locked until the isolation ADR and its enforced checks (CR-SD-09 4.2b); use --dry-run to check the preconditions"
for b in jq git claude timeout sha256sum cmp; do command -v "$b" >/dev/null 2>&1 || refuse "missing $b"; done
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

# Owner gates (CR 4.2). Prints exactly "OK" when the recorded state is runnable, else the reason (Codex round 3 F-02:
# an empty file, several JSON values or a failed parse are never runnable; a pending approval stops the run whatever
# else the file holds; when both akBuild and workflow are present, both must be runnable).
gate_state() {
  local P=ai/PROGRESS.json out
  [[ -f "$P" && ! -L "$P" ]] || { echo "$P is missing (unattended runs start only from a recorded stage; AK-PREP has none)"; return; }
  out="$(jq -rs '
    if length != 1 then "\(length) JSON values (exactly one object required)"
    else .[0] |
      def stuck: [(.gates // {}), (.akBuild.gates // {})] | map(objects | to_entries[] | select(.value | IN("running", "blocked")) | .key);
      def wf: if (.workflow.state | type) != "string" or (.workflow.state | length) == 0 then "workflow.state is not set"
              elif (.workflow | has("pendingApproval")) | not then "workflow.pendingApproval is missing"
              else "" end;
      def ak: if (.akBuild.stage | type) != "string" or (.akBuild.stage | test("^AK[0-9]$") | not) then "akBuild.stage is not AK0..AK9"
              elif (.akBuild.stageStatus | IN("not_started", "in_progress", "needs_revision")) | not then "stage \(.akBuild.stage) is \(.akBuild.stageStatus // "unset")"
              else "" end;
      if type != "object" then "not a JSON object"
      elif has("workflow") and (.workflow | type) != "object" then "workflow is not an object"
      elif has("akBuild") and (.akBuild | type) != "object" then "akBuild is not an object"
      elif has("workflow") and (.workflow | has("pendingApproval")) and .workflow.pendingApproval != null then "pending approval: \(.workflow.pendingApproval | tostring)"
      elif (stuck | length) > 0 then "gate(s) running or blocked: \(stuck | join(", "))"
      elif (has("akBuild") or has("workflow")) | not then "neither akBuild nor workflow state"
      elif has("akBuild") and ak != "" then ak
      elif has("workflow") and wf != "" then wf
      else "OK" end
    end' "$P" 2>/dev/null)" || { echo "$P is not valid JSON"; return; }
  [[ -n "$out" ]] && echo "$out" || echo "$P could not be evaluated"
}
g="$(gate_state)"; [[ "$g" == OK ]] || refuse "not runnable: $g"

# Remote: exactly origin, one URL, nothing rewriting pushes or URLs (Codex re-review F-04).
[[ "$(git remote)" == origin ]] || refuse "the repository must have exactly one remote, origin"
[[ "$(git config --get-all remote.origin.url | wc -l)" == 1 ]] || refuse "origin must have exactly one URL"
git config --get-regexp '^(remote\.origin\.(push|pushurl|mirror|receivepack)|url\..*|core\.hookspath)$' >/dev/null 2>&1; rc=$?
(( rc == 1 )) || { (( rc == 0 )) && refuse "push or URL rewriting configuration is present (remote.origin.push/pushurl/mirror/receivepack, url.*, core.hooksPath)"
  refuse "cannot read the git configuration"; }
URL0="$(git config --get remote.origin.url)" || refuse "cannot read origin's URL"
[[ "$URL0" =~ ^(https://|ssh://|git@[A-Za-z0-9.-]+:|/) ]] || refuse "origin's URL must be absolute (https://, ssh://, git@host: or an absolute path)"
conf_digest() { # digest of the configuration lines (with origin file) that can change where git talks to. Fails when git
  # cannot answer or when origin's URL is not in the same snapshot; read through a file, so no trailing newline is lost
  # (Codex round 5 F-04, round 6 F-03).
  local f rc d
  f="$(mktemp "${TMPDIR:-/tmp}/ak-conf.XXXXXX")" || return 1
  git config --show-origin --get-regexp '^(remote|url|branch|include|includeif)\.|^core\.hookspath$' > "$f" 2>/dev/null; rc=$?
  if (( rc == 0 )) && grep -q $'\tremote\.origin\.url ' "$f"; then d="$(sha256sum < "$f" | cut -d' ' -f1)"; else d=""; fi
  rm -f -- "$f"; [[ -n "$d" ]] && printf '%s\n' "$d"
}
CONF0="$(conf_digest)" || refuse "cannot read the git configuration"
remote_state() { # digest of the remote's refs at the URL pinned at launch (Codex round 3 F-05): the local configuration
  # is compared first, and the query runs outside the repository, so a changed origin is never contacted.
  local r
  local cd; cd="$(conf_digest)" || return 2
  [[ "$cd" == "$CONF0" ]] || return 2
  r="$(cd / && timeout 60 git ls-remote --refs -- "$URL0" 2>/dev/null)" || return 1
  printf '%s\n' "$r" | sha256sum | cut -d' ' -f1
}
RS0="$(remote_state)" || refuse "cannot list origin's refs (needed to prove the run published nothing)"
# Codex round 3 F-09: the run stays on its branch.
on_branch() { [[ "$(git symbolic-ref --quiet --short HEAD 2>/dev/null)" == "$BR" ]]; }

# Tooling.
CV="$(timeout 20 claude --version </dev/null 2>/dev/null)" || refuse "claude --version failed"
CV="$(printf '%s\n' "$CV" | head -1 | awk '{print $1}')"
[[ "$CV" == "$PIN" ]] || refuse "claude version '$CV' differs from the pin '$PIN' (update the pin only after review)"
jq -e '(.permissions.deny // []) as $d | ($d | index("Edit(.github/workflows/**)")) != null and ($d | index("Write(.github/workflows/**)")) != null' \
  .claude/settings.json >/dev/null 2>&1 || refuse ".claude/settings.json does not deny Edit(.github/workflows/**) and Write(.github/workflows/**)"
allow_hits="$(for f in "$HOME/.claude/settings.json" .claude/settings.json .claude/settings.local.json; do
  [[ -f "$f" ]] && jq -r '.permissions.allow[]? | select(test("^Bash(\\(\\*?\\))?$|^Bash\\((\\*|tooling/agents/)"))' "$f" 2>/dev/null; done)"
# Push, gh, remote and network commands are blocked by the PreToolUse guard whatever the allow rules say (read-only
# allows such as Bash(gh pr view *) are harmless); a blanket Bash allow or an allow for the agent adapters would let a
# Codex task or an unchecked review run without the approver.
[[ -z "$allow_hits" ]] || refuse "allow rules that pre-approve every Bash command or the agent adapters: $(printf '%s ' $allow_hits)"
TMPV="$(mktemp -d "${TMPDIR:-/tmp}/ak-unattended.XXXXXX")" || refuse "cannot create a temp dir"
trap 'chmod -R u+w -- "$TMPV" 2>/dev/null; rm -rf -- "$TMPV"' EXIT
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

# Private, read-only copies outside the repository (Codex F-02, re-review F-08).
GUARD="$TMPV/unattended-guard.sh"; HOOK="$TMPV/unattended-permission.sh"; BLOBS="$TMPV/launch"
git show "$LC:tooling/agents/unattended-guard.sh" > "$GUARD" && git show "$LC:tooling/agents/unattended-permission.sh" > "$HOOK" \
  && chmod 500 "$GUARD" "$HOOK" || refuse "cannot stage the run hooks"
for p in tooling/agents/run-codex-review.sh tooling/review/review.mjs tooling/validators/scan-secrets.mjs \
  tooling/validators/scan-secrets.allow.json tooling/claude/global/skills/daily-report/scripts/lib/redact.mjs \
  tooling/review/p21.md tooling/review/standards.md tooling/review/findings.schema.json AGENTS.md; do
  mkdir -p "$BLOBS/$(dirname "$p")" && git show "$LC:$p" > "$BLOBS/$p" || refuse "cannot extract $p from the launch commit"
done
CX="$TMPV/codex.sha256"
( cd "$HOME" && sha256sum .codex/config.toml .codex/ak-review.config.toml .codex/AGENTS.md .codex/rules/ak-protected.rules ) > "$CX" 2>/dev/null \
  || refuse "cannot record the Codex configuration digest (is the Codex setup installed?)"
chmod -R a-w "$BLOBS" "$CX"; chmod 500 "$TMPV"
gc="$(printf '%q ' "$GUARD" "$HOOK" "$REPO" "$CX" "$BLOBS")"; hc="$(printf '%q ' "$HOOK" "$REPO" "$CX" "$BLOBS")"
OVL="$(jq -cn --arg g "${gc% }" --arg c "${hc% }" '{
  hooks: {PreToolUse: [{matcher: "*", hooks: [{type: "command", command: $g}]}],
          PermissionRequest: [{matcher: "Bash", hooks: [{type: "command", command: $c}]}]},
  sandbox: {filesystem: {allowWrite: ["~/.codex"]}, network: {allowedDomains: ["api.openai.com", "chatgpt.com", "auth.openai.com"]}}}')"
STATUS_RULE="The last line of your final message must be exactly one of: 'AK-RUN-STATUS: GATE' (an owner gate is reached; phase summary and pending gate request written), 'AK-RUN-STATUS: BLOCKER', 'AK-RUN-STATUS: CHECKPOINT' (context checkpoint; handoff written; more work remains) or 'AK-RUN-STATUS: DONE'."
PROMPT="Unattended AK-Core run on branch $BR. Resume per MP-ORCH (docs/spec/AK-Core-Master-Prompt.md Part B) from ai/PROGRESS.json and ai/HANDOFF.md. Nobody answers questions or permission prompts during this run: record each question in ai/OPEN-QUESTIONS.md with numbered options and a recommended option, and continue with work that does not depend on it. Owner gates stop the run: write the AK-CORE.md 2.4 phase summary and the pending gate request, then stop. Automated gates pass only with green evidence and every required review stored; for Codex reviews build a pack with tooling/review/review.mjs and use tooling/agents/run-codex-review.sh pack <pack folder> only. Stop after three consecutive failures of the same check. Always update ai/HANDOFF.md before stopping. This run is local only: commit to $BR, never push, never open pull requests, never use GitHub or network tools. Never approve a gate, merge, release, deploy or delete data. $STATUS_RULE"

mkdir -p ai/runs; TS="$(date -u +%Y%m%dT%H%M%SZ)"
if (( DRY )); then
  printf 'dry run: preconditions met\nbranch=%s launch_commit=%s budget_usd=%s max_turns=%s max_runs=%s claude=%s publication=local-only\noverlay=%s\n' \
    "$BR" "$LC" "$BUD" "$TURNS" "$RUNS" "$CV" "$OVL"
  exit 0
fi
refuse "real runs are locked (CR-SD-09 4.2b; second check, see the lock at the top)"
echo "run-unattended: starting on $BR (budget USD $BUD, $TURNS turns, up to $RUNS invocations, local only)"
spent=0; used=0; i=0; final=4; status=""
while :; do
  if (( i >= RUNS )); then status="RUNS_EXHAUSTED"; final=4; break; fi
  g="$(gate_state)"; [[ "$g" == OK ]] || { status="GATE_STATE"; final=4; echo "run-unattended: stopping: $g" >&2; break; }
  on_branch || { status="BRANCH_CHANGED"; final=4; break; }
  left_b="$(jq -n --argjson b "$BUD" --argjson s "$spent" '($b - $s) * 100 | floor / 100')"
  left_t=$((TURNS - used))
  if jq -e -n --argjson l "$left_b" '$l < 1' >/dev/null || (( left_t < 10 )); then status="LIMIT"; final=4; break; fi
  i=$((i+1))
  OUT="ai/runs/unattended-$TS-$i.json"; before="$(git rev-parse HEAD)"
  p="$PROMPT"; (( i > 1 )) && p="$PROMPT This is continuation $i after a CHECKPOINT: resume from the handoff."
  claude -p "$p" --permission-mode auto --permission-prompts none --output-format json \
    --max-turns "$left_t" --max-budget-usd "$left_b" --settings "$OVL" </dev/null > "$OUT" 2> "$OUT.stderr"
  rc=$?
  # One strict parse of the whole output (Codex round 3 F-07): exactly one JSON object; a non-negative cost and a
  # non-negative integral turn count (field names: ASSUMPTION, see CR); the result's last line, after trailing empty
  # lines only, must be exactly the status line. A missing or invalid cost counts as the whole remaining budget.
  parsed="$(jq -cs 'if length == 1 and (.[0] | type) == "object" then .[0] |
      {c: (.total_cost_usd | if type == "number" and . >= 0 and . < 1e9 then . else null end),
       t: (.num_turns | if type == "number" and . >= 0 and . == floor and . < 1e9 then . else null end),
       s: (.result | if type == "string" then (split("\n") | until(length == 0 or .[-1] != ""; .[:-1]) | .[-1] // "") else "" end
           | if IN("AK-RUN-STATUS: GATE", "AK-RUN-STATUS: BLOCKER", "AK-RUN-STATUS: CHECKPOINT", "AK-RUN-STATUS: DONE")
             then ltrimstr("AK-RUN-STATUS: ") else "" end)}
    else empty end' "$OUT" 2>/dev/null)" || parsed=""
  c="$(jq -r '.c // empty' <<<"$parsed" 2>/dev/null)"; t="$(jq -r '.t // empty' <<<"$parsed" 2>/dev/null)"
  spent="$(jq -n --argjson s "$spent" --argjson c "${c:-$left_b}" '$s + $c')"; used=$((used + ${t:-$left_t}))
  if ! git diff --name-only "$before" HEAD -- ai/HANDOFF.md ai/prep/HANDOFF.md 2>/dev/null | grep -q . \
     && ! git status --porcelain -- ai/HANDOFF.md ai/prep/HANDOFF.md 2>/dev/null | grep -q .; then
    printf '# Unattended run %s invocation %s\n\nEnded (exit %s) without updating a handoff file.\nBranch %s, commits %s..%s. Cost so far USD %s, turns %s.\nRecover per AK-CORE.md (resume protocol) before continuing.\n' \
      "$TS" "$i" "$rc" "$BR" "$before" "$(git rev-parse HEAD 2>/dev/null)" "$spent" "$used" > "ai/runs/unattended-$TS-summary.md"
  fi
  # Publication backstop: the remote configuration and the pinned remote's refs must be exactly as at launch.
  RS="$(remote_state)" || RS="unreachable-or-reconfigured"
  if [[ "$RS" != "$RS0" ]]; then status="REMOTE_CHANGED"; final=4; break; fi
  on_branch || { status="BRANCH_CHANGED"; final=4; break; }
  # Any failure stops the run: continuation happens only after a validated CHECKPOINT (Codex round 3 F-06).
  status=""
  if (( rc == 0 )) && [[ -n "$parsed" && -n "$c" && -n "$t" ]]; then
    last="$(jq -r '.s' <<<"$parsed")"
    [[ "$last" =~ ^(GATE|BLOCKER|CHECKPOINT|DONE)$ ]] && status="$last"
  fi
  [[ -n "$status" ]] || { status="FAILED"; final=4; break; }
  case "$status" in
    GATE|DONE) final=0; break;;
    BLOCKER) final=4; break;;
    CHECKPOINT) continue;;
  esac
done
echo "run-unattended: stopped after $i invocation(s): status=$status, cost USD $spent, turns $used; logs ai/runs/unattended-$TS-*.json"
[[ "$status" == REMOTE_CHANGED ]] && echo "run-unattended: WARNING: origin's refs or the remote configuration changed during the run; inspect before anything else" >&2
command -v notify-send >/dev/null 2>&1 && notify-send "AK-Core unattended run stopped" "$status on $BR" 2>/dev/null
exit "$final"
