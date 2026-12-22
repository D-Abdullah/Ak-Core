#!/usr/bin/env bash
# Runs the suites of CR-029 section 6 on the present commit ("base") and on the six commits of the moves ("moved"), each in a
# throwaway clone, with an empty temporary home. The state with the owner patch is measured by cr-029-runbook.mjs.
# Usage: bash ai/prep/evidence/a1/cr-029-suites.sh   (prints the log; needs refs/remotes/origin/main; not test-agent-setup.sh)
set -uo pipefail
R="$(git rev-parse --show-toplevel)" || exit 2
W="$(mktemp -d /var/tmp/ak-suites.XXXXXX)" || exit 2
echo "base $(git -C "$R" rev-parse --short HEAD), main $(git -C "$R" rev-parse --short refs/remotes/origin/main), node $(node -v)"
git clone -q "$R" "$W/base" || exit 2
git clone -q "$R" "$W/moved" || exit 2
git -C "$W/moved" fetch -q "$R" refs/remotes/origin/main:refs/heads/main || exit 2
(cd "$W/base" && node docs/change-requests/CR-029-tool.mjs apply "$W/moved") > "$W/apply.log" 2>&1
echo "apply exit=$?"; tail -n 2 "$W/apply.log"
echo "tracked files: base $(git -C "$W/base" ls-files | wc -l), moved $(git -C "$W/moved" ls-files | wc -l)"
echo "name-status of the six commits: $(git -C "$W/moved" diff --name-status -M "$(git -C "$W/base" rev-parse HEAD)" HEAD | cut -c1 | sort | uniq -c | tr -s ' \n' ' ')"
echo "join: $(cd "$W/moved" && node docs/change-requests/CR-029-tool.mjs join . | tee "$W/join.md" | wc -c) bytes, equal to the commit before the split: $(git -C "$W/moved" show HEAD~1:docs/spec/AK-CORE.md | cmp -s - "$W/join.md" && echo yes || echo NO)"
bad=0
one() { # <tree> <name> <command...>: exit status and the last lines
  local t="$1" n="$2"; shift 2; local h; h="$(mktemp -d "$W/home.XXXXXX")"
  (cd "$W/$t" && HOME="$h" "$@") > "$W/$t-$n.log" 2>&1; local rc=$?; (( rc == 0 )) || bad=$((bad+1))
  echo "[$t] $n exit=$rc"; grep -E '^(FAIL|not ok)' "$W/$t-$n.log" | cut -c1-200; grep -E '^(# (tests|pass|fail) |SUMMARY|hook tests|review[56]:|\{"files")' "$W/$t-$n.log" | cut -c1-400 | sed "s#$W#<work>#g; s/^/  | /"
}
for t in base moved; do
  one "$t" references node tooling/validators/check-references.mjs
  one "$t" node-test node --test --test-reporter=tap 'tooling/validators/tests/*.test.mjs'
  one "$t" hooks .claude/hooks/tests/test-hooks.sh
  one "$t" review6 bash tooling/tests/test-review6.sh
  one "$t" review5 bash tooling/tests/test-setup-review5.sh
  one "$t" hardening bash tooling/tests/test-validator-hardening.sh
  one "$t" update bash tooling/tests/test-update-agent-setup.sh
  one "$t" unattended bash tooling/tests/test-unattended.sh
  one "$t" sums bash -c 'cd design/ak-default && sha256sum -c --quiet SHA256SUMS'
done
echo "NOT RUN: test-agent-setup.sh"
echo "SUMMARY commands that did not end with 0: $bad"
(( bad == 0 ))
