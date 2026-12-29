#!/usr/bin/env bash
# PreToolUse(Edit|Write|MultiEdit|NotebookEdit): block writes to protected paths.
# Patterns live in protected-paths.conf (one extended regex per line). ak_protected in lib.sh matches them against the
# normalized path (review R-03): relative to the project root, absolute, and relative to every checkout or worktree
# that holds it (a parent folder with a `.git`, or `.claude/worktrees/<name>`). So `^AGENTS\.md$` protects the root of
# every worktree too, and never a folder below it such as `design/ak-default/governance/` (CR-046, F18).
# guard-bash.sh asks the same function about shell commands that write.
source "$(dirname "$0")/lib.sh"
ak_require_jq
p="$(ak_field '.tool_input.file_path')"; [[ -z "$p" ]] && p="$(ak_field '.tool_input.notebook_path')"
[[ -z "$p" ]] && exit 0
# Bash goes on after an error in a function, so only a clear no lets the write through.
answer=''
if ak_protected "$p"; then ak_block "write to protected path '${ak_names[0]}' (rule: $ak_rule)"; else answer=no; fi
[[ "$answer" == no ]] || ak_block "the check of this path did not reach its end"
exit 0
