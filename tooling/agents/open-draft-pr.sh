#!/usr/bin/env bash
# open-draft-pr.sh — OWNER tool: open the DRAFT pull request of a reviewed unattended-run branch (CR-SD-09 rev 3).
# Unattended runs are local only and can never call this script (unattended-guard.sh blocks gh and pushes); the owner
# runs it after reviewing and pushing the branch.
# Usage: tooling/agents/open-draft-pr.sh            (no arguments)
# Fixed behaviour: repository = this clone's origin on github.com; head = the current agent/claude/<task> branch, which
# must already be pushed and equal to origin; base = main; draft always; title = the first commit subject after main;
# body = generated here from the commit list (no caller-supplied text). Refuses when a PR for the branch already exists.
# Exit: 0 PR opened; 2 usage; 3 refused; other: gh failure.
set -uo pipefail
[[ $# -eq 0 ]] || { sed -n '2,6p' "$0" >&2; exit 2; }
refuse() { echo "open-draft-pr: refused: $*" >&2; exit 3; }
ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || refuse "not in a git repository"
cd "$ROOT" || exit 3
BR="$(git symbolic-ref --quiet --short HEAD)" || refuse "detached HEAD"
[[ "$BR" =~ ^agent/claude/[A-Za-z0-9._-]{1,80}$ ]] || refuse "branch '$BR' is not agent/claude/<task>"
url="$(git remote get-url origin)" || refuse "no origin remote"
[[ "$url" =~ ^(git@github\.com:|https://github\.com/)([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)$ ]] || refuse "origin is not a github.com repository"
REPO_SLUG="${BASH_REMATCH[2]%.git}"
git fetch --quiet origin "refs/heads/$BR" "refs/heads/main" || refuse "cannot fetch origin"
[[ "$(git rev-parse HEAD)" == "$(git rev-parse FETCH_HEAD 2>/dev/null)" || "$(git rev-parse HEAD)" == "$(git rev-parse "refs/remotes/origin/$BR" 2>/dev/null)" ]] \
  || refuse "the branch is not pushed or differs from origin; push it first"
n="$(gh pr list --repo "$REPO_SLUG" --head "$BR" --state all --json number --jq 'length')" || refuse "gh cannot list pull requests"
[[ "$n" == 0 ]] || refuse "a pull request for $BR already exists"
base="$(git merge-base HEAD "refs/remotes/origin/main" 2>/dev/null)" || refuse "no merge base with origin/main"
title="$(git log --reverse --format=%s "$base..HEAD" | head -1)"
[[ -n "$title" ]] || refuse "no commits after main"
body="$(mktemp "${TMPDIR:-/tmp}/ak-pr-body.XXXXXX")" || exit 3
trap 'rm -f -- "$body"' EXIT
{ printf 'Draft PR opened by an unattended AK-Core run (CR-SD-09). Owner review required; agents never merge.\n\n'
  printf '## Commits\n\n'; git log --reverse --format='- %h %s' "$base..HEAD"
  printf '\n## How verified\n\nSee the evidence and handoff files changed in this branch.\n'; } > "$body"
gh pr create --repo "$REPO_SLUG" --draft --base main --head "$BR" --title "$title" --body-file "$body"
