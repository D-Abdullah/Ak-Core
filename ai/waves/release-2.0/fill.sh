#!/usr/bin/env bash
# Fills the three values of owner-release.md that exist only after the release commit: the commit, the tree id of the design folder and
# the blob id of the release notes. It refuses a commit that does not hold the owner's approval of 2.0.0 or still says that 2.0.0 waits.
# It does not sign, tag, push or publish, and it does not know whether the gate ran on that commit: give it the commit that the gate tested.
# Usage: bash ai/waves/release-2.0/fill.sh <release commit>   writes .scratch/release-2.0/owner-release.md
set -euo pipefail
refuse() { echo "fill: $1" >&2; exit 1; }
[[ $# == 1 ]] || { echo "usage: bash ai/waves/release-2.0/fill.sh <release commit>" >&2; exit 2; }
SCRIPT="${BASH_SOURCE[0]}"
FOLDER="${SCRIPT%/*}"
[[ "$FOLDER" != "$SCRIPT" ]] || FOLDER=.
HERE="$(cd -- "$FOLDER" && pwd -P)"
ROOT="$(git -C "$HERE" rev-parse --show-toplevel)"
C="$(git -C "$ROOT" rev-parse --verify -q "$1^{commit}")" || refuse "$1 is not a commit of this repository"
TREE="$(git -C "$ROOT" rev-parse "${C}:design/ak-default")"
NOTES="$(git -C "$ROOT" rev-parse "${C}:ai/waves/release-2.0/release-notes.md")" || refuse "that commit has no release notes"

# The record and the check of the build, both as that commit has them.
T="$(mktemp -d)"
trap 'rm -rf -- "$T"' EXIT
git -C "$ROOT" show "${C}:design/ak-default/source/tokens/release.ts" > "$T/release.ts"
git -C "$ROOT" show "${C}:design/ak-default/source/check-approval.ts" > "$T/check-approval.ts"
git -C "$ROOT" show "${C}:ai/DECISIONS.md" > "$T/DECISIONS.md"
cat > "$T/approved.mjs" <<'JS'
import { readFileSync } from 'node:fs';
import { approvalRecordProblems } from './check-approval.ts';
import { LAST_RELEASE as last, RELEASE_STATUS, VERSION } from './release.ts';
const problems = approvalRecordProblems(last, readFileSync(new URL('./DECISIONS.md', import.meta.url), 'utf8'));
if (VERSION !== '2.0.0' || last.version !== '2.0.0') problems.push(`the version is ${VERSION} and the last approved release is ${last.version}, not 2.0.0`);
if (RELEASE_STATUS !== `APPROVED by the owner ${last.date} (${last.decision})`) problems.push(`the release status is "${RELEASE_STATUS}"`);
for (const p of problems) console.error(p);
process.exitCode = problems.length ? 1 : 0;
JS
node "$T/approved.mjs" || refuse "that commit does not hold the approval of 2.0.0"

# No text may still say that 2.0.0 waits. Older sections of the change log, the QA report and the migration guide tell what was true then,
# so only the part about this version is read there:
#   all       the whole file, which describes the present
#   first     CHANGELOG.md up to its second "## [" heading
#   section   from the heading that starts with the given text to the next "## " heading
#   lines     only the lines that name 2.0 or the placeholder for the version
WAITS='not released yet|not yet released|IMPLEMENTED, not released|has not approved|not yet approved|owner approves the release'
WAITS+='|1\.0\.1`? is the last release|last release of AK Default is 1\.0\.1|last released version is( 1\.0\.1|$)'
WAITS+='|release candidate, pending|pending owner approval|## \[Unreleased\].*AK Default 2\.0'
DS=design/ak-default
texts=(
  "all README.md" "all STATUS.md" "first CHANGELOG.md" "all design/README.md" "all $DS/README.md"
  "lines $DS/governance/governance.md" "lines $DS/source/templates/gov.md.tpl" "section $DS/governance/migration.md ## 1.0.1 → 2.0.0"
  "all $DS/governance/phone-test.md" "section $DS/governance/qa-report.md ## 21. " "all $DS/foundations/06-component-inventory.md"
  "all $DS/exports/prompt-digest.txt" "all $DS/tokens.json"
)
found=0
for entry in "${texts[@]}"; do
  read -r how file start <<< "$entry"
  git -C "$ROOT" show "${C}:$file" > "$T/text"
  case "$how" in
    all) cp "$T/text" "$T/part" || refuse "cp failed on $file" ;;
    first) awk '/^## \[/ && ++n == 2 { exit } { print }' "$T/text" > "$T/part" || refuse "awk failed on $file" ;;
    section) awk -v start="$start" 'index($0, start) == 1 { on = 1; print; next } on && /^## / { exit } on' "$T/text" > "$T/part" || refuse "awk failed on $file"
      [[ -s "$T/part" ]] || refuse "$file has no section that starts \"$start\"" ;;
    lines) awk '/2\.0|\{\{VERSION\}\}/' "$T/text" > "$T/part" || refuse "awk failed on $file" ;;
  esac
  status=0
  hits="$(grep -n -i -E -- "$WAITS" "$T/part")" || status=$?
  (( status < 2 )) || refuse "grep failed on $file"
  if (( status == 0 )); then
    found=1
    while IFS= read -r hit; do printf '%s: %.160s\n' "$file" "$hit" >&2; done <<< "$hits"
  fi
done
(( found == 0 )) || refuse "the lines above still say that 2.0.0 waits"

OUT="$ROOT/.scratch/release-2.0"
mkdir -p "$OUT"
sed -e "s/^  REL=@RELEASE_COMMIT@\$/  REL=$C/" -e "s/^  TREE=@DESIGN_TREE@\$/  TREE=$TREE/" -e "s/^  NOTES=@NOTES_BLOB@\$/  NOTES=$NOTES/" \
  "$HERE/owner-release.md" > "$T/page" || refuse "sed failed on owner-release.md"
status=0
left="$(grep -n -E '^  [A-Z]+=@' "$T/page")" || status=$?
(( status == 1 )) || refuse "a placeholder is left: $left"
cp "$T/page" "$OUT/owner-release.md" || refuse "cp failed on the filled page"
echo "release commit  $C"
echo "design tree     $TREE"
echo "release notes   $NOTES"
echo "copy blocks 1 and 2 from $OUT/owner-release.md"
