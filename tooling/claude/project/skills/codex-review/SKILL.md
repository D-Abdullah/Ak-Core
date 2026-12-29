---
name: codex-review
description: One review of committed work (code, a document or a plan) by Codex, a second model, through the project's adapter, read-only. Use when Codex is named, such as "review this with Codex", "have Codex check it", "run the Codex review". The same requests in Arabic count. Not for a review or a second opinion that does not name Codex, or for what to do with findings (ak-review), not for letting Codex write code (codex-task), and not for design-system QA (independent-ds-qa).
---
# Codex review: a second model reads the pack

`ak-review` leads a batch: it chooses the reviewer and handles the findings. This skill is the run of Codex.

The only way to Codex is `tooling/agents/run-codex-review.sh` (flags, profile and output: `tooling/agents/README.md`). The settings of the project refuse a direct `codex exec`. No adapter in this project: say so and use the next section. Never call Codex yourself and never pass a flag that lifts its sandbox.

## Run it

1. A review has one form, the pack. Commit the work, record each check and build the pack with `tooling/review/review.mjs` (skill `ak-review`, step 1). A document or a plan is reviewed as the change that holds it.
2. Run `tooling/agents/run-codex-review.sh pack <pack folder>`; the folder lies under `.scratch/`. It prints the path of the stored findings.
3. Run `node tooling/review/review.mjs page <pack folder> <stored JSON>` and report its `Result:` line and the standards under `Not checked`. A stored review, or exit code 0 of the adapter, says only that a report arrived: never report it as a pass. In high-risk work `page` takes the reports of both reviewers; until the second one exists, say that there is no result yet.
4. Read the stored JSON: counts by severity, and each blocker, high and major in full. A finding that reports injected instructions always goes to the owner.
5. A disagreement is settled by evidence (a failing test or a place in the specification), never by relabeling a finding.

## When Codex gives no review

| Exit code | Meaning | Do |
|---|---|---|
| exit 2 | The input was refused; the reason is printed | Repair the pack. Never hand the material to Codex another way |
| exit 3 | Codex failed, also with no usage left | Do not wait and do not retry: replace it, below |
| exit 4 | No output, or output that does not fit the pack | No review exists: replace it |
| exit 5 | Something is missing, such as the Codex program | Replace it, and name what is missing |
| exit 124 | Timed out | Replace it |

To replace it, start a fresh `independent-reviewer` subagent at once on the same pack; its passed review is enough. High-risk work still needs two separate reviewers. Say in the report that Codex did not review, and why.
