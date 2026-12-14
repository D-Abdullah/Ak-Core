#!/usr/bin/env bash
# Stop: if work files changed after the last state/handoff update, ask Claude to update state first.
# AK-CORE.md 24.4. Never loops (respects stop_hook_active). Paths are read NUL-separated (review R-05) and compared
# by modification time, so a committed, unchanged handoff only triggers when newer work exists.
source "$(dirname "$0")/lib.sh"
command -v jq >/dev/null 2>&1 || exit 0
[[ "$(ak_field '.stop_hook_active')" == "true" ]] && exit 0
root="$(ak_root)"; cd "$root" || exit 0
state_files=(ai/prep/HANDOFF.md ai/HANDOFF.md ai/CURRENT-STATE.md ai/PROGRESS.json ai/prep/EVIDENCE.md)
newest_state=0
for f in "${state_files[@]}"; do
  [[ -f "$f" ]] || continue
  t="$(stat -c %Y -- "$f")"; (( t > newest_state )) && newest_state="$t"
done
newer=""
while IFS= read -r -d '' entry; do
  path="${entry:3}"
  [[ "$path" == ai/* || "$path" == .remember/* || ! -e "$path" ]] && continue
  t="$(stat -c %Y -- "$path" 2>/dev/null || echo 0)"
  (( t > newest_state )) && { newer="$path"; break; }
done < <(git status --porcelain -z --untracked-files=normal 2>/dev/null)
if [[ -n "$newer" ]]; then
  ak_block "work changed after the last state update (e.g. '$newer'). Update ai/prep/HANDOFF.md (or ai/CURRENT-STATE.md / PROGRESS.json) and evidence, then stop."
fi
exit 0
