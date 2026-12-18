#!/usr/bin/env bash
# unattended-permission.sh — PermissionRequest hook used ONLY by tooling/agents/run-unattended.sh (CR-SD-09 rev 2, B1).
# Usage (set by the launcher's run-scoped --settings overlay, never by a committed settings file):
#   unattended-permission.sh <run-branch>        (stdin: the PermissionRequest hook JSON)
# In a `claude -p` run nobody answers a prompt, so a request is denied unless this hook approves it (docs:
# code.claude.com/docs/en/hooks.md "PermissionRequest", VERIFIED 2026-12-18). Deny rules are evaluated before any prompt,
# so nothing denied in settings ever reaches this hook. It approves exactly:
#   - tooling/agents/run-codex-review.sh <args>      (independent review, read-only Codex sandbox)
#   - tooling/agents/run-codex-task.sh <args>        (isolated worktree, never commits or merges)
#   - git push [-u] origin <run-branch>              (the run's own agent/claude/<task> branch only)
#   - gh pr create --draft <args>
# Anything else, any shell operator, substitution, redirection or newline: no output (the request stays denied).
set -uo pipefail
BR="${1:-}"
[[ "$BR" =~ ^agent/claude/[A-Za-z0-9._-]{1,80}$ ]] || exit 0
in="$(head -c 65536)"
tool="$(printf '%s' "$in" | jq -r '.tool_name // empty' 2>/dev/null)" || exit 0
[[ "$tool" == Bash ]] || exit 0
cmd="$(printf '%s' "$in" | jq -r '.tool_input.command // empty' 2>/dev/null)" || exit 0
[[ -n "$cmd" && "$cmd" != *$'\n'* && "$cmd" != *$'\r'* ]] || exit 0
case "$cmd" in *';'*|*'&'*|*'|'*|*'`'*|*'$'*|*'>'*|*'<'*|*'('*|*')'*|*'\'*) exit 0;; esac
ok=0
read -r -a w <<< "$cmd"
case "${w[0]:-}" in
  tooling/agents/run-codex-review.sh|./tooling/agents/run-codex-review.sh) ok=1;;
  tooling/agents/run-codex-task.sh|./tooling/agents/run-codex-task.sh) ok=1;;
  git)
    if [[ "${#w[@]}" -eq 4 && "${w[1]}" == push && "${w[2]}" == origin && "${w[3]}" == "$BR" ]]; then ok=1
    elif [[ "${#w[@]}" -eq 5 && "${w[1]}" == push && "${w[2]}" == -u && "${w[3]}" == origin && "${w[4]}" == "$BR" ]]; then ok=1; fi;;
  gh) [[ "${w[1]:-}" == pr && "${w[2]:-}" == create && " ${w[*]:3} " == *" --draft "* ]] && ok=1;;
esac
(( ok )) || exit 0
printf '{"hookSpecificOutput":{"hookEventName":"PermissionRequest","decision":{"behavior":"allow"}}}\n'
