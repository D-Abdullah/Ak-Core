# CR-027 — Review approvals on `main` for a single owner (21.4)

| Field | Value |
|---|---|
| ID | CR-027 |
| Title | 21.4: required human approvals equal the number of available human reviewers (0 for a solo owner); independent agent reviews are required; the owner merges |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR writer, AK-PREP PREP-05 fix round) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | process |
| Sources | CONFLICT-PREP-012; PD-011 (`ai/prep/DECISIONS.md`); `ai/prep/evidence/branch-protection.txt` |
| Impacted IDs | AK-CORE 21.4 (branching rule); `AGENTS.md` rule 2 and `CLAUDE.md` review routing (read only, unchanged) |

## 1. Reason

- `AK-CORE.md:2069` (21.4, base `c5b76a4`) requires a protected `main` with "required checks, required review, no force push".
- PD-011 (2026-12-07): branch protection on `main` was set with a pull request required but `required_approving_review_count: 0`, because the repository has a single human owner (`ai/prep/evidence/branch-protection.txt`, `gh api` output of 2026-12-07T01:19Z; `required_status_checks` is `null` today because CI does not exist yet). The spec and the repository disagree: CONFLICT-PREP-012.
- The project rules already make independent review mandatory without a second human: writer ≠ reviewer (`AGENTS.md` rule 2), Codex review before any gate and for every significant change, and a second reviewer for high-risk diffs (23.3 adapter rules). What is missing is a 21.4 sentence that says how this maps to branch protection when only one human exists.

## 2. Changes

Option (a), recommended. The diff is written against the tree after CR-001…CR-022, CR-024, CR-025 and CR-026 (canonical order, `INDEX.md`) and applies with plain `git apply`.

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2127,5 +2127,5 @@ on: release tag
 ```
 
-Branching: trunk-based with short-lived feature branches; Conventional Commits; protected `main` (required checks, required review, no force push); release notes generated from commits.
+Branching: trunk-based with short-lived feature branches; Conventional Commits; protected `main` (pull request required, required checks, no force push, no deletion, conversation resolution); release notes generated from commits. Review on `main`: required human approvals = the number of human reviewers available other than the author (0 for a solo owner). Independent agent reviews are always required: Codex through `tooling/agents/run-codex-review.sh` for every significant change, plus a fresh-context Claude reviewer for high-risk changes (23.3 adapter rules); their records in `ai/reviews/` are verified by a required status check once CI exists (T3.4) and by the owner before that. The owner merges. When a second human reviewer joins, the required approval count is raised to match.
 
 AK Default design-system releases use tags `ak-default-vX.Y.Z` and follow 14.10. They publish a GitHub Release only: the `on: release tag` production pipeline above ignores tags matching `ak-default-v*`, and the `ak-core-release` workflow (until it exists, the owner) verifies the tag signature and `SHA256SUMS` before the release is published.
````

## 3. Impact

- AK-CORE 21.4 only. No requirement IDs change. Branch protection stays as set in PD-011; when CI exists (T3.4), the owner adds the review-record check to the required status checks.
- Every project inherits the rule: a team project with two or more humans sets the approval count to the number of reviewers available.
- Effort: 5 minutes.

## 4. Risk and rollback

- Risk: with 0 human approvals, a mistaken merge is caught only by the agent reviews and the owner. Mitigation: agent reviews are required (and become a required status check at T3.4); the owner merges; force pushes and deletions stay blocked.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **a. Required human approvals = number of available human reviewers (0 for a solo owner); Codex + fresh-context Claude reviews are required checks; the owner merges (this diff) — recommended** | Matches PD-011 and the real team size; no second account; review independence comes from the agent reviewers |
| b. Require 1 approval on `main` | Keeps the current 21.4 wording, but a solo owner cannot satisfy it without a second GitHub account (another person or a machine account), which adds an identity to manage and changes PD-011 |

Decision requested from the owner: 1. a **(recommended)** · 2. b (then the owner creates or names the second reviewer account and raises `required_approving_review_count` to 1).

## 6. Verification (after applying)

```bash
tooling/validators/apply-crs.sh                                           # all CRs in canonical order, temp copy
grep -n 'required human approvals = the number of human reviewers' AK-CORE.md   # one match in 21.4
gh api repos/{owner}/{repo}/branches/main/protection --jq '.required_pull_request_reviews.required_approving_review_count'   # 0 (option a)
```
