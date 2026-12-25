#!/usr/bin/env bash
# SessionStart: print a short state summary (stdout is added to Claude's context). AK-CORE.md 24.4.
source "$(dirname "$0")/lib.sh"
root="$(ak_root)"; cd "$root" || exit 0
echo "AK-Core session start — branch: $(git branch --show-current 2>/dev/null), HEAD: $(git log -1 --format='%h %s' 2>/dev/null)"
if [[ -f ai/PROGRESS.json ]]; then
  echo "workflow.state: $(jq -r '.workflow.state // "unknown"' ai/PROGRESS.json 2>/dev/null)"
fi
for f in ai/HANDOFF.md ai/prep/HANDOFF.md; do
  [[ -f "$f" ]] && { echo "--- $f (first 25 lines) ---"; head -n 25 "$f"; break; }
done
if [[ -f ai/prep/BLOCKERS.md ]]; then
  open="$(grep -c '| OPEN' ai/prep/BLOCKERS.md || true)"; echo "Open blockers: ${open:-0} (ai/prep/BLOCKERS.md)"
fi
[[ -d ai/approvals/pending ]] && echo "Pending approvals: $(find ai/approvals/pending -name '*.json' | wc -l)"
exit 0
