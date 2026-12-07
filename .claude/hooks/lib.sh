#!/usr/bin/env bash
# Shared helpers for AK-Core Claude Code hooks. Hook input arrives as JSON on stdin.
# Exit 0 = allow / continue; exit 2 = block, stderr is shown to Claude.
set -uo pipefail
ak_input="$(cat)"
ak_block() { printf 'AK-Core guard: %s\n' "$1" >&2; exit 2; }
# Guards must fail closed: without jq they cannot read the tool input (review R-04).
ak_require_jq() { command -v jq >/dev/null 2>&1 || ak_block "jq is required by AK-Core guard hooks; install jq"; }
ak_field() { printf '%s' "$ak_input" | jq -r "$1 // empty" 2>/dev/null; }
ak_root() { printf '%s' "${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"; }
