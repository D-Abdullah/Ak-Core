# CR-015 — One canonical findings schema: `schemas/review-findings.schema.json` with `confidence`

| Field | Value |
|---|---|
| ID | CR-015 |
| Title | Single review-findings schema (id, severity, file, line, title, evidence, recommendation, testToProve, confidence) in `schemas/`; P21, P29, 23.3, Appendix A and TRD aligned |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | schema |
| Sources | GAP-012; briefs G03 F-06, F-09; G12 §3.4, G12-06; owner AK-PREP prompt PREP-06 (`docs/handoffs/PROMPT-claude-code-AK-PREP.md:237–238`) |
| Impacted IDs | AK-CORE 23.3 (tree, review adapter), Appendix A (intro table row 16, A.2); Master-Prompt P21, P29; TRD 7.3; FR-166, ACC-08 (schema they validate against) |

## 1. Reason

- Three incompatible findings schemas exist (GAP-012, G12 §3.4):
  1. `AK-CORE.md:2801–2831` (A.2): required `id, severity, title, evidence, recommendation`; optional `file, line, testToProve`; no `confidence`; `additionalProperties: false`, so a `confidence` field fails validation.
  2. P21 (`AK-Core-Master-Prompt.md:725–727`): asks for `id, severity, file, line, title, evidence, recommendation, testToProve`; no `confidence`.
  3. The Cowork audit schema `docs/handoffs/2026-12-05-cowork/codex-findings.schema.json`: adds required `area` and `confidence` (`confirmed | likely | uncertain`), and an object-typed `summary`; its output is invalid against A.2.
  The owner's AK-PREP prompt (PREP-06) fixes the target field list: `id, severity (blocker|major|minor|nit), file, line, title, evidence, recommendation, testToProve, confidence`.
- Two locations for the same schema (G03 F-06): Appendix A says "Each schema is defined once in `schemas/<name>.schema.json`" (`AK-CORE.md:2749`), but 23.3 puts it in `tooling/agents/schemas/` (`:2144`, `:2165`) and A.2's heading names that path (`:2801`).
- G03 F-09: A.2 has optional properties under `additionalProperties: false`; structured-output modes that require every property in `required` may reject it. ASSUMPTION for Codex `--output-schema` (not tested yet); PREP-06 self-tests (a)–(d) prove the final schema with the installed Codex 0.174.0.
- Severity vocabulary: the shared enum in Appendix A is `blocker | major | minor | nit | question` (`AK-CORE.md:2753`), but A.2 allows only four values. This CR keeps four for findings and states where questions go (CONFLICT-PREP-016 in `ai/prep/CONFLICTS.md`).
- No external facts are used.

## 2. Changes

Each location quotes the current text (line numbers refer to base `c5b76a4`) and gives a unified diff (2 lines of context) written against the tree after all earlier CRs in the canonical order (`INDEX.md`) are applied; `tooling/validators/apply-crs.sh` applies them with plain `git apply`.

Dependency: C2 is dropped because CR-010 C4 owns the adapter line (mutually exclusive pair, see `INDEX.md`). Neighbouring lines are changed by CR-014 (23.3 `run-cursor-task.sh`, line 2143) and CR-001 (A.1, line 2774).

### C1. AK-CORE 23.3 tree: no second schema copy under `tooling/agents/`

`AK-CORE.md`, lines 2144–2145. Current text:

````text
├── schemas/review-findings.schema.json
└── README.md               # exact verified CLI versions and flags, date verified
````

Proposed change:

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2190,6 +2190,5 @@ tooling/agents/
 ├── run-codex-task.sh       # implement a task in a dedicated worktree with workspace-write sandbox
 ├── run-grok-task.sh        # optional Grok Build adapter; disabled until verified at bootstrap
-├── schemas/review-findings.schema.json
-└── README.md               # exact verified CLI versions and flags, date verified
+└── README.md               # exact verified CLI versions and flags, date verified; findings schema: schemas/review-findings.schema.json (Appendix A.2)
 ```
 
````

### C2. AK-CORE 23.3 review adapter schema path — dropped (CR-010 owns this line)

`AK-CORE.md` line 2165 (the `--output-schema` line of the review adapter sketch) is also replaced by CR-010 C4, which rewrites the whole adapter and already uses `schemas/review-findings.schema.json`. The two edits are mutually exclusive, and CR-010 comes first in the canonical apply order, so this CR carries no diff for that line. If the owner rejects CR-010 at CP-2, C2 is re-issued against the tree at that time with this single change: `--output-schema tooling/agents/schemas/review-findings.schema.json` → `--output-schema schemas/review-findings.schema.json`.

### C3. AK-CORE Appendix A table row 16: instance locations

`AK-CORE.md`, line 2772. Current text:

````text
| 16 | `review-findings.schema.json` | `ai/runs/codex-review-*.json` | A.2 |
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2770,5 +2770,5 @@
 | 14 | `market-profile.schema.json` | `markets/<code>.yaml` (+ `.md` narrative) | A.8 |
 | 15 | `release-record.schema.json` | `docs/14-releases/RELEASE-<version>.json` | A.9 |
-| 16 | `review-findings.schema.json` | `ai/runs/codex-review-*.json` | A.2 |
+| 16 | `review-findings.schema.json` | `ai/runs/codex-review-*.json` (stored copy in `ai/reviews/`) | A.2 |
 
 ## A.1 `ai/PROGRESS.json`
````

### C4. AK-CORE Appendix A.2: canonical location and fields

`AK-CORE.md`, lines 2801–2831. Current text:

````text
## A.2 `tooling/agents/schemas/review-findings.schema.json`

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["summary", "findings"],
  "additionalProperties": false,
  "properties": {
    "summary": { "type": "string" },
    "findings": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "severity", "title", "evidence", "recommendation"],
        "additionalProperties": false,
        "properties": {
          "id": { "type": "string" },
          "severity": { "enum": ["blocker", "major", "minor", "nit"] },
          "file": { "type": "string" },
          "line": { "type": "integer" },
          "title": { "type": "string" },
          "evidence": { "type": "string" },
          "recommendation": { "type": "string" },
          "testToProve": { "type": "string" }
        }
      }
    }
  }
}
```
````

Proposed change:

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2799,5 +2799,7 @@
 ```
 
-## A.2 `tooling/agents/schemas/review-findings.schema.json`
+## A.2 `schemas/review-findings.schema.json`
+
+The only findings schema for every reviewer (Codex adapter, Claude reviewer subagents, P21, P29 and every other prompt that returns findings). Every property is listed in `required`; `file`, `line` and `testToProve` are `null` when they do not apply, so the schema also works with structured-output modes that require every property. Review findings use four severities; the shared severity `question` is not a finding: a reviewer puts open questions into `summary`, and the Orchestrator records them in `ai/OPEN-QUESTIONS.md`.
 
 ```json
@@ -2813,15 +2815,16 @@
       "items": {
         "type": "object",
-        "required": ["id", "severity", "title", "evidence", "recommendation"],
+        "required": ["id", "severity", "file", "line", "title", "evidence", "recommendation", "testToProve", "confidence"],
         "additionalProperties": false,
         "properties": {
           "id": { "type": "string" },
           "severity": { "enum": ["blocker", "major", "minor", "nit"] },
-          "file": { "type": "string" },
-          "line": { "type": "integer" },
+          "file": { "type": ["string", "null"] },
+          "line": { "type": ["integer", "null"] },
           "title": { "type": "string" },
           "evidence": { "type": "string" },
           "recommendation": { "type": "string" },
-          "testToProve": { "type": "string" }
+          "testToProve": { "type": ["string", "null"] },
+          "confidence": { "enum": ["confirmed", "likely", "uncertain"] }
         }
       }
````

### C5. P21 output contract

`AK-Core-Master-Prompt.md`, lines 726–727. Current text:

````text
Return JSON matching the provided schema: findings[] with id, severity (blocker|major|minor|nit),
file, line, title, evidence, recommendation, and testToProve (a test that would fail today).
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -724,6 +724,8 @@
 unbounded queries), accessibility (UI), test adequacy (missing edge cases), and adherence to the
 project's AGENTS.md rules.
-Return JSON matching the provided schema: findings[] with id, severity (blocker|major|minor|nit),
-file, line, title, evidence, recommendation, and testToProve (a test that would fail today).
+Return JSON matching the provided schema (schemas/review-findings.schema.json): summary, and
+findings[] with id, severity (blocker|major|minor|nit), file, line, title, evidence, recommendation,
+testToProve (a test that would fail today) and confidence (confirmed|likely|uncertain). Use null for
+file, line or testToProve when they do not apply. Put open questions into summary, not into findings.
 Do not praise. Do not restate the code. If nothing is wrong in an area, say nothing about it.
 ```
````

### C6. P29 output contract path

`AK-Core-Master-Prompt.md`, line 880. Current text:

````text
Return JSON per review-findings.schema.json with testToProve for each blocker.
````

Proposed change:

````diff
--- a/AK-Core-Master-Prompt.md
+++ b/AK-Core-Master-Prompt.md
@@ -878,5 +878,5 @@
 the "what will change" checklist (AK-CORE.md 12.4), access patterns each served by an index (EXPLAIN on ×100 data),
 migration safety (down migrations, dangerous operations, locking), PII classification and encryption.
-Return JSON per review-findings.schema.json with testToProve for each blocker.
+Return JSON per schemas/review-findings.schema.json with testToProve for each blocker.
 ```
 
````

### C7. TRD 7.3 review flow path

`AK-CORE-TRD.md`, line 162. Current text:

````text
  → codex exec --output-schema review-findings.schema.json -o ai/runs/<ts>.json -
````

Proposed change:

````diff
--- a/AK-CORE-TRD.md
+++ b/AK-CORE-TRD.md
@@ -160,5 +160,5 @@
 ```text
 Orchestrator → run-codex-review.sh base scope → git diff → prompt P21 + diff via stdin
-  → codex exec --output-schema review-findings.schema.json -o ai/runs/<ts>.json -
+  → codex exec --output-schema schemas/review-findings.schema.json -o ai/runs/<ts>.json -
   → Orchestrator parses findings → blockers? fix + re-run : record review in gate
 ```
````

## 3. Impact

- Schema: `schemas/review-findings.schema.json` (created in PREP-06 from A.2 exactly; no copy under `tooling/agents/schemas/`). Old outputs without `confidence` no longer validate; there are none stored under `ai/runs/` yet.
- The Cowork schema `docs/handoffs/2026-12-05-cowork/codex-findings.schema.json` stays as a historical hand-off input and is not used by any adapter. Its extra fields (`area`, structured `summary`) are dropped; an `area` can be written into `title` or `evidence`.
- Prompts: P21, P29. Other prompts that ask for "findings JSON" reference P21/the schema indirectly and need no edit.
- Requirements: FR-166, ACC-08 (validation target). No ID changes.
- Files: `AK-CORE.md`, `AK-Core-Master-Prompt.md`, `AK-CORE-TRD.md`.
- CONFLICT-PREP-016 (`ai/prep/CONFLICTS.md`): the shared severity enum `blocker | major | minor | nit | question` (`AK-CORE.md:2753`) vs the findings severity enum without `question` (`:2818`). C4 resolves it in text (questions go to `summary` and `ai/OPEN-QUESTIONS.md`).
- Effort: under 1 hour for the text; the schema file and self-tests are PREP-06.

## 4. Risk and rollback

- Risk: Codex structured output may reject `["string", "null"]` type unions or require other keywords. Mitigation: PREP-06 self-test (a) runs a review against a known-bad fixture with this schema and validates the output; if Codex rejects the schema, the CR is revised before CP-2 closes (Option B below).
- Risk: reviewers overuse `confidence: uncertain`. Mitigation: the dispositions rule stays — every blocker is fixed or proven wrong regardless of confidence.
- Rollback: revert the commit and restore the A.2 schema; adapters pass the schema path, so only the path and file content change.

## 5. Options

| Option | Consequence |
|---|---|
| **A. All nine properties required; `file`, `line`, `testToProve` nullable; schema in `schemas/` (recommended)** | One schema everywhere; matches the owner's PREP-06 field list; robust to strict structured-output modes |
| B. Keep `file`, `line`, `testToProve` optional; add optional `confidence` | Smaller diff; may fail strict structured output (G03 F-09); `confidence` would be optional although the owner's list includes it |
| C. Adopt the Cowork schema (with `area` and object `summary`) | Breaks P21 and A.2 consumers; adds fields no gate uses |

Location sub-options: `schemas/` **(recommended; Appendix A rule "defined once in `schemas/`")** vs `tooling/agents/schemas/` (then the Appendix A rule needs an exception).

## 6. Verification

After applying (and after PREP-06 created the schema file):

```bash
grep -rn "tooling/agents/schemas" AK-CORE*.md AK-Core-Master-*.md       # expect no output
python3 - <<'EOF'                                                       # A.2 parses and has the nine fields
import json
t = open("AK-CORE.md", encoding="utf-8").read()
s = t.index("## A.2 `schemas/review-findings.schema.json`")
b = t.index("```json\n", s) + 8
d = json.loads(t[b:t.index("\n```", b)])
req = d["properties"]["findings"]["items"]["required"]
assert req == ["id","severity","file","line","title","evidence","recommendation","testToProve","confidence"], req
print("A.2 ok")
EOF
cmp <(python3 -c "import json;print(json.dumps(json.load(open('schemas/review-findings.schema.json')),sort_keys=True))") \
    <(python3 -c "import json,re;t=open('AK-CORE.md').read();s=t.index('## A.2');b=t.index('\`\`\`json\n',s)+8;print(json.dumps(json.loads(t[b:t.index('\n\`\`\`',b)]),sort_keys=True))")
node tooling/validators/check-references.mjs --strict-ids
```

Patch check: `tooling/validators/apply-crs.sh` applies this CR in canonical order with plain `git apply` (fix round, 2026-12-07).
