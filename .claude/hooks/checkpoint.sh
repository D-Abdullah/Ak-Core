#!/usr/bin/env bash
# PreCompact: write a checkpoint so compaction never loses the plan. AK-CORE.md 24.4.
source "$(dirname "$0")/lib.sh"
root="$(ak_root)"; cd "$root" || exit 0
mkdir -p ai
out=ai/CHECKPOINT.md
{
  echo "# Auto-checkpoint $(date -u +%FT%TZ) (PreCompact, trigger: $(ak_field '.trigger'))"
  echo; echo "- Branch: $(git branch --show-current 2>/dev/null)"
  echo "- HEAD: $(git log -1 --format='%h %s' 2>/dev/null)"
  echo "- Handoff: ai/prep/HANDOFF.md (AK-PREP) or ai/HANDOFF.md"
  echo; echo '```text'; git status --short 2>/dev/null | head -n 50; echo '```'
} > "$out"
exit 0
