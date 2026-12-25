#!/usr/bin/env bash
# Stop: if work files changed after the last state/handoff update, ask Claude once per batch to update state first
# (CR-046, rule 8). A batch ends when a state file changes; temporary folders never count as work.
# AK-CORE.md 24.4. Never loops (respects stop_hook_active). Paths are read NUL-separated (review R-05) and compared
# by modification time, so a committed, unchanged handoff only triggers when newer work exists.
source "$(dirname "$0")/lib.sh"
command -v jq >/dev/null 2>&1 || exit 0
[[ "$(ak_field '.stop_hook_active')" == "true" ]] && exit 0
root="$(ak_root)"; cd "$root" || exit 0
state_files=(ai/HANDOFF.md ai/prep/HANDOFF.md ai/CURRENT-STATE.md ai/PROGRESS.json ai/prep/EVIDENCE.md)
newest_state=0
for f in "${state_files[@]}"; do
  [[ -f "$f" ]] || continue
  t="$(stat -c %Y -- "$f")"; (( t > newest_state )) && newest_state="$t"
done
newer=""
while IFS= read -r -d '' entry; do
  path="${entry:3}"
  [[ "$path" == ai/* || ! -e "$path" ]] && continue
  case "/$path" in */.scratch/*|*/.remember/*|*/.playwright-mcp/*|*/node_modules/*) continue ;; esac
  t="$(stat -c %Y -- "$path" 2>/dev/null || echo 0)"
  (( t > newest_state )) && { newer="$path"; break; }
done < <(git status --porcelain -z --untracked-files=normal 2>/dev/null)
if [[ -n "$newer" ]]; then
  asked="$(git rev-parse --git-path ak-stop-asked 2>/dev/null)"
  [[ -n "$asked" && -f "$asked" && "$(cat -- "$asked")" == "$newest_state" ]] && exit 0
  [[ -n "$asked" ]] && printf '%s\n' "$newest_state" > "$asked"
  ak_block "work changed after the last state update (e.g. '$newer'). If a batch is finished, update ai/HANDOFF.md (ten lines at most), then stop. This is asked once per batch."
fi
exit 0
