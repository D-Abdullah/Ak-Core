#!/usr/bin/env bash
# SessionStart: prints a short state summary (stdout is added to the context of the agent): the branch, the start of
# the handoff and the tasks of the plan that are running or blocked. It changes nothing. A missing file is skipped.
source "$(dirname "$0")/lib.sh"
root="$(ak_root)"; cd "$root" || exit 0
echo "Session start: branch $(git branch --show-current 2>/dev/null), HEAD $(git log -1 --format='%h %s' 2>/dev/null)"
if [[ -f ai/HANDOFF.md ]]; then
  echo "--- ai/HANDOFF.md (first 25 lines) ---"; head -n 25 ai/HANDOFF.md
fi
if [[ -d docs/15-plan ]]; then
  echo "--- Plan: docs/15-plan/README.md. Tasks running or blocked ---"
  grep -rlE '^- status: (running|blocked)' docs/15-plan 2>/dev/null | sort | head -n 20
fi
exit 0
