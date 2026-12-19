#!/usr/bin/env bash
# unattended-guard.sh — PreToolUse hook used ONLY by tooling/agents/run-unattended.sh (CR-SD-09 rev 3).
# Unattended runs are local only (owner decision 2026-12-19). A PreToolUse hook runs before every tool call, including
# calls that auto mode or an allow rule would permit without a prompt (Codex re-review F-02), so this is the run's
# mandatory pre-execution control for publication. Exit 2 blocks the call and shows stderr to the model
# (docs: code.claude.com/docs/en/hooks "PreToolUse", exit code 2).
# Blocks:
#   - Bash commands that publish or reach a remote: git push, git send-email, git remote, git config, git -c,
#     gh, tooling/agents/open-draft-pr.sh, curl, wget, ssh, scp, sftp, rsync, nc/ncat/socat, and indirection that
#     hides a command
#     (eval, base64 decoding, sh/bash/zsh/dash -c);
#   - MCP tools of GitHub or GitLab servers.
# Matching runs on a normalised copy of the command (quotes and backslashes removed, whitespace collapsed), so
# "gi't' push" and "g\it push" are caught. This is defence in depth, not a sandbox: a script the run writes and then
# executes is not inspected. The backstop is the launcher, which compares the remote's refs before and after every
# invocation and stops the run (exit 4, REMOTE_CHANGED) if anything changed.
set -uo pipefail
in="$(head -c 262144)"
tool="$(printf '%s' "$in" | jq -r '.tool_name // empty' 2>/dev/null)" || { echo "unattended-guard: unreadable request" >&2; exit 2; }
if [[ "${tool,,}" =~ ^mcp__.*(github|gitlab) ]]; then
  echo "unattended-guard: GitHub/GitLab tools are not available in an unattended run (local only)" >&2; exit 2
fi
[[ "$tool" == Bash ]] || exit 0
cmd="$(printf '%s' "$in" | jq -r '.tool_input.command // empty' 2>/dev/null)" || { echo "unattended-guard: unreadable command" >&2; exit 2; }
n="$(printf '%s' "$cmd" | tr -d "\"'\\\\" | tr -s '[:space:]' ' ')"
b='(^|[^A-Za-z0-9_./-])'; e='($|[^A-Za-z0-9_-])'
# git global options before the subcommand: -C <dir>, --git-dir/--work-tree/--namespace <v>, --flag[=v], -x
go='( (-C|--git-dir|--work-tree|--namespace) [^ ]+| --[a-z-]+(=[^ ]+)?| -[A-Za-z])*'
pat="${b}git${go} (push|send-email|remote|config)${e}|${b}git( -C [^ ]+)* -c |${b}(gh|curl|wget|ssh|scp|sftp|rsync|nc|ncat|socat|eval)${e}|open-draft-pr|base64 (-d|--decode)|${b}(ba|z|da)?sh -c${e}"
if [[ "$n" =~ $pat ]]; then
  echo "unattended-guard: blocked '${BASH_REMATCH[0]# }': unattended runs are local only (no push, PR, remote or network tools, no hidden commands). Record the need in ai/OPEN-QUESTIONS.md and continue." >&2
  exit 2
fi
exit 0
