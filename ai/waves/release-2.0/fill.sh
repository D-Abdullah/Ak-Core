#!/usr/bin/env bash
# Fills the three values of owner-release.md that exist only after the release commit: the commit, the tree id of the design folder and
# the blob id of the release notes. It refuses a commit that does not hold the owner's approval of 2.0.0 or still says that 2.0.0 waits.
# It does not sign, tag, push or publish, and it does not know whether the gate ran on that commit: give it the commit that the gate tested.
# Usage: bash ai/waves/release-2.0/fill.sh <release commit>   writes .scratch/release-2.0/owner-release.md
set -euo pipefail
refuse() { echo "fill: $1" >&2; exit 1; }
[[ $# == 1 ]] || { echo "usage: bash ai/waves/release-2.0/fill.sh <release commit>" >&2; exit 2; }
HERE="$(cd -- "$(dirname -- "$0")" && pwd -P)"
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

# A published file must not say that this version waits.
texts=(README.md governance/migration.md governance/governance.md governance/phone-test.md foundations/06-component-inventory.md tokens.json)
if git -C "$ROOT" grep -n -I -i -E 'not released yet|pending owner approval' "$C" -- "${texts[@]/#/design/ak-default/}" | cut -c1-200 >&2; then
  refuse "the lines above still say that 2.0.0 waits"
fi

OUT="$ROOT/.scratch/release-2.0"
mkdir -p "$OUT"
sed -e "s/^  REL=@RELEASE_COMMIT@\$/  REL=$C/" -e "s/^  TREE=@DESIGN_TREE@\$/  TREE=$TREE/" -e "s/^  NOTES=@NOTES_BLOB@\$/  NOTES=$NOTES/" \
  "$HERE/owner-release.md" > "$OUT/owner-release.md"
if grep -n -E '^  [A-Z]+=@' "$OUT/owner-release.md" >&2; then refuse "a placeholder is left"; fi
echo "release commit  $C"
echo "design tree     $TREE"
echo "release notes   $NOTES"
echo "copy the blocks from $OUT/owner-release.md"
