#!/usr/bin/env bash
# unattended-guard.sh — PreToolUse hook used ONLY by tooling/agents/run-unattended.sh (CR-SD-09 rev 3).
# Usage (the launcher stages private read-only copies and registers this one for every tool call):
#   unattended-guard.sh <approver> <repo-root> <codex-digest-file> <launch-blob-dir>     (stdin: the hook JSON)
# Unattended runs are local only (owner decision 2026-12-19). A PreToolUse hook runs before every tool call, including
# calls that auto mode or an allow rule would permit without a prompt (Codex re-review F-02), so this is the run's
# mandatory pre-execution control. Exit 2 blocks the call and shows stderr to the model; exit 0 lets it continue to
# the normal permission flow (docs: code.claude.com/docs/en/hooks "PreToolUse", exit code 2).
# Blocks:
#   - Bash commands that publish or reach a remote: git push, git send-email, git remote, git config, git -c,
#     gh, curl, wget, ssh, scp, sftp, rsync, nc/ncat/socat, telnet, ftp, also when called by path
#     (/usr/bin/git push, ./gh: command words are reduced to their basename; Codex round 3 F-01);
#   - indirection that hides a command: eval, exec of a variable, base64 decoding, sh/bash/zsh/dash -c,
#     inline interpreter code (python -c, perl -e, node -e, ruby -e, php -r), ANSI-C quoting ($'...'), a variable or
#     command substitution used as a command word, source/. of a file;
#   - the agent adapters other than the review adapter (Codex task mode, draft-PR wrapper, launcher, selftest);
#   - the review adapter unless the approver accepts the exact call (exact form, launch bytes, Codex configuration):
#     the same check as the PermissionRequest hook, now also enforced here so auto mode cannot skip it (round 3 F-04);
#   - MCP tools of GitHub or GitLab servers.
# Matching runs on a normalised copy of the command (quotes and backslashes removed, whitespace collapsed, every
# path-like word reduced to its last component), so "gi't' push", "g\it push" and "/usr/bin/git push" are caught.
# This is defence in depth, not a sandbox: a script the run writes and then executes is not inspected. The backstop is
# the launcher, which compares the remote's refs after every invocation and stops the run (exit 4, REMOTE_CHANGED).
set -uo pipefail
APPROVER="${1:-}"; ROOT="${2:-}"; CX="${3:-}"; BLOBS="${4:-}"
block() { echo "unattended-guard: blocked ($1): unattended runs are local only (no push, PR, remote or network tools, no hidden or indirect commands, no adapters other than the checked review). Record the need in ai/OPEN-QUESTIONS.md and continue." >&2; exit 2; }
[[ $# -eq 4 && -x "$APPROVER" && "$ROOT" == /* && -f "$CX" && -d "$BLOBS" ]] || block "guard misconfigured"
in="$(head -c 262144)"
tool="$(printf '%s' "$in" | jq -r '.tool_name // empty' 2>/dev/null)" || block "unreadable request"
[[ "${tool,,}" =~ ^mcp__.*(github|gitlab) ]] && block "GitHub/GitLab tool"
[[ "$tool" == Bash ]] || exit 0
cmd="$(printf '%s' "$in" | jq -r '.tool_input.command // empty' 2>/dev/null)" || block "unreadable command"
# ANSI-C quoting and variables/substitutions as command words cannot be normalised reliably: refuse them outright.
[[ "$cmd" == *"\$'"* ]] && block "ANSI-C quoting"
n="$(printf '%s' "$cmd" | tr -d "\"'\\\\" | tr -s '[:space:]' ' ')"
# Reduce every path-like word to its last component (/usr/bin/git -> git, ./tooling/agents/x.sh -> x.sh).
n="$(printf '%s' "$n" | sed -E 's#[^ ;&|()<>=]*/([^ /;&|()<>]+)#\1#g')"
sep='(^|[;&|()` ]|\$\()'           # start of a command word (then an optional space)
e='($|[^A-Za-z0-9_.-])'
go='( (-C|--git-dir|--work-tree|--namespace) [^ ]+| --[a-z-]+(=[^ ]+)?| -[A-Za-z])*'
o='( -[A-Za-z]+)*'                   # interpreter options before the inline-code flag
cw='(^|[;&|()`]|\$\()'
d='\$'                               # a literal dollar sign in a regex            # command position only (no plain space), for rules that would be too broad
# label|regex pairs, checked in order; the first match blocks the call.
rules=(
  "git push/send-email/remote/config|${sep} ?git${go} (push|send-email|remote|config)${e}"
  "git -c|${sep} ?git( -C [^ ]+)* -c "
  "network or GitHub tool|${sep} ?(gh|curl|wget|ssh|scp|sftp|rsync|nc|ncat|socat|telnet|ftp)${e}"
  "eval or source|${sep} ?(eval|source)${e}"
  "source a file|${cw} ?\. [^ ]"
  "exec of a variable|${cw} ?exec ${d}"
  "variable or substitution as a command word|${cw} ?${d}[A-Za-z_{(]"
  "base64 decoding|base64 (-d|--decode)"
  "sh -c|${sep} ?(ba|z|da|k)?sh${o} -c${e}"
  "inline interpreter code|${sep} ?(python[0-9.]*${o} -c|perl${o} -[eE]|node${o} (-e|--eval|-p)|ruby${o} -e|php${o} -r)${e}"
  "agent adapter|(run-codex-task|open-draft-pr|run-unattended|run-selftest|unattended-permission|unattended-guard)"
)
for r in "${rules[@]}"; do
  re="${r#*|}"
  if [[ "$n" =~ $re ]]; then block "${r%%|*}"; fi
done
if [[ "$n" == *run-codex-review* ]]; then
  # Only the exact call the approver accepts may run, whatever auto mode or allow rules would do (round 3 F-04).
  out="$(printf '%s' "$in" | HOME="$HOME" "$APPROVER" "$ROOT" "$CX" "$BLOBS" 2>/dev/null)"
  [[ "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.decision.behavior // empty' 2>/dev/null)" == allow ]] \
    || block "review adapter: not the exact form (pack <pack folder>), or a file that it runs, the AGENTS.md of the pack base or the Codex configuration differs from the one at launch"
fi
exit 0
