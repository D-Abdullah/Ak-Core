#!/usr/bin/env bash
# Stop: when work files changed after the last state update, asks the agent once per batch to update the state first.
# State is the handoff under ai/ and the plan under docs/15-plan/; review and run records are not state. A batch ends
# when a state file changes. It never loops (stop_hook_active) and never judges what was written.
source "$(dirname "$0")/lib.sh"
command -v jq >/dev/null 2>&1 || exit 0
[[ "$(ak_field '.stop_hook_active')" == "true" ]] && exit 0
root="$(ak_root)"; cd "$root" || exit 0
# The newest change of a state file decides. Files are compared by time, so a committed, unchanged handoff only counts
# when newer work exists.
newest_state=0
while IFS= read -r -d '' f; do
  t="$(stat -c %Y -- "$f")"; (( t > newest_state )) && newest_state="$t"
done < <(find ai docs/15-plan -type f -name '*.md' ! -name CHECKPOINT.md ! -path 'ai/reviews/*' ! -path 'ai/runs/*' -print0 2>/dev/null)
newer=""
# NUL-separated, so that names with spaces or quotes are read as they are.
while IFS= read -r -d '' entry; do
  path="${entry:3}"
  [[ "$path" == ai/* || "$path" == docs/15-plan/* || ! -e "$path" ]] && continue
  case "/$path" in */.scratch/*|*/.remember/*|*/.playwright-mcp/*|*/node_modules/*) continue ;; esac
  t="$(stat -c %Y -- "$path" 2>/dev/null || echo 0)"
  (( t > newest_state )) && { newer="$path"; break; }
done < <(git status --porcelain -z --untracked-files=normal 2>/dev/null)
if [[ -n "$newer" ]]; then
  # The time of the state that was already asked about, kept inside the Git folder.
  asked="$(git rev-parse --git-path ak-stop-asked 2>/dev/null)"
  [[ -n "$asked" && -f "$asked" && "$(cat -- "$asked")" == "$newest_state" ]] && exit 0
  [[ -n "$asked" ]] && printf '%s\n' "$newest_state" > "$asked"
  printf 'Work changed after the last state update (for example %s). If a batch is finished, update ai/HANDOFF.md (ten lines at most) and the head of the task file, then stop. This is asked once per batch.\n' "'$newer'" >&2
  exit 2
fi
exit 0
