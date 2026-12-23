#!/usr/bin/env bash
# Generate agent-kit/prompts/<nn>-<SLUG>.md from the fenced prompt text in AK-Core-Master-Prompt.md (AK-CORE.md 3.1: agent-kit/prompts/ is
# generated, one file per prompt). Usage: tooling/agents/build-prompts.sh [P21 ...]   (default: P21)
# Generated files are never edited by hand; change the Master Prompt and re-run.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
SRC=docs/spec/AK-Core-Master-Prompt.md
ids=("$@"); [[ ${#ids[@]} -eq 0 ]] && ids=(P21)
mkdir -p agent-kit/prompts
for id in "${ids[@]}"; do
  [[ "$id" =~ ^P[0-9]{2}$ ]] || { echo "bad prompt id: $id" >&2; exit 2; }
  title="$(grep -m1 -E "^## ${id} — " "$SRC" | sed -E "s/^## ${id} — //")"
  [[ -n "$title" ]] || { echo "prompt $id not found in $SRC" >&2; exit 1; }
  slug="$(printf '%s' "${title%% (*}" | tr '[:lower:]' '[:upper:]' | sed -E 's/[^A-Z0-9]+/-/g; s/^-+|-+$//g')"
  out="agent-kit/prompts/${id#P}-${slug}.md"
  body="$(awk -v h="## ${id} — " '
    index($0, h) == 1 { inside = 1; next }
    inside && /^## P[0-9][0-9] — / { exit }
    inside && /^```text$/ { grab = 1; next }
    grab && /^```$/ { exit }
    grab { print }' "$SRC")"
  [[ -n "$body" ]] || { echo "no text block for $id" >&2; exit 1; }
  { printf '<!-- GENERATED from %s (%s) by tooling/agents/build-prompts.sh; do not edit -->\n' "$SRC" "$id"
    printf '%s\n' "$body"; } > "$out"
  echo "$out"
done
