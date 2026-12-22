#!/usr/bin/env bash
# unattended-permission.sh — PermissionRequest hook used ONLY by tooling/agents/run-unattended.sh (CR-SD-09 rev 3, B1).
# Usage (the launcher copies this file to a private directory outside the repository at launch and points its
# run-scoped --settings overlay at the copy, so the run cannot rewrite its own approver; Codex review F-02):
#   unattended-permission.sh <repo-root> <codex-digest-file> <launch-blob-dir>
#   (stdin: the hook JSON). Every approval requires the hook JSON "cwd" to be <repo-root> (independent review F5).
# In a `claude -p --permission-prompts none` run nobody answers a prompt, so a request is denied unless this hook
# approves it (docs: code.claude.com/docs/en/hooks "PermissionRequest", VERIFIED 2026-12-18). Deny rules are evaluated
# before any prompt, so nothing denied in settings ever reaches this hook. Unattended runs are local only (owner
# decision 2026-12-19, CR-SD-09 rev 3): this hook never approves a push, a pull request or any GitHub write. It approves
# exactly one thing:
#   - tooling/agents/run-codex-review.sh diff|path <args>
#     while the adapter, its prompt and its schema are byte-identical to the copies the launcher extracted from the
#     launch commit into <launch-blob-dir> (compared with cmp, independent of the git index; Codex re-review F-08) and
#     the Codex reviewer configuration still matches the launch digest.
# Anything else, any shell operator, substitution, redirection, newline or non-ASCII character: no output (the request
# stays denied).
set -uo pipefail
ROOT="${1:-}"; CX="${2:-}"; BLOBS="${3:-}"
[[ $# -eq 3 && "$ROOT" == /* && -d "$ROOT/.git" && "$CX" == /* && -f "$CX" && "$BLOBS" == /* && -d "$BLOBS" ]] || exit 0
in="$(head -c 65536)"
tool="$(printf '%s' "$in" | jq -r '.tool_name // empty' 2>/dev/null)" || exit 0
[[ "$tool" == Bash ]] || exit 0
cwd="$(printf '%s' "$in" | jq -r '.cwd // empty' 2>/dev/null)" || exit 0
[[ -n "$cwd" && "$(realpath -e -- "$cwd" 2>/dev/null)" == "$(realpath -e -- "$ROOT")" ]] || exit 0
cmd="$(printf '%s' "$in" | jq -r '.tool_input.command // empty' 2>/dev/null)" || exit 0
[[ -n "$cmd" && "$cmd" != *$'\n'* && "$cmd" != *$'\r'* && "$cmd" != *$'\t'* ]] || exit 0
LC_ALL=C; [[ "$cmd" =~ ^[\ -~]+$ ]] || exit 0
case "$cmd" in *';'*|*'&'*|*'|'*|*'`'*|*'$'*|*'>'*|*'<'*|*'('*|*')'*|*'\'*|*'*'*|*'?'*|*'['*|*'{'*|*'~'*) exit 0;; esac
same() { # same <path>... : the working-tree file is a regular file with the launch-commit bytes
  local p; for p in "$@"; do
    [[ -f "$ROOT/$p" && ! -L "$ROOT/$p" && -f "$BLOBS/$p" ]] || return 1
    cmp -s -- "$ROOT/$p" "$BLOBS/$p" || return 1
  done
}
read -r -a w <<< "$cmd"
[[ "${w[0]:-}" == tooling/agents/run-codex-review.sh && ( "${w[1]:-}" == diff || "${w[1]:-}" == path ) ]] || exit 0
same tooling/agents/run-codex-review.sh agent-kit/prompts/21-INDEPENDENT-REVIEW.md agent-kit/schemas/review-findings.schema.json || exit 0
( cd "$HOME" && sha256sum -c --quiet --strict "$CX" >/dev/null 2>&1 ) || exit 0
printf '{"hookSpecificOutput":{"hookEventName":"PermissionRequest","decision":{"behavior":"allow"}}}\n'
