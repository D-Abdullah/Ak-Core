#!/usr/bin/env bash
# run-codex-task.sh <task-id> <prompt-file> [base-ref]   — scoped Codex implementation task (AK-CORE.md 23.3, task mode).
# Creates a dedicated worktree on branch agent/codex/<task-id> (from base-ref, default origin/main), runs Codex with the
# ak-task profile (workspace-write, approval "never", network off unless AK_CODEX_NETWORK=1), and writes a log.
# The prompt file must contain the task ID, goal, files in scope, acceptance criteria and verification commands.
# Codex cannot write .git inside the workspace-write sandbox (PARTIALLY_VERIFIED: documented, and checked by the
# self-test (c) which asserts the task branch tip still equals the base); Claude Code reviews the diff, runs the checks,
# commits on the task branch and opens a PR. This adapter never merges, pushes or removes the worktree.
# Environment: AK_CODEX_TIMEOUT (default 3600), AK_CODEX_PROFILE (default ak-task), AK_WORKTREE_ROOT (default ..),
#              AK_RUNS_DIR (default ai/runs), CODEX_BIN (default codex).
# Output: "<worktree path> <log path>" on stdout. Exit: 0 done; 2 usage; 3 Codex failed; 124 timeout;
#         other non-zero codes come from git (e.g. worktree creation) and are reported as-is.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
TASK="${1:-}"; PROMPT="${2:-}"; BASE="${3:-origin/main}"
[[ -n "$TASK" && -n "$PROMPT" ]] || { sed -n '2,11p' "$0" >&2; exit 2; }
[[ "$TASK" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] && git check-ref-format "refs/heads/agent/codex/$TASK" || { echo "invalid task id: $TASK" >&2; exit 2; }
[[ -f "$PROMPT" ]] || { echo "missing prompt file: $PROMPT" >&2; exit 2; }
grep -qiE 'acceptance' "$PROMPT" || { echo "prompt file has no acceptance criteria" >&2; exit 2; }
git rev-parse --verify --quiet "$BASE^{commit}" >/dev/null || { echo "unknown base ref: $BASE" >&2; exit 2; }
CODEX_BIN="${CODEX_BIN:-codex}"; PROFILE="${AK_CODEX_PROFILE:-ak-task}"; TIMEOUT="${AK_CODEX_TIMEOUT:-3600}"
ROOT="$(pwd)"; WT="$(realpath -m "${AK_WORKTREE_ROOT:-..}/wt-$TASK")"; BR="agent/codex/$TASK"
RUNS="$(realpath -m -- "${AK_RUNS_DIR:-ai/runs}")"; mkdir -p "$RUNS"
LOG="$RUNS/codex-task-$TASK-$(date -u +%Y%m%dT%H%M%SZ).log"
git show-ref --verify --quiet "refs/heads/$BR" && { echo "branch exists: $BR" >&2; exit 2; }
[[ -e "$WT" ]] && { echo "worktree path exists: $WT" >&2; exit 2; }
git worktree add -q -b "$BR" "$WT" "$BASE"
NET=false; [[ "${AK_CODEX_NETWORK:-0}" == 1 ]] && NET=true
{ echo "# run-codex-task $TASK base=$BASE branch=$BR worktree=$WT network=$NET"
  echo "# base-commit=$(git -C "$WT" rev-parse HEAD) codex=$("$CODEX_BIN" --version 2>/dev/null || echo unknown)"; } > "$LOG"
set +e
timeout -k 30 "$TIMEOUT" "$CODEX_BIN" exec -p "$PROFILE" -C "$WT" --sandbox workspace-write \
  -c approval_policy='"never"' -c "sandbox_workspace_write.network_access=$NET" \
  -o "$LOG.last-message.md" - < "$PROMPT" 2>&1 | sed -e "s#${HOME}#~#g" >> "$LOG"
rc=${PIPESTATUS[0]}
set -e
{ echo "# exit=$rc"; echo "# changes:"; git -C "$WT" status --porcelain; } >> "$LOG"
[[ $rc -eq 124 || $rc -eq 137 ]] && { echo "codex task timed out (log: $LOG)" >&2; exit 124; }
[[ $rc -ne 0 ]] && { echo "codex exec failed with exit $rc (log: $LOG)" >&2; exit 3; }
echo "$WT $LOG"
