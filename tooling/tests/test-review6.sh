#!/usr/bin/env bash
# Codex review 6 regression checks for the installer, backup and baseline blockers (R-105, R-110).
#
# Usage: tooling/tests/test-review6.sh [repo-root-to-test]
#   Defaults to this repository. Pass an extracted older tree (for example `git archive d4130b5`) to show that each
#   check fails there. Test homes live under a mktemp dir (${TMPDIR:-/tmp}); the age identity lives under /var/tmp.
#   Never touches the real home.
set -uo pipefail
for git_var in "${!GIT_@}"; do unset "$git_var"; done
export LC_ALL=C
ROOT="$(cd "${1:-$(dirname "$0")/../..}" && pwd)"
S="$(mktemp -d "${TMPDIR:-/tmp}/ak-review6.XXXXXX")" || { echo "cannot allocate test directory" >&2; exit 1; }
IDD=
trap 'if [[ -n "$IDD" ]]; then rm -rf -- "$IDD"; fi
      if [[ -n "$S" ]]; then chmod -R u+w -- "$S" 2>/dev/null; rm -rf -- "$S"; fi' EXIT
IDD="$(mktemp -d /var/tmp/ak-review6.XXXXXX)" || { echo "cannot allocate identity directory" >&2; exit 1; }
ID="$IDD/offline/ak-setup-age-identity.txt"

pass=0; fail=0
res() { if [[ "$2" == 0 ]]; then pass=$((pass+1)); echo "PASS $1"; else fail=$((fail+1)); echo "FAIL $1"; fi; }
newhome() { local h; h="$(mktemp -d "$S/home.XXXXXX")" || { echo "cannot allocate test home" >&2; return 1; }; chmod 755 "$h"; : > "$h/.ak-setup-test-home"; printf '%s' "$h"; }

# R-105: when the work dir cannot be created, neither script asks to remove any path, and both release the lock.
# A private copy of the tree gets a recording double for aks_rmtree; a PATH stub makes only the work-dir mktemp fail.
T="$S/tree"; mkdir -p "$T"; cp -a "$ROOT/tooling" "$T/"
printf '\naks_rmtree() { printf "%%s\\n" "$1" >> "%s/rmtree.log"; return 0; }\n' "$S" >> "$T/tooling/lib/ak-setup-lib.sh"
mkdir -p "$S/bin"; REAL_MKTEMP="$(command -v mktemp)"
printf '#!/bin/sh\ncase "$*" in *.ak-setup-work.*) exit 1;; esac\nexec "%s" "$@"\n' "$REAL_MKTEMP" > "$S/bin/mktemp"; chmod 755 "$S/bin/mktemp"
h="$(newhome)" || exit 1; PATH="$S/bin:$PATH" "$T/tooling/install-agent-setup.sh" --home "$h" > "$S/r105i.out" 2>&1; rci=$?
h2="$(newhome)" || exit 1; echo 'export X=1' > "$h2/.bashrc"
PATH="$S/bin:$PATH" "$T/tooling/backup-agent-setup.sh" --home "$h2" --age-identity "$ID" > "$S/r105b.out" 2>&1; rcb=$?
r=0; [[ -s "$S/rmtree.log" ]] && r=1; [[ $rci -ne 0 && $rcb -ne 0 ]] || r=1
grep -q 'work dir' "$S/r105i.out" && grep -q 'work dir' "$S/r105b.out" || r=1 # failed at the work-dir step
[[ -e "$h/.ak-setup.lock.d" || -e "$h2/.ak-setup.lock.d" ]] && r=1
res "R-105: a failed work-dir mktemp removes nothing and releases the lock (rc=$rci,$rcb; removals: $(cat "$S/rmtree.log" 2>/dev/null | wc -l))" $r

# R-110: the baseline denies agent Read, Edit and Write on the plaintext backup tree (moved/ and installed/ copies),
# and the validator fails AC-06 when one of those rules is missing.
BL="$ROOT/tooling/claude/global/settings.baseline.json"
r=0
for rule in 'Read(~/backups/ak-setup/**)' 'Edit(~/backups/ak-setup/**)' 'Write(~/backups/ak-setup/**)'; do
  jq -e --arg r "$rule" '.permissions.deny | index($r) != null' "$BL" >/dev/null || r=1
done
grep -q "Read(~/backups/ak-setup/\*\*)" "$ROOT/tooling/validators/check-agent-setup.sh" || r=1
res "R-110: baseline denies Read/Edit/Write on ~/backups/ak-setup/** and the validator checks it" $r

echo "review6: pass=$pass fail=$fail (tree: $ROOT)"
(( fail == 0 ))
