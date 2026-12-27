#!/usr/bin/env bash
# Fills the three values of owner-release.md that exist only after the release commit: the commit, the tree id of the design folder and
# the blob id of the release notes. It refuses a commit that does not hold the owner's approval of 2.0.0, whose lists of released names
# do not fit the built files, that still says that 2.0.0 waits, or that has no result of the phone test.
# It does not sign, tag, push or publish, and it does not know whether the gate ran on that commit: the agent runs the gate after it.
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

# What the commit calls released, against its built files: the build does not see a component that is left pending or a new token that is missing.
git -C "$ROOT" show "${C}:design/ak-default/source/check-released.json" > "$T/check-released.json"
git -C "$ROOT" show "${C}:design/ak-default/foundations/06-component-inventory.md" > "$T/inventory.md"
git -C "$ROOT" show "${C}:design/ak-default/tokens.css" > "$T/tokens.css"
cat > "$T/lists.mjs" <<'JS'
import { readFileSync } from 'node:fs';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const released = JSON.parse(read('./check-released.json'));
const rows = read('./inventory.md').split('\n').filter((l) => /^\| [A-Z][A-Za-z0-9]* \| (?!Status)/.test(l)).map((l) => l.split('|').map((cell) => cell.trim()));
const components = rows.map((r) => r[1]);
const tokens = [...new Set([...read('./tokens.css').matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))];
const gap = (built, listed) => [...built.filter((n) => !listed.includes(n)), ...listed.filter((n, i) => !built.includes(n) || listed.indexOf(n) !== i)].slice(0, 5).join(', ');
const waiting = rows.filter((r) => r[2] !== 'APPROVED (2.0.0)').map((r) => r[1]);
const problems = [];
if (gap(components, released.components)) problems.push(`components differ between the built inventory and check-released.json: ${gap(components, released.components)}`);
if (gap(tokens, released.tokens)) problems.push(`tokens differ between tokens.css and check-released.json: ${gap(tokens, released.tokens)}`);
if (waiting.length) problems.push(`not APPROVED (2.0.0) in the built inventory: ${waiting.length}, first ${waiting[0]}`);
for (const p of problems) console.error(p);
if (!problems.length) console.log(`released names   ${components.length} components and ${tokens.length} tokens`);
process.exitCode = problems.length ? 1 : 0;
JS
node "$T/lists.mjs" || refuse "the lists of released names do not fit the built files of that commit"

# No text may still say that 2.0.0 waits. Older sections of the change log, the QA report and the migration guide tell what was true then,
# so only the part about this version is read there:
#   all       the whole file, which describes the present
#   first     CHANGELOG.md up to its second "## [" heading
#   section   from the heading that starts with the given text to the next "## " heading
#   lines     only the lines that name 2.0 or the placeholder for the version
WAITS='not released yet|not yet released|IMPLEMENTED, not released|has not approved|not yet approved|owner approves the release'
WAITS+='|1\.0\.1`? is the last release|last release of AK Default is 1\.0\.1|last released version is( 1\.0\.1|$)'
WAITS+='|release candidate, pending|pending owner approval|## \[Unreleased\].*AK Default 2\.0'
WAITS+='|git switch agent/|git switch` line below' # the way to the branch, which ends with the merge
WAITS+='|A real phone was not part of the gate, and|Not checked\.\*\* A real phone'
WAITS+='|<PHONE_RESULT>|<PD>' # placeholders of the approval data
DS=design/ak-default
texts=(
  "all README.md" "all STATUS.md" "first CHANGELOG.md" "all design/README.md" "all $DS/README.md"
  "lines $DS/governance/governance.md" "lines $DS/source/templates/gov.md.tpl" "section $DS/governance/migration.md ## 1.0.1 → 2.0.0"
  "all $DS/governance/phone-test.md" "section $DS/governance/qa-report.md ## 21. " "all $DS/foundations/06-component-inventory.md"
  "all $DS/exports/prompt-digest.txt" "all $DS/tokens.json"
  "all ai/waves/release-2.0/release-notes.md"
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
(( found == 0 )) || refuse "the lines above still say that 2.0.0 waits, or lack data of the approval"
git -C "$ROOT" show "${C}:$DS/governance/qa-report.md" > "$T/report"
PHONE="$(sed -n 's/^\*\*Phone test of the owner\.\*\* *//p' "$T/report")"
[[ -n "$PHONE" ]] || refuse "$DS/governance/qa-report.md does not tell the result of the phone test"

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
