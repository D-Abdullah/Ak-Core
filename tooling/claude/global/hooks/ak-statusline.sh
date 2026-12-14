#!/usr/bin/env bash
# Claude Code statusline: model | effort | dir | branch | context %. Reads statusline JSON on stdin.
# Fields: https://code.claude.com/docs/en/statusline (verified 2026-12-06).
in="$(cat)"
j() { printf '%s' "$in" | jq -r "$1 // empty" 2>/dev/null; }
model="$(j '.model.display_name')"; effort="$(j '.effort.level')"
dir="$(j '.workspace.current_dir')"; [[ -z "$dir" ]] && dir="$PWD"
pct="$(j '.context_window.used_percentage')"
if [[ -z "$pct" ]]; then
  used="$(j '.context_window.total_input_tokens')"; size="$(j '.context_window.context_window_size')"
  [[ -n "$used" && -n "$size" && "$size" != 0 ]] && pct=$(( used * 100 / size ))
fi
branch="$(git -C "$dir" branch --show-current 2>/dev/null)"
out="${model:-?}"; [[ -n "$effort" ]] && out+=" ($effort)"
out+=" | ${dir##*/}"; [[ -n "$branch" ]] && out+=" | $branch"
[[ -n "$pct" ]] && out+=" | ctx ${pct%.*}%"
printf '%s' "$out"
