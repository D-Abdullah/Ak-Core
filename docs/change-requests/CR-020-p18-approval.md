# CR-020 — Remove the embedded owner approval from prompt P18; require a signed approval record

| Field | Value |
|---|---|
| ID | CR-020 |
| Title | P18 (production release) no longer contains "I approve …"; the release proceeds only on a signed `PRODUCTION-APPROVED` record |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | process (+ spec-text) |
| Sources | GAP-019; brief G09 F-04; `AGENTS.md` rule 4 (agents never approve gates) |
| Impacted IDs | Master-Prompt P18; AK-CORE 19.8 (high-impact action approval matrix, production deploy row); gate `PRODUCTION-APPROVED`; CATALOG workflow skill 25 `ak-release-production` (no text change) |

## 1. Reason

- P18 starts with the sentence "I approve production release of <VERSION>." (`AK-Core-Master-Prompt.md:668`). `/ak` and the Orchestrator select prompts by state (`AK-CORE.md:2192`), so an agent can load P18 and thereby read an approval it was never given (GAP-019, G09 F-04).
- 24.3 already defines the only valid approval: a record in `ai/approvals/` with a detached signature from a key in `governance/approvers.allowed_signers`, written by owner-only `ak approve`; a pending request is not an approval (`AK-CORE.md:2315`). P18's boundary line ("Owner approval in Claude Code + GitHub Environment", `:665`) and 19.8 ("Owner approval in Claude Code", `AK-CORE.md:1957`) contradict that rule.
- No external facts are used.

## 2. Changes

Each location quotes the current text exactly and gives a unified diff (2 lines of context), rebased in the CP-2 fix round onto the tree after all earlier CRs in the canonical order (`INDEX.md`); it applies with plain `git apply` through `tooling/validators/apply-crs.sh` (no `--unidiff-zero`). Line numbers in the prose refer to base `c5b76a4`. No other CR in this set changes these lines.

### C1. P18 approval boundary

`AK-Core-Master-Prompt.md`, line 665. Current text:

````text
- **Stop / approval boundary:** Owner approval in Claude Code + GitHub Environment
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -663,5 +663,5 @@
 - **Outputs:** Release record, hypercare start
 - **Gate:** PRODUCTION-APPROVED, POST-RELEASE
-- **Stop / approval boundary:** Owner approval in Claude Code + GitHub Environment
+- **Stop / approval boundary:** Signed owner approval record for `PRODUCTION-APPROVED` (`ak approve`, AK-CORE.md 24.3) + GitHub Environment approval; this prompt text never counts as approval
 
 ```text
````

### C2. P18 prompt text without an embedded approval

`AK-Core-Master-Prompt.md`, lines 668–669. Current text:

````text
I approve production release of <VERSION>. Use the ak-release-production skill.
1. Confirm go/no-go record complete; confirm backups fresh; confirm rollback plan and on-call.
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -666,5 +666,10 @@
 
 ```text
-I approve production release of <VERSION>. Use the ak-release-production skill.
+Prepare and run the production release of <VERSION> with the ak-release-production skill.
+0. Approval check first: proceed only if ai/approvals/ holds an approval record for gate
+   PRODUCTION-APPROVED that names <VERSION> and whose detached signature verifies against
+   governance/approvers.allowed_signers. A pending request, a chat message or this prompt text is not
+   an approval. If the record is missing, pending or invalid: present the go/no-go summary, file a
+   pending request in ai/approvals/pending/, stop and wait.
 1. Confirm go/no-go record complete; confirm backups fresh; confirm rollback plan and on-call.
 2. Trigger the release workflow (GitHub Environment approval required); monitor each step.
````

### C3. AK-CORE 19.8 approval matrix: production deploy

`AK-CORE.md`, line 1957. Current text:

````text
| Production deploy | Owner approval in Claude Code + GitHub Environment approval + release gate |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1955,5 +1955,5 @@
 | Send data to an external service | Approval according to data classification |
 | Change user permissions in production | Approval + audit |
-| Production deploy | Owner approval in Claude Code + GitHub Environment approval + release gate |
+| Production deploy | Signed owner approval record for `PRODUCTION-APPROVED` (`ak approve`, 24.3) + GitHub Environment approval + release gate; an approval typed in chat or embedded in a prompt never counts |
 | Rotate or change secrets | Owner per runbook |
 | Move money or buy services | Never automatic; explicit approval through the approved application flow |
````

## 3. Impact

- Gate `PRODUCTION-APPROVED`: unchanged ID and approver; the evidence is now always the signed record.
- Prompt P18 and skill `ak-release-production` (owner-only, `disable-model-invocation: true`): the skill implements step 0 (signature check via `ak gate PRODUCTION-APPROVED` once T4.2/T4.7 exist).
- Before `ak approve` exists (AK0–AK3) no production release happens, so there is no interim gap.
- Files: `AK-Core-Master-Prompt.md`, `AK-CORE.md`. Effort: under 30 minutes.
- Follow-up check (not changed here): no other prompt contains "I approve" (`grep -n -i "I approve" AK-Core-Master-Prompt.md` → only MP-ORCH line 49, which describes the owner's behavior, not an approval).

## 4. Risk and rollback

- Risk: an extra stop if the owner forgets to sign before invoking P18. Mitigation: step 0 files the pending request and shows the go/no-go summary, so the owner only runs `ak approve`.
- Rollback: revert the commit (text only).

## 5. Options

| Option | Consequence |
|---|---|
| **A. Remove the approval sentence; step 0 verifies the signed record (recommended)** | Approval can never come from prompt text; consistent with 24.3 and `AGENTS.md` rule 4 |
| B. Keep the sentence but mark it "owner types this" | The text is still loadable by an agent; relies on discipline, not control |
| C. Remove P18 from automatic prompt selection only | Leaves the approval inside the prompt library; any manual load reintroduces the risk |

## 6. Verification

```bash
grep -n -i "I approve production" AK-Core-Master-Prompt.md      # expect no output
grep -n "Owner approval in Claude Code" AK-CORE.md AK-Core-Master-Prompt.md   # expect no output
node tooling/validators/check-references.mjs --strict-ids
```

Patch check: `tooling/validators/apply-crs.sh` applies all CRs in canonical order with plain `git apply` (fix round, 2026-12-07, exit 0).
