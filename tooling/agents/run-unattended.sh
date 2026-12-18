#!/usr/bin/env bash
# run-unattended.sh — start ONE unattended Claude Code run that works until the next owner gate (CR-SD-09 rev 2).
# Usage (owner, from a plain terminal in the repository): tooling/agents/run-unattended.sh [--dry-run]
# The owner starting this script is the explicit consent for auto mode (CR-SD-09 4.1); no settings file ever makes auto
# the default. Preconditions (refuses and changes nothing otherwise):
#   - current branch is agent/claude/<task>, working tree clean, HEAD is not main/master;
#   - Claude Code version equals the pin in tooling/agents/unattended.config.json;
#   - a fresh validator run (tooling/validators/check-agent-setup.sh --with-codex) reports fails=0 and AC-05 hardened;
#   - .github/workflows edits are denied in .claude/settings.json (CR-SD-09 4.3, review B2).
# The run: claude -p --permission-mode auto --max-turns N --max-budget-usd B, plus a run-scoped --settings overlay with
# the PermissionRequest hook tooling/agents/unattended-permission.sh (approves the Codex adapters, a push of this run's
# own branch and a draft PR; everything else that would prompt is denied because nobody answers) and a sandbox
# exclusion for the two Codex adapters only.
# Stop: the next owner gate, a blocker, the budget or the turn limit. Log: ai/runs/unattended-<UTC>.log (git-ignored).
# Exit: claude's exit status; 2 usage; 3 precondition refused.
set -uo pipefail
DRY=0; [[ "${1:-}" == --dry-run ]] && DRY=1
[[ $# -le 1 && ( $# -eq 0 || $DRY -eq 1 ) ]] || { sed -n '2,15p' "$0" >&2; exit 2; }
REPO="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "run-unattended: not in a git repository" >&2; exit 3; }
cd "$REPO" || exit 3
CFG=tooling/agents/unattended.config.json
refuse() { echo "run-unattended: refused: $*" >&2; exit 3; }
for b in jq git claude timeout; do command -v "$b" >/dev/null 2>&1 || refuse "missing $b"; done
BUD="$(jq -er '.max_budget_usd | select(type=="number" and . > 0)' "$CFG" 2>/dev/null)" || refuse "max_budget_usd not set in $CFG"
TURNS="$(jq -er '.max_turns | select(type=="number" and . > 0 and floor == .)' "$CFG" 2>/dev/null)" || refuse "max_turns not set in $CFG"
PIN="$(jq -er '.claude_version_pin | select(type=="string" and length > 0)' "$CFG" 2>/dev/null)" || refuse "claude_version_pin not set"
BR="$(git symbolic-ref --quiet --short HEAD)" || refuse "detached HEAD"
[[ "$BR" =~ ^agent/claude/[A-Za-z0-9._-]{1,80}$ ]] || refuse "branch '$BR' is not agent/claude/<task>"
[[ -z "$(git status --porcelain)" ]] || refuse "working tree is not clean"
CV="$(timeout 20 claude --version </dev/null 2>/dev/null | head -1 | awk '{print $1}')"
[[ "$CV" == "$PIN" ]] || refuse "claude version '$CV' differs from the pin '$PIN' (update the pin only after review)"
jq -e '[.permissions.deny[]? | select(test("^(Edit|Write)\\(\\.github/workflows/"))] | length >= 2' .claude/settings.json >/dev/null 2>&1 \
  || refuse ".claude/settings.json does not deny Edit and Write of .github/workflows/** (owner patch CR-SD-09 4.3)"
TMPV="$(mktemp -d "${TMPDIR:-/tmp}/ak-unattended.XXXXXX")" || refuse "cannot create a temp dir"
trap 'rm -rf -- "$TMPV"' EXIT
tooling/validators/check-agent-setup.sh --with-codex "$TMPV" > "$TMPV/v.out" 2>&1
grep -q '^# result: fails=0' "$TMPV/v.out" || refuse "validator reports failures (see a fresh run of tooling/validators/check-agent-setup.sh)"
grep -q '^AC-05  MANUAL   hardened' "$TMPV/v.out" || refuse "AC-05 is not hardened (sandbox.failIfUnavailable)"
HOOK="$REPO/tooling/agents/unattended-permission.sh"
[[ -x "$HOOK" ]] || refuse "permission hook missing or not executable"
# The Codex adapters write Codex state outside the workspace and call the Codex API, which the Claude sandbox blocks;
# for this run only they run outside the Claude sandbox (Codex applies its own read-only / workspace-write sandbox).
# Whether excludedCommands still applies with allowUnsandboxedCommands=false is an ASSUMPTION checked live by AC-10.
OVL="$(jq -cn --arg c "$HOOK $BR" '{hooks:{PermissionRequest:[{matcher:"Bash",hooks:[{type:"command",command:$c}]}]},
  sandbox:{excludedCommands:["tooling/agents/run-codex-review.sh *","tooling/agents/run-codex-task.sh *"]}}')"
PROMPT="Unattended AK-Core run on branch $BR. Resume per MP-ORCH (AK-Core-Master-Prompt.md Part B) from ai/PROGRESS.json and ai/HANDOFF.md (while AK-PREP runs: ai/prep/HANDOFF.md). Nobody answers questions during this run: record each question in ai/OPEN-QUESTIONS.md with numbered options and a recommended option, and continue with work that does not depend on it. Owner gates stop the run: write the AK-CORE.md 2.4 phase summary and the pending gate request, then stop. Automated gates pass only with green evidence and every required review stored. Stop also at a blocker or at the context checkpoint. Always update the handoff before stopping. Never approve a gate, merge, release, deploy, delete data or push anything except the branch $BR."
mkdir -p ai/runs; LOG="ai/runs/unattended-$(date -u +%Y%m%dT%H%M%SZ).log"
if (( DRY )); then
  printf 'dry run: preconditions met\nbranch=%s budget_usd=%s max_turns=%s claude=%s\noverlay=%s\n' "$BR" "$BUD" "$TURNS" "$CV" "$OVL"
  exit 0
fi
echo "run-unattended: starting on $BR (budget USD $BUD, max $TURNS turns); log: $LOG"
claude -p "$PROMPT" --permission-mode auto --max-turns "$TURNS" --max-budget-usd "$BUD" --settings "$OVL" </dev/null > "$LOG" 2>&1
rc=$?
echo "run-unattended: finished with exit $rc; log: $LOG"
command -v notify-send >/dev/null 2>&1 && notify-send "AK-Core unattended run finished" "exit $rc on $BR" 2>/dev/null
exit "$rc"
