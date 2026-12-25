#!/usr/bin/env bash
# PreToolUse(Edit|Write|MultiEdit|NotebookEdit): block writes to protected paths.
# Patterns live in protected-paths.conf (one extended regex per line). The path is normalized first
# (`..`, `.`, `//` resolved; review R-03) and matched relative to the project root, as an absolute path, and relative
# to every checkout or worktree that holds it (a parent folder with a `.git`, or `.claude/worktrees/<name>`). So
# `^AGENTS\.md$` protects the root of every worktree too, and never a folder below it such as
# `design/ak-default/governance/` (CR-046, F18).
source "$(dirname "$0")/lib.sh"
ak_require_jq
p="$(ak_field '.tool_input.file_path')"; [[ -z "$p" ]] && p="$(ak_field '.tool_input.notebook_path')"
[[ -z "$p" ]] && exit 0
root="$(ak_root)"
case "$p" in /*) abs="$p";; *) abs="$root/$p";; esac
abs="$(realpath -m -- "$abs" 2>/dev/null || printf '%s' "$abs")"
case "$abs" in "$root"/*) rel="${abs#"$root"/}";; *) rel="$abs";; esac
names=("$rel" "$abs")
d="$(dirname "$abs")"
while [[ "$d" != / && "$d" != . ]]; do
  if [[ -e "$d/.git" || "$d" == */.claude/worktrees/* && "${d##*/.claude/worktrees/}" != */* ]]; then names+=("${abs#"$d"/}"); fi
  d="$(dirname "$d")"
done
# Example env files are documentation, never secrets.
[[ "$abs" =~ (^|/)\.env(\.[A-Za-z0-9_-]+)*\.example$ ]] && exit 0
conf="$(dirname "$0")/protected-paths.conf"
while IFS= read -r re; do
  [[ -z "$re" || "$re" == \#* ]] && continue
  for name in "${names[@]}"; do
    [[ "$name" =~ $re ]] && ak_block "write to protected path '$rel' (rule: $re)"
  done
done < "$conf"
exit 0
