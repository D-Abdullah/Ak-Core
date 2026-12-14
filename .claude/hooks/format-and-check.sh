#!/usr/bin/env bash
# PostToolUse(Edit|Write|MultiEdit): validate the changed file; exit 2 returns errors to Claude (the edit already
# happened; stderr is shown). Pre-workspace edition (AK-PREP): JSON parse, shell syntax, JS syntax, YAML parse when a
# parser exists. Prettier/ESLint/typecheck are added when the Nx workspace exists (AK3–AK4). AK-CORE.md 24.4.
source "$(dirname "$0")/lib.sh"
command -v jq >/dev/null 2>&1 || exit 0
f="$(ak_field '.tool_input.file_path')"; [[ -z "$f" || ! -f "$f" ]] && exit 0
need() { command -v "$1" >/dev/null 2>&1 || { printf 'AK-Core check skipped: %s not installed (cannot validate %s)\n' "$1" "$f" >&2; exit 0; }; }
case "$f" in
  *.json) need node
          err="$(node -e 'try{JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))}catch(e){console.error(e.message);process.exit(1)}' "$f" 2>&1 >/dev/null)" \
            || ak_block "invalid JSON in $f (settings and data files are strict JSON): $err";;
  *.sh)   err="$(bash -n "$f" 2>&1)" || ak_block "shell syntax error in $f: $err";;
  *.mjs|*.js) need node; err="$(node --check "$f" 2>&1)" || ak_block "JavaScript syntax error in $f: $err";;
  *.yml|*.yaml) if command -v python3 >/dev/null && python3 -c 'import yaml' 2>/dev/null; then
            err="$(python3 -c 'import sys,yaml; yaml.safe_load(open(sys.argv[1]))' "$f" 2>&1)" || ak_block "invalid YAML in $f: $err"; fi;;
esac
exit 0
