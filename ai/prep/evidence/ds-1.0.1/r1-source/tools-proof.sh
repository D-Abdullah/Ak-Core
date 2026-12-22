#!/usr/bin/env bash
# Proof of the fixes in ds-checksums.sh (DS101B-02 to B-04), the approval record (B-06) and the region of a copy exception (A-01).
# Usage: tools-proof.sh   (run inside the repository; works in temporary folders and changes nothing here)
set -uo pipefail
# it stops before any file operation when the repository or the temporary folder is not there (DS102A-03)
ROOT="$(git rev-parse --show-toplevel)" && [[ -d "$ROOT/design/ak-default" ]] || { echo "tools-proof: not inside the repository" >&2; exit 2; }
W="$(mktemp -d)" && [[ "$W" == /?* && -d "$W" && ! -L "$W" ]] || { echo "tools-proof: no temporary folder" >&2; exit 2; }
readonly ROOT W; bad=0
want() { # want <name> <expected exit: 0 or 1> <command...>
  local name="$1" exp="$2" rc; shift 2; "$@" > "$W/out" 2>&1; rc=$?; [[ $rc -eq 0 ]] || rc=1
  if [[ $rc == "$exp" ]]; then echo "PASS $name (exit $rc): $(tail -1 "$W/out" | cut -c1-200)"; else echo "FAIL $name (exit $rc, expected $exp): $(tail -1 "$W/out" | cut -c1-200)"; bad=1; fi; }
repo() { # a small repository with the checksum script and two files
  R="$W/$1"; mkdir -p "$R/design/ak-default" "$R/tooling/validators" && cp "$ROOT/tooling/validators/ds-checksums.sh" "$R/tooling/validators/" || exit 2
  echo one > "$R/design/ak-default/ordinary.txt"; echo two > "$R/design/ak-default/b.txt"; cd "$R" || exit 2; git init -q .; git add .; }
sums() { bash tooling/validators/ds-checksums.sh "$@"; }

repo plain; want "write the list" 0 sums; git add .; want "check the list" 0 sums --check
echo x >> design/ak-default/ordinary.txt; want "B-04 a change that is not staged is refused" 1 sums --check; want "B-04 also when writing" 1 sums
git add .; want "a staged change does not match the old list" 1 sums --check; want "the new list is written" 0 sums; git add .; want "and matches" 0 sums --check
echo n > design/ak-default/new.txt; want "B-04 an untracked file is refused" 1 sums
repo dash; echo h > design/ak-default/--help; git add .; want "B-02 a file named --help is refused" 1 sums
repo dash2; mkdir design/ak-default/-d; echo h > design/ak-default/-d/a; git add .; want "B-02 a folder that starts with - is refused" 1 sums
repo link; echo keep > "$W/sentinel"; ln -s "$W/sentinel" design/ak-default/SHA256SUMS; want "B-03 a symlink as the list is refused" 1 sums
[[ "$(cat "$W/sentinel")" == keep ]] && echo "PASS B-03 the file behind the symlink is unchanged" || { echo "FAIL sentinel changed"; bad=1; }
repo link2; ln -s "$W/sentinel" design/ak-default/l.txt; git add .; want "B-03 a tracked symlink is refused" 1 sums

ds() { cd / && rm -rf -- "${W:?}/ds" && cp -a "$ROOT/design/ak-default" "$W/ds" && cd "$W/ds" || exit 2; }
ds; sed -i "s/version: '1.0.0', date: '2026-12-14', decision: 'PD-016'/version: '1.0.1', date: '2027-01-02', decision: 'PD-999'/" source/model.ts
want "B-06 an approval record without the matching status fails the build" 1 node source/build.ts
sed -i "s/^export const RELEASE_STATUS: string = .*/export const RELEASE_STATUS: string = 'APPROVED by the owner 2027-01-02 (PD-999)';/" source/model.ts
want "B-06 with the matching status the build passes" 0 node source/build.ts
if grep -q 'owner approved on 2027-01-02 (PD-999)' foundations/06-component-inventory.md && ! grep -q 'PD-016' foundations/06-component-inventory.md && [[ "$(grep -c '1\.0\.1.*APPROVED by the owner 2027-01-02 (PD-999)' governance/governance.md)" -ge 3 ]]; then echo "PASS B-06 inventory and governance name the new approval, not PD-016"; else echo "FAIL B-06 generated text"; bad=1; fi
ds; f=source/previews/TemplateAdminStates.html.tpl # swap: "New request" becomes the action of the empty list, and one page head loses it
sed -i 's/{{t:إضافة طلب|Add a request}}/{{t:طلب جديد|New request}}/; 0,/<div class="ak-pagehead__actions">.*New request/s/{{t:طلب جديد|New request}}/{{t:إضافة طلب|Add a request}}/' "$f"
want "A-01 the same number of \"New request\", one in the empty state, fails the build" 1 node source/build.ts
cd / && rm -rf -- "${W:?}"; echo "overall=$([[ $bad == 0 ]] && echo PASS || echo FAIL)"; exit $bad
