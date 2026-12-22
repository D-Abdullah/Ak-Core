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
stop() { echo "SUMMARY stopped: $1"; exit 1; } # No suite runs on a tree that is not the result of the moves.
(cd "$W/base" && node docs/change-requests/CR-029-tool.mjs apply "$W/moved") > "$W/apply.log" 2>&1; rc=$?
echo "apply exit=$rc"; tail -n 2 "$W/apply.log"; (( rc == 0 )) || stop "apply"
git -C "$W/base" apply --check docs/change-requests/CR-029-owner.patch || stop "the owner patch does not apply to the base"
git -C "$W/moved" apply --check docs/change-requests/CR-029-owner.patch || stop "the owner patch does not apply to the six commits"
echo "owner patch: git apply --check passes on the base and on the six commits"
echo "tracked files: base $(git -C "$W/base" ls-files | wc -l), moved $(git -C "$W/moved" ls-files | wc -l)"
echo "name-status of the six commits: $(git -C "$W/moved" diff --name-status -M "$(git -C "$W/base" rev-parse HEAD)" HEAD | cut -c1 | sort | uniq -c | tr -s ' \n' ' ')"
(cd "$W/moved" && node docs/change-requests/CR-029-tool.mjs join .) > "$W/join.md" || stop "join"
git -C "$W/moved" show HEAD~1:docs/spec/AK-CORE.md > "$W/before.md" || stop "the document before the split"
cmp "$W/before.md" "$W/join.md" || stop "join differs from the commit before the split"
echo "join: $(wc -c < "$W/join.md") bytes, equal to the commit before the split: yes"
bad=0
one() { # <tree> <name> <command...>: exit status and the last lines
  local t="$1" n="$2"; shift 2; local h; h="$(mktemp -d "$W/home.XXXXXX")"
  (cd "$W/$t" && HOME="$h" "$@") > "$W/$t-$n.log" 2>&1; local rc=$?; (( rc == 0 )) || bad=$((bad+1))
  echo "[$t] $n exit=$rc"; grep -E '^(FAIL|not ok)' "$W/$t-$n.log" | cut -c1-200; grep -E '^(# (tests|pass|fail) |SUMMARY|hook tests|review[56]:|\{"files")' "$W/$t-$n.log" | cut -c1-400 | sed "s#$W#<work>#g; s/^/  | /"
}
# The two trees run side by side: each has its own clone, homes and logs. The exit status is the number of failed commands.
suites() {
  local t="$1"
  one "$t" references node tooling/validators/check-references.mjs
  one "$t" node-test node --test --test-reporter=tap 'tooling/validators/tests/*.test.mjs'
  one "$t" hooks .claude/hooks/tests/test-hooks.sh
  one "$t" review6 bash tooling/tests/test-review6.sh
  one "$t" review5 bash tooling/tests/test-setup-review5.sh
  one "$t" hardening bash tooling/tests/test-validator-hardening.sh
  one "$t" update bash tooling/tests/test-update-agent-setup.sh
  one "$t" unattended bash tooling/tests/test-unattended.sh
  one "$t" sums bash -c 'cd design/ak-default && sha256sum -c --quiet SHA256SUMS'
  return "$bad"
}
suites base > "$W/base.log" & p1=$!
suites moved > "$W/moved.log" & p2=$!
wait "$p1"; b1=$?; wait "$p2"; b2=$?; cat "$W/base.log" "$W/moved.log"; bad=$((b1 + b2))
# Why older logs have a lower number of missing paths: `git mv` left three empty folders, and the checker counted them as targets.
mkdir -p "$W/moved/prompts" "$W/moved/schemas" "$W/moved/docs/rd/research" || stop "the three empty folders"
one moved references-with-three-empty-folders node tooling/validators/check-references.mjs
echo "NOT RUN: test-agent-setup.sh"
echo "SUMMARY commands that did not end with 0: $bad"
(( bad == 0 ))
