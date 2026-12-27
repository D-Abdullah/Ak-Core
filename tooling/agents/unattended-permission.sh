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
#   - tooling/agents/run-codex-review.sh pack <pack-dir>
#     where <pack-dir> is a folder under the name that review.mjs gives it,
#     .scratch/_tmp/review/<12 hex>-<12 hex>-<normal|high> (relative, or below <repo-root>), with no link on its way,
#     while the adapter and every file that it runs or compares the pack with are byte-identical to the copies the
#     launcher extracted from the launch commit into <launch-blob-dir> (compared with cmp, independent of the git index;
#     Codex re-review F-08), with no link on their way, and the Codex reviewer configuration still matches the launch
#     digest, and AGENTS.md at the "base" of the pack's pack.json, which the adapter sends as trusted context, is the
#     one of the launch. The rest of the pack is not checked here; the adapter checks its orders and schema. The run can
#     still change pack.json between this answer and the adapter's read: that gap is not closed.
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
# A link anywhere on the way counts, not only at the file: the adapter would start what lies beside the real folder.
same() { # same <path>... : a regular file at its own real path below the root, with the launch-commit bytes
  local p real; real="$(realpath -e -- "$ROOT")" || return 1
  for p in "$@"; do
    [[ "$(realpath -e -- "$ROOT/$p" 2>/dev/null)" == "$real/$p" && -f "$ROOT/$p" && -f "$BLOBS/$p" ]] || return 1
    cmp -s -- "$ROOT/$p" "$BLOBS/$p" || return 1
  done
}
read -r -a w <<< "$cmd"
[[ ${#w[@]} -eq 3 && "${w[0]}" == tooling/agents/run-codex-review.sh && "${w[1]}" == pack ]] || exit 0
# The run chooses this word, so only the one form of name passes: no other folder of the repository or the machine.
dir="${w[2]#"$ROOT"/}"
[[ "$dir" =~ ^\.scratch/_tmp/review/[0-9a-f]{12}-[0-9a-f]{12}-(normal|high)$ ]] || exit 0
[[ "$(realpath -e -- "$ROOT/$dir" 2>/dev/null)" == "$(realpath -e -- "$ROOT")/$dir" ]] || exit 0
same tooling/agents/run-codex-review.sh tooling/review/review.mjs tooling/validators/scan-secrets.mjs \
  tooling/validators/scan-secrets.allow.json tooling/claude/global/skills/daily-report/scripts/lib/redact.mjs \
  tooling/review/p21.md tooling/review/standards.md tooling/review/findings.schema.json || exit 0
# The run can write both the pack and commits, so the base is read as data: only a full commit hash, read without
# replace refs. jq gives one line for each document of the file, and two lines are no hash.
[[ -f "$ROOT/$dir/pack.json" && ! -L "$ROOT/$dir/pack.json" && -f "$BLOBS/AGENTS.md" ]] || exit 0
base="$(jq -r '.base // empty' "$ROOT/$dir/pack.json" 2>/dev/null)" || exit 0
[[ "$base" =~ ^([0-9a-f]{40}|[0-9a-f]{64})$ ]] || exit 0
[[ "$(git -C "$ROOT" --no-replace-objects cat-file -t "$base" 2>/dev/null)" == commit ]] || exit 0
git -C "$ROOT" --no-replace-objects cat-file blob "$base:AGENTS.md" 2>/dev/null | cmp -s - "$BLOBS/AGENTS.md" || exit 0
( cd "$HOME" && sha256sum -c --quiet --strict "$CX" >/dev/null 2>&1 ) || exit 0
printf '{"hookSpecificOutput":{"hookEventName":"PermissionRequest","decision":{"behavior":"allow"}}}\n'
