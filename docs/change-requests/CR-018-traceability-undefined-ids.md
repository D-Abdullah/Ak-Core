# CR-018 — Traceability: undefined IDs, BR trace, NFR upward traces, FR range

| Field | Value |
|---|---|
| ID | CR-018 |
| Title | Remove undefined IDs from the specification, add BR → CAP/FEAT → SRS trace, add NFR upward traces, fix the FR-044…049 range in the plan |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (AK-PREP PREP-05 drafting subagent) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text (plus a small `process` change to the reference checker) |
| Sources | GAP-017, GAP-030 (FR range); briefs G04 F-03/F-04, G08 F-05; `ai/prep/evidence/check-references-run2.txt`; `ai/prep/REFERENCE-GRAPH.json` |
| Impacted IDs | FR-021, NFR-01…NFR-19, BR-01…BR-15, Part 0.4, plan AK4 DoD |

## 1. Reason

1. **Undefined IDs in `AK-CORE.md`.** `ai/prep/REFERENCE-GRAPH.json` (run 2, 2026-12-07T01:33Z; re-run in this session with the same result) lists 8 unresolved references in `AK-CORE.md`:

   | Location | ID | Context |
   |---|---|---|
   | `AK-CORE.md:1621` | FR-031, FR-032 | `requirementRefs` in the PAGE-CATALOG example (fence opened at `:1603`) |
   | `AK-CORE.md:2515` | FR-031 | prose example of a test name |
   | `AK-CORE.md:2606` | FR-031 | gate-record example scope `FR-031..FR-060` (fence opened at `:2602`) |
   | `AK-CORE.md:2890`, `:2894`, `:2896`, `:2901` | CR-007, FR-088, FR-031, ACC-21 | change-request example A.6 (fence opened at `:2889`) |

   All of them describe a fictional client project (catalog item page, booking, orders), not AK-Core. Defining them in the AK-Core SRS would be wrong (the SRS has no FR-030…039 or FR-086…099 and no ACC-21); deleting them would weaken the examples. The SRS validator (FR-021) and NFR-17 ("0 unresolved references") would fail on them.
2. **Plan range.** `AK-Core-Master-Implementation-Plan.md:219` (AK4 DoD) cites `FR-040…065`, but the SRS defines FR-040…043 and FR-050…065 only (FR-044…049 do not exist; `grep -oE '^\| FR-[0-9]+' AK-CORE-SRS.md`).
3. **No BR → CAP/FEAT trace.** The PRD cites the BRs only as a range (`AK-CORE-PRD.md:11`). A grep for `BR-[0-9]{2}` in SRS/PRD/TRD finds downstream references for BR-01, BR-02, BR-08, BR-11, BR-13 and BR-15 only; BR-03, 04, 05, 06, 07, 09, 10, 12 and 14 (nine rules, including writer ≠ reviewer and evidence) have none. Brief G04 F-03 counted eight; the grep shows nine (BR-10 is also untraced).
4. **NFRs have no upward trace.** `AK-CORE-SRS.md:277–297` has no trace column, while FR-021 requires the validator to fail on any FR/NFR without an upward trace (G04 F-04).

## 2. Changes

| # | File and lines | What changes |
|---|---|---|
| 1 | `AK-CORE.md:132` (end of 0.4 table) | New naming row "Example block": a fence whose info string is followed by `example` holds fictional-project IDs |
| 2 | `AK-CORE.md:1603`, `:2602`, `:2889` | The three fences become `yaml example` / `json example` / `yaml example` (rendering unchanged: renderers use the first word) |
| 3 | `AK-CORE.md:2515` | The prose example uses a real AK-Core requirement: FR-051 (refresh-token reuse) |
| 4 | `tooling/validators/check-references.mjs:74–109` | IDs inside `example` fences are kept in the graph with `example: true` and are not reported as unresolved; all other fences are checked as before (no weakening) |
| 5 | `AK-Core-Master-Implementation-Plan.md:219` | `FR-040…065` → `FR-040…043, FR-050…065` |
| 6 | `AK-CORE-SRS.md:277–297` | NFR table gains a `Trace` column (BG/BR/JRN/FEAT); mapping below |
| 7 | `AK-CORE-PRD.md:169` (after the §7 table) | New §7.1 "Business rule trace" table, BR-01…BR-15 → CAP → FEAT → SRS IDs; three gaps stated, not hidden |
| 8 | `tooling/validators/check-references.mjs` summary; new `tooling/validators/tests/check-references.test.mjs` | Summary prints `exampleReferencesExempted`; `node:test` file covers the exemption (§2.1) |

The NFR and BR mappings are the drafter's proposal from the requirement texts (BRS §2 goals, PRD §7 capabilities, SRS FR/SEC/AIS rows); the owner should check them row by row. Mapping notes: NFR-16 (portability) traces to BR-14 (stack-neutral governance) because no BG covers provider independence; BR-11 is enforced by SEC-02/SEC-04 and the SRS §2.4 constraint; BR-07, BR-10 and BR-14 have no ID-bearing requirement and are marked *gap*.

````diff
diff --git a/AK-CORE.md b/AK-CORE.md
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -132,2 +132,3 @@ When two sources at the same level conflict, the agent stops the affected work a
 | Prompt ID | `MP-*` for building AK-Core, `P00`–`P44` for projects | `P09` |
+| Example block | Fenced block whose info string is followed by the word `example` (opening line e.g. `yaml example`); IDs inside describe a fictional project, are not AK-Core IDs and are not resolved by the reference checker | `json example` |
 
@@ -1602,3 +1603,3 @@ Field names and enums are canonical (`schemas/page-catalog.schema.json`); the va
 
-```yaml
+```yaml example
 catalogVersion: 3
@@ -2514,3 +2515,3 @@ Scorecard criteria before APPROVED: reliability, correctness (evidence preserved
 
-CI check compares: OpenAPI vs controllers; migrations vs entities; PAGE-CATALOG vs routes and exports; `ak.modules.yaml` vs generated config; TRACEABILITY vs requirement IDs in code/tests (tests reference IDs in names, e.g., `it('FR-031: shows sold-out state …')`). Drift fails the PR.
+CI check compares: OpenAPI vs controllers; migrations vs entities; PAGE-CATALOG vs routes and exports; `ak.modules.yaml` vs generated config; TRACEABILITY vs requirement IDs in code/tests (tests reference IDs in names, e.g., `it('FR-051: revokes the token family when a refresh token is reused')`). Drift fails the PR.
 
@@ -2601,3 +2602,3 @@ Any feature outside the approved PRD/SRS needs a change request (P20/P40): reaso
 
-```json
+```json example
 {
@@ -2888,3 +2889,3 @@ adminPages: [ADM-20-01, ADM-20-02, ADM-20-03, ADM-20-04]   # payments list, paym
 
-```yaml
+```yaml example
 id: CR-007
diff --git a/tooling/validators/check-references.mjs b/tooling/validators/check-references.mjs
--- a/tooling/validators/check-references.mjs
+++ b/tooling/validators/check-references.mjs
@@ -73,6 +73,6 @@ for (const rel of files) {
   const lines = fs.readFileSync(path.join(root, rel), 'utf8').split('\n');
-  let inFence = false;
+  let inFence = false; let inExample = false;
   lines.forEach((line, i) => {
     const loc = `${rel}:${i + 1}`;
-    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return; }
+    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; inExample = inFence && /^\s*(```|~~~)\S*\s+example\b/.test(line); return; }
     // Definition sites: first table cell, heading start, or bold label at list/line start.
@@ -86,3 +86,3 @@ for (const rel of files) {
       for (const m of line.matchAll(re)) {
-        if (m[0] === defId || (kind === 'FEAT' && inlineDefs.has(m[0]))) addDef(m[0], loc); else refs.push({ id: m[0], kind, loc });
+        if (m[0] === defId || (kind === 'FEAT' && inlineDefs.has(m[0]))) addDef(m[0], loc); else refs.push({ id: m[0], kind, loc, ...(inExample ? { example: true } : {}) });
       }
@@ -108,3 +108,3 @@ for (const rel of files) {
 
-const unresolved = refs.filter((r) => !defs.has(r.id));
+const unresolved = refs.filter((r) => !r.example && !defs.has(r.id));
 const brokenLinks = links.filter((l) => !l.ok);
diff --git a/AK-Core-Master-Implementation-Plan.md b/AK-Core-Master-Implementation-Plan.md
--- a/AK-Core-Master-Implementation-Plan.md
+++ b/AK-Core-Master-Implementation-Plan.md
@@ -218,3 +218,3 @@ Estimated owner time: about 4 hours.
 | DoR | Data model for each module reviewed before code (P08 per module group) |
-| DoD | Module DoD (`AK-CORE.md` 8.1); 13 core modules `BACKEND-VERIFIED` (8.4); FR-040…065, FR-085, FR-100…107 verified; coverage floors |
+| DoD | Module DoD (`AK-CORE.md` 8.1); 13 core modules `BACKEND-VERIFIED` (8.4); FR-040…043, FR-050…065, FR-085, FR-100…107 verified; coverage floors |
 | Gates / evidence | Module data freeze records; `AK-KERNEL-CORE`; sandbox backend checks |
diff --git a/AK-CORE-SRS.md b/AK-CORE-SRS.md
--- a/AK-CORE-SRS.md
+++ b/AK-CORE-SRS.md
@@ -276,23 +276,23 @@ Module-specific requirements (class: C = core, G = gated):
 
-| ID | ISO 25010 characteristic | Requirement (metric, threshold, method, environment) |
-|---|---|---|
-| NFR-01 | Performance efficiency | `ak init` completes in ≤ 3 min on the reference Linux machine (8 cores, 32 GB) excluding package download; script timing |
-| NFR-02 | Performance efficiency | PR pipeline (affected) ≤ 15 min p50 on GitHub-hosted runners; Actions data |
-| NFR-03 | Performance efficiency | Sandbox API p95 ≤ 200 ms reads and ≤ 400 ms writes at 200 RPS on a 4 vCPU / 8 GB VPS; k6 scenario `kernel-baseline` |
-| NFR-04 | Performance efficiency | Sandbox public web: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, initial JS ≤ 170 KB gzip on a mid-range mobile profile; Lighthouse CI |
-| NFR-05 | Reliability | Restore from backup into an empty environment ≤ 60 min with RPO ≤ 5 min; restore drill |
-| NFR-06 | Reliability | Outbox delivery lag p95 ≤ 5 s under baseline load; metric |
-| NFR-07 | Security | Zero critical/high scanner findings at release; ASVS 5.0 L2 checklist complete for kernel modules |
-| NFR-08 | Security | 100% of routes declare permissions; fitness function |
-| NFR-09 | Interaction capability | Owner reaches a running bootstrapped project following only `readme.md`, the Master Prompt and P07, with zero manual edits to generated config; demonstration |
-| NFR-10 | Interaction capability | All kernel UI passes WCAG 2.2 AA (axe zero critical/serious; keyboard journeys) |
-| NFR-11 | Maintainability | Domain/application coverage ≥ 85% for critical modules; mutation score ≥ 70%; zero dependency cycles |
-| NFR-12 | Maintainability | Every module README ≤ 300 lines and complete per template; inspection |
-| NFR-13 | Flexibility | Enabling/disabling any gated module requires no manual code edits; tested for each gated module |
-| NFR-14 | Compatibility | Workspace builds and tests pass on Node 24 LTS; Node 26 matrix job reported (non-blocking until ADR-0003 review) |
-| NFR-15 | Context efficiency | `CLAUDE.md` < 200 lines; `AGENTS.md` < 250 lines; combined subagent descriptions < 3,000 tokens; session-start output ≤ 40 lines |
-| NFR-16 | Portability | No hard dependency on a single cloud provider; storage, email, SMS, payments and AI behind adapters |
-| NFR-17 | Maintainability | Registry completeness: 266/266 baseline skill IDs present; 0 unresolved references; 0 duplicate IDs; validator report |
-| NFR-18 | Reproducibility | 100% of dependencies, actions, images and local MCP packages pinned by version/digest; 100% of remote MCP servers pinned by URL + tool-schema snapshot hash; 0 occurrences of `latest`; CI check |
-| NFR-19 | Recoverability | After an interrupted session, `ak state --recover` produces a recovery report in ≤ 60 s on the reference machine; no committed work lost (demonstration with a killed session) |
+| ID | ISO 25010 characteristic | Requirement (metric, threshold, method, environment) | Trace |
+|---|---|---|---|
+| NFR-01 | Performance efficiency | `ak init` completes in ≤ 3 min on the reference Linux machine (8 cores, 32 GB) excluding package download; script timing | BG-01, FEAT-11 |
+| NFR-02 | Performance efficiency | PR pipeline (affected) ≤ 15 min p50 on GitHub-hosted runners; Actions data | BG-02, FEAT-39 |
+| NFR-03 | Performance efficiency | Sandbox API p95 ≤ 200 ms reads and ≤ 400 ms writes at 200 RPS on a 4 vCPU / 8 GB VPS; k6 scenario `kernel-baseline` | BG-04, FEAT-17, FEAT-18 |
+| NFR-04 | Performance efficiency | Sandbox public web: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, initial JS ≤ 170 KB gzip on a mid-range mobile profile; Lighthouse CI | BG-05, FEAT-25 |
+| NFR-05 | Reliability | Restore from backup into an empty environment ≤ 60 min with RPO ≤ 5 min; restore drill | BG-04, FEAT-40 |
+| NFR-06 | Reliability | Outbox delivery lag p95 ≤ 5 s under baseline load; metric | BG-04, FEAT-17 |
+| NFR-07 | Security | Zero critical/high scanner findings at release; ASVS 5.0 L2 checklist complete for kernel modules | BG-04, FEAT-36 |
+| NFR-08 | Security | 100% of routes declare permissions; fitness function | BG-04, BR-15, FEAT-09 |
+| NFR-09 | Interaction capability | Owner reaches a running bootstrapped project following only `readme.md`, the Master Prompt and P07, with zero manual edits to generated config; demonstration | BG-01, JRN-01, FEAT-11 |
+| NFR-10 | Interaction capability | All kernel UI passes WCAG 2.2 AA (axe zero critical/serious; keyboard journeys) | BG-05, FEAT-25 |
+| NFR-11 | Maintainability | Domain/application coverage ≥ 85% for critical modules; mutation score ≥ 70%; zero dependency cycles | BG-04, FEAT-34, FEAT-35 |
+| NFR-12 | Maintainability | Every module README ≤ 300 lines and complete per template; inspection | BG-07, FEAT-17, FEAT-18 |
+| NFR-13 | Flexibility | Enabling/disabling any gated module requires no manual code edits; tested for each gated module | BG-02, FEAT-12 |
+| NFR-14 | Compatibility | Workspace builds and tests pass on Node 24 LTS; Node 26 matrix job reported (non-blocking until ADR-0003 review) | BG-01, FEAT-10 |
+| NFR-15 | Context efficiency | `CLAUDE.md` < 200 lines; `AGENTS.md` < 250 lines; combined subagent descriptions < 3,000 tokens; session-start output ≤ 40 lines | BG-06, FEAT-29 |
+| NFR-16 | Portability | No hard dependency on a single cloud provider; storage, email, SMS, payments and AI behind adapters | BR-14, FEAT-17, FEAT-18 |
+| NFR-17 | Maintainability | Registry completeness: 266/266 baseline skill IDs present; 0 unresolved references; 0 duplicate IDs; validator report | BG-09, FEAT-45 |
+| NFR-18 | Reproducibility | 100% of dependencies, actions, images and local MCP packages pinned by version/digest; 100% of remote MCP servers pinned by URL + tool-schema snapshot hash; 0 occurrences of `latest`; CI check | BG-09, BR-13, FEAT-30, FEAT-37 |
+| NFR-19 | Recoverability | After an interrupted session, `ak state --recover` produces a recovery report in ≤ 60 s on the reference machine; no committed work lost (demonstration with a killed session) | BG-06, FEAT-48 |
 
diff --git a/AK-CORE-PRD.md b/AK-CORE-PRD.md
--- a/AK-CORE-PRD.md
+++ b/AK-CORE-PRD.md
@@ -170,2 +170,24 @@ Releases: **R1** = end of AK4 (usable core, ~week 9); **R2** = end of AK5 (compl
 
+### 7.1 Business rule trace (BR → CAP/FEAT → SRS)
+
+Every business rule in `AK-CORE-BRS.md` §7 is enforced by at least one capability. Rows marked *gap* have no ID-bearing SRS requirement yet; they are inspected at `AK-BASELINE` and closed by change request.
+
+| BR | Capability | Features | SRS requirements | Note |
+|---|---|---|---|---|
+| BR-01 | CAP-13 | FEAT-50 | FR-223 | — |
+| BR-02 | CAP-01 | FEAT-01 | FR-028 | — |
+| BR-03 | CAP-09 | FEAT-31 | AIS-01, FR-166 | — |
+| BR-04 | CAP-01, CAP-04 | FEAT-14 | AIS-02, FR-009 | — |
+| BR-05 | CAP-04 | FEAT-14 | FR-009, FR-012 | — |
+| BR-06 | CAP-01 | FEAT-03 | FR-023 | — |
+| BR-07 | CAP-01 | FEAT-02, FEAT-03 | FR-020 | *gap*: the license statement is an inspection item of the Client Proposal template; no dedicated FR |
+| BR-08 | CAP-04, CAP-14 | FEAT-12, FEAT-46 | FR-018, FR-085, FR-172 | — |
+| BR-09 | CAP-12 | FEAT-42 | FR-221 | — |
+| BR-10 | — | — | SRS §9 (unnumbered) | *gap*: needs an ID-bearing requirement |
+| BR-11 | CAP-09 | FEAT-31 | SEC-02, SEC-04 (SRS §2.4 constraint) | — |
+| BR-12 | CAP-01 | FEAT-04 | FR-021 | — |
+| BR-13 | CAP-14 | FEAT-45 | FR-171, NFR-18 | — |
+| BR-14 | — | — | — | *gap* by design: governance rule; verified by inspection of adapter ADRs (`AK-CORE.md` 1.1.1) |
+| BR-15 | CAP-05, CAP-11 | FEAT-17, FEAT-39 | FR-042, FR-201, SEC-03, SEC-07, AIS-05 | — |
+
 ## 8. Feature details and edge cases
````

### 2.1 Exemption count and test (fix round)

The `example` exemption must stay visible: the checker prints the number of exempted references in its summary (`exampleReferencesExempted`), and a `node:test` file proves the three behaviours (IDs in `example` fences are exempt and counted; IDs in ordinary fences and prose are still reported; the flag ends with its fence). This second diff applies after the diff above. Run the test with `node --test 'tooling/validators/tests/*.test.mjs'` (3 tests passed on Node 24.16.0 in a scratch copy with all CRs applied, 2026-12-07).

```diff
diff --git a/tooling/validators/check-references.mjs b/tooling/validators/check-references.mjs
--- a/tooling/validators/check-references.mjs
+++ b/tooling/validators/check-references.mjs
@@ -114,4 +114,5 @@ const graph = {
     files: files.length, links: links.length, brokenLinks: brokenLinks.length,
     idsDefined: defs.size, idReferences: refs.length, unresolvedIdReferences: unresolved.length,
+    exampleReferencesExempted: refs.filter((r) => r.example).length,
     unresolvedIds: [...new Set(unresolved.map((r) => r.id))].length,
     backtickPaths: paths.length, backtickPathsMissing: paths.filter((p) => !p.exists).length,
diff --git a/tooling/validators/tests/check-references.test.mjs b/tooling/validators/tests/check-references.test.mjs
new file mode 100644
--- /dev/null
+++ b/tooling/validators/tests/check-references.test.mjs
@@ -0,0 +1,49 @@
+// Tests for tooling/validators/check-references.mjs (node:test, no dependencies; Node >= 22).
+// Run: node --test 'tooling/validators/tests/*.test.mjs'
+import { test } from 'node:test';
+import assert from 'node:assert/strict';
+import { spawnSync } from 'node:child_process';
+import fs from 'node:fs';
+import os from 'node:os';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+
+const checker = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'check-references.mjs');
+const fence = '```';
+
+const run = (files) => {
+  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-refs-'));
+  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
+  const r = spawnSync(process.execPath, [checker, '--root', dir, '--strict-ids'], { encoding: 'utf8' });
+  fs.rmSync(dir, { recursive: true, force: true });
+  return { status: r.status, summary: JSON.parse(r.stdout.split('\n')[0]), out: r.stdout };
+};
+
+const defined = '| FR-001 | A defined requirement |\n\nSee FR-001.\n';
+
+test('IDs inside example fences are exempt and counted in the summary', () => {
+  const doc = `${defined}\n${fence}yaml example\nrequirementRefs: [FR-031, FR-032]\n${fence}\n\n${fence}json example\n{ "scope": "FR-088" }\n${fence}\n`;
+  const r = run({ 'a.md': doc });
+  assert.equal(r.status, 0, r.out);
+  assert.equal(r.summary.exampleReferencesExempted, 3);
+  assert.equal(r.summary.unresolvedIdReferences, 0);
+  assert.doesNotMatch(r.out, /UNRESOLVED-ID/);
+});
+
+test('IDs in ordinary fences and prose are still reported', () => {
+  const doc = `${defined}\n${fence}yaml\nrequirementRefs: [FR-031]\n${fence}\n\nProse cites FR-099.\n`;
+  const r = run({ 'a.md': doc });
+  assert.equal(r.status, 1);
+  assert.equal(r.summary.exampleReferencesExempted, 0);
+  assert.equal(r.summary.unresolvedIdReferences, 2);
+  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-031/);
+  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-099/);
+});
+
+test('the example flag ends with its fence', () => {
+  const doc = `${defined}\n${fence}yaml example\nx: FR-031\n${fence}\n\nAfter the fence FR-032 is real text.\n`;
+  const r = run({ 'a.md': doc });
+  assert.equal(r.status, 1);
+  assert.equal(r.summary.exampleReferencesExempted, 1);
+  assert.match(r.out, /UNRESOLVED-ID a\.md:\d+ FR-032/);
+});
```

## 3. Impact

- Requirements: FR-021 can now pass on the specification itself (NFRs have upward traces; no unresolved IDs in spec files). NFR-17 ("0 unresolved references") becomes reachable. No requirement text changes.
- Plan: AK4 DoD range only. T4.3 (validators) inherits the `example` fence convention for the traceability validator.
- Prompts: none affected.
- Files: `AK-CORE.md`, `AK-CORE-SRS.md`, `AK-CORE-PRD.md`, `AK-Core-Master-Implementation-Plan.md`, `tooling/validators/check-references.mjs`.
- Effort: 0.5 h to apply and verify; owner review of the two mappings about 20 min.
- Follow-ups (not in this CR): an ID-bearing requirement for BR-10 (for example a new `SEC-09` "real client data never enters development tools or prompts"); BG-02…BG-09 → metric FR/NFR mapping (G04 F-04, second half); BR references inside individual SRS rows (G04 F-03 suggestion) — the PRD §7.1 table makes them optional.
- Ordering: CR-017 option b edits the `NFR-14` row; if both are applied, apply CR-018 first and rebase option b (one line).

## 4. Risk and rollback

- Risk: an author marks a real reference block as `example` to silence the checker. Mitigation: the 0.4 rule defines the term; `example: true` references stay in `REFERENCE-GRAPH.json` and remain visible in review.
- Risk: the proposed trace mappings are judgment calls (ASSUMPTION until owner review).
- Rollback: `git revert` of the applying commit; the checker change is backward compatible (files without `example` fences behave exactly as before).

## 5. Options

| Option | What | Consequence |
|---|---|---|
| **a. Mark example fences + checker support (recommended)** | As in the diff | Examples stay realistic; the checker still resolves every non-example ID; one small code change |
| b. Replace example IDs with placeholders (`<FR-nnn>`) | Edit 7 occurrences, no checker change | Examples lose realism; a placeholder convention is still needed |
| c. Define FR-031, FR-032, FR-088, ACC-21, CR-007 in AK-Core documents | Add rows to the SRS | Wrong: they would be AK-Core requirements about a fictional shop |

For the BR trace: a separate §7.1 table (recommended) versus a new "Rules enforced" column on the 15 long CAP rows of PRD §7 (larger diff, harder to read).

## 6. Verification (after applying)

```sh
tooling/validators/apply-crs.sh 001 002 003 004 005 006 007 008 009 010 011 012 013 014 015 016 017 018   # temp copy, plain git apply
node --test 'tooling/validators/tests/*.test.mjs'                                    # expect 3 pass, 0 fail
node tooling/validators/check-references.mjs | grep -o '"exampleReferencesExempted":[0-9]*'   # count of exempted references
node tooling/validators/check-references.mjs --strict-ids | grep -E 'UNRESOLVED-ID (AK-CORE|AK-Core-)'   # expect no output
grep -c '^| NFR-.* | [A-Z][A-Z]*-[0-9]' AK-CORE-SRS.md                                              # expect 19
grep -c '^| BR-' AK-CORE-PRD.md                                                                      # expect 15
npx --yes markdownlint-cli2@0.24.2 "**/*.md"                                                          # expect no new issues
```

Pre-check run on 2026-12-07 in a scratch copy of `HEAD` (CR-017, CR-018, CR-019, CR-024, CR-025 applied together): `--strict-ids` reported no unresolved ID in any specification file (before: 8 in `AK-CORE.md`); remaining unresolved IDs are in AK-PREP records and hand-off documents (`ai/prep/*`, `docs/handoffs/*`, `design/ak-default/governance/*`), which quote the dangling IDs on purpose. Change-request files under `docs/change-requests/` also quote them.
