#!/usr/bin/env bash
# unattended-permission.sh — PermissionRequest hook used ONLY by tooling/agents/run-unattended.sh (CR-SD-09 rev 2, B1).
# Usage (the launcher copies this file to a private directory outside the repository at launch and points its
# run-scoped --settings overlay at the copy, so the run cannot rewrite its own approver; Codex review F-02):
#   unattended-permission.sh <run-branch> <launch-commit> <push 0|1> <repo-root> <codex-digest-file> <origin-push-url>
#   (stdin: the hook JSON). Every approval also requires the hook JSON "cwd" to be <repo-root> (review F5).
# In a `claude -p --permission-prompts none` run nobody answers a prompt, so a request is denied unless this hook
# approves it (docs: code.claude.com/docs/en/hooks "PermissionRequest", VERIFIED 2026-12-18). Deny rules are evaluated
# before any prompt, so nothing denied in settings ever reaches this hook. It approves exactly:
#   - tooling/agents/run-codex-review.sh diff|path <args>   while the adapter, its prompt and schema are byte-identical
#                                                           to the launch commit (Codex F-02)
#   - tooling/agents/open-draft-pr.sh                       (fixed draft PR of the run branch; push grant only, F-03)
#   - git push origin <run-branch> / git push -u origin <run-branch>                       (push grant only)
# The push grant (push=1) is given by the launcher only when main is protected on GitHub (Codex F-05). A push or PR is
# approved only while origin's push URL equals the one captured at launch, no git configuration redirects or rewrites
# pushes (remote.origin.push/pushurl/mirror/receivepack, url.*.insteadOf, core.hooksPath), and the branch adds or
# changes nothing under .github/workflows relative to origin/main (independent review F2, F6).
# Anything else, any shell operator, substitution, redirection, quote or newline: no output (the request stays denied).
set -uo pipefail
BR="${1:-}"; LC="${2:-}"; PUSH="${3:-0}"; ROOT="${4:-}"; CX="${5:-}"; PURL="${6:-}"
[[ "$BR" =~ ^agent/claude/[A-Za-z0-9._-]{1,80}$ && "$LC" =~ ^[0-9a-f]{40}$ && "$PUSH" =~ ^[01]$ && "$ROOT" == /* && -d "$ROOT/.git" \
   && "$CX" == /* && -f "$CX" && -n "$PURL" ]] || exit 0
in="$(head -c 65536)"
tool="$(printf '%s' "$in" | jq -r '.tool_name // empty' 2>/dev/null)" || exit 0
[[ "$tool" == Bash ]] || exit 0
cwd="$(printf '%s' "$in" | jq -r '.cwd // empty' 2>/dev/null)" || exit 0
[[ -n "$cwd" && "$(realpath -e -- "$cwd" 2>/dev/null)" == "$(realpath -e -- "$ROOT")" ]] || exit 0
cmd="$(printf '%s' "$in" | jq -r '.tool_input.command // empty' 2>/dev/null)" || exit 0
[[ -n "$cmd" && "$cmd" != *$'\n'* && "$cmd" != *$'\r'* && "$cmd" != *$'\t'* ]] || exit 0
# Printable ASCII only (no look-alike or invisible characters).
LC_ALL=C; [[ "$cmd" =~ ^[\ -~]+$ ]] || exit 0
case "$cmd" in *';'*|*'&'*|*'|'*|*'`'*|*'$'*|*'>'*|*'<'*|*'('*|*')'*|*'\'*|*'*'*|*'?'*|*'['*|*'{'*|*'~'*) exit 0;; esac
unchanged() { # unchanged <path>... : tracked, and byte-identical in the working tree to the launch commit
  local p; for p in "$@"; do git -C "$ROOT" cat-file -e "$LC:$p" 2>/dev/null || return 1; done
  git -C "$ROOT" diff --quiet "$LC" -- "$@" 2>/dev/null
}
push_safe() { # the push goes to the captured origin, unredirected, and carries no workflow change
  [[ "$PUSH" == 1 ]] || return 1
  [[ "$(git -C "$ROOT" remote get-url --push origin 2>/dev/null)" == "$PURL" ]] || return 1
  [[ -z "$(git -C "$ROOT" config --get-regexp '^(remote\.origin\.(push|pushurl|mirror|receivepack)|url\..*\.(pushinsteadof|insteadof)|core\.hookspath)$' 2>/dev/null)" ]] || return 1
  local mb; mb="$(git -C "$ROOT" merge-base refs/remotes/origin/main HEAD 2>/dev/null)" || return 1
  [[ -z "$(git -C "$ROOT" diff --name-only "$mb" HEAD -- .github/workflows 2>/dev/null)" ]]
}
ok=0
read -r -a w <<< "$cmd"
case "${w[0]:-}" in
  tooling/agents/run-codex-review.sh)
    # Quotes are allowed here only for the scope text; the adapter takes them as data.
    [[ "${w[1]:-}" == diff || "${w[1]:-}" == path ]] \
      && unchanged tooling/agents/run-codex-review.sh prompts/21-INDEPENDENT-REVIEW.md schemas/review-findings.schema.json \
      && ( cd "$HOME" && sha256sum -c --quiet --strict "$CX" >/dev/null 2>&1 ) \
      && ok=1;;
  tooling/agents/open-draft-pr.sh)
    [[ "${#w[@]}" -eq 1 && "$cmd" == tooling/agents/open-draft-pr.sh ]] && unchanged tooling/agents/open-draft-pr.sh && push_safe && ok=1;;
  git)
    [[ "$cmd" != *[\"\']* ]] && push_safe || exit 0
    if [[ "${#w[@]}" -eq 4 && "${w[1]}" == push && "${w[2]}" == origin && "${w[3]}" == "$BR" ]]; then ok=1
    elif [[ "${#w[@]}" -eq 5 && "${w[1]}" == push && "${w[2]}" == -u && "${w[3]}" == origin && "${w[4]}" == "$BR" ]]; then ok=1; fi;;
esac
(( ok )) || exit 0
printf '{"hookSpecificOutput":{"hookEventName":"PermissionRequest","decision":{"behavior":"allow"}}}\n'
