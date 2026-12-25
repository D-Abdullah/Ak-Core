#!/usr/bin/env bash
# PreCompact: writes ai/CHECKPOINT.md, so that compacting the conversation never loses where the work stands. It
# records the branch, the last commit and the changed files. It does not replace the handoff.
source "$(dirname "$0")/lib.sh"
root="$(ak_root)"; cd "$root" || exit 0
mkdir -p ai
{
  echo "# Auto-checkpoint $(date -u +%FT%TZ) (PreCompact, trigger: $(ak_field '.trigger'))"
  echo; echo "- Branch: $(git branch --show-current 2>/dev/null)"
  echo "- HEAD: $(git log -1 --format='%h %s' 2>/dev/null)"
  echo "- Handoff: ai/HANDOFF.md"
  echo "- Plan: docs/15-plan/README.md"
  echo; echo '```text'; git status --short 2>/dev/null | head -n 50; echo '```'
} > ai/CHECKPOINT.md
exit 0
