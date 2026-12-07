#!/usr/bin/env bash
# PreToolUse(Edit|Write|MultiEdit|NotebookEdit): block writes to protected paths.
# Patterns live in protected-paths.conf (one extended regex per line). The path is normalized first
# (`..`, `.`, `//` resolved; review R-03) and matched both relative to the project root and as an absolute path,
# so worktree copies (`.claude/worktrees/...`, `../wt-<task>/...`) are covered by unanchored `(^|/)` patterns.
source "$(dirname "$0")/lib.sh"
ak_require_jq
p="$(ak_field '.tool_input.file_path')"; [[ -z "$p" ]] && p="$(ak_field '.tool_input.notebook_path')"
[[ -z "$p" ]] && exit 0
root="$(ak_root)"
case "$p" in /*) abs="$p";; *) abs="$root/$p";; esac
abs="$(realpath -m -- "$abs" 2>/dev/null || printf '%s' "$abs")"
case "$abs" in "$root"/*) rel="${abs#"$root"/}";; *) rel="$abs";; esac
# Example env files are documentation, never secrets.
[[ "$abs" =~ (^|/)\.env(\.[A-Za-z0-9_-]+)*\.example$ ]] && exit 0
conf="$(dirname "$0")/protected-paths.conf"
while IFS= read -r re; do
  [[ -z "$re" || "$re" == \#* ]] && continue
  if [[ "$rel" =~ $re || "$abs" =~ $re ]]; then ak_block "write to protected path '$rel' (rule: $re)"; fi
done < "$conf"
exit 0
