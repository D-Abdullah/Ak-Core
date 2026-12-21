# Triage: AK Default 1.0.1, review round 3, build gates, QA runner and tools

Date: 2026-12-20. Reviewed commit: `a5e0757`. Round 3 gave 71 findings (duplicates counted): 64 from Codex, 5 from the design audit, 2 from the
technical audit. 32 concern the product; they are in `triage-ak-default-1.0.1-r3-product.md` and `...-r3-platforms.md`. This file lists the other **39**.

They say that a check could miss a fault, or that a tool is not strict enough. None names a fault of the released product. Nobody has verified
them one by one yet, so the severity is the reviewer's. Status of all: **OPEN**.

Round 3 was the last round. PD-031 says: stop and ask. **The owner decided on 2026-12-22 (PD-037):** they are listed in `ai/prep/PROBLEM-REGISTER.md`, section 4.2, as
PRB-DS-214 to PRB-DS-252 (the order of this table) and close before the gate of 2.0.

| ID | Severity (reviewer) | Finding | Place | Note |
|---|---|---|---|---|
| P21-05 | major | The claimed CSS-to-DTCG equivalence check covers only light and default density | `design/ak-default/source/build.ts:682` | same as R3-A02 |
| P21-06 | major | Non-hex categorical colours can silently bypass the CVD separation gate | `design/ak-default/source/checks.ts:156` |  |
| P21-07 | major | An active control can use disabled text without failing the CSS contrast gate | `design/ak-default/source/checks.ts:131` |  |
| P21-08 | major | The high-contrast gate permits text below the README's 7:1 floor | `design/ak-default/source/checks.ts:85` |  |
| P21-09 | major | DTCG validation accepts malformed colour and easing values | `design/ak-default/source/checks.ts:572` |  |
| P21-10 | major | The resolver gate ignores its required format version | `design/ak-default/source/checks.ts:602` |  |
| P21-11 | major | Zero-width token references count as visible focus indicators | `design/ak-default/source/checks.ts:241` |  |
| P21-12 | major | An ancestor :dir(rtl) rule falsely satisfies the mirroring gate | `design/ak-default/source/checks.ts:383` |  |
| P21-13 | major | Copy-exception counts collapse distinct controls on the same source line | `design/ak-default/source/checks.ts:519` | same as R3-A04 |
| P21-14 | major | Four shipped foundation previews bypass the glossary copy gate | `design/ak-default/source/build.ts:397` |  |
| P21-15 | major | Common booking CTAs escape the restored reserve denylist | `design/ak-default/source/checks.ts:438` |  |
| P21-16 | major | The approval gate verifies self-consistency without authenticating the approval record | `design/ak-default/source/checks.ts:546` |  |
| P2-QA-02 | major | Full-sized targets bypass hit-testing and can conceal overlapping hit areas | `design/ak-default/qa/run.ts:242` | same as R3-B-03 |
| P2-QA-03 | major | The focus gate accepts tiny or unrelated paint changes as a valid focus indicator | `design/ak-default/qa/run.ts:525` |  |
| P2-QA-04 | major | Frozen-column coverage can succeed using a hidden row | `design/ak-default/qa/run.ts:408` |  |
| P2-QA-05 | major | Reflow detection misses content displaced beyond the viewport's start edge | `design/ak-default/qa/run.ts:556` |  |
| P2-QA-06 | major | One Arabic label can satisfy the entire bilingual component gate | `design/ak-default/qa/run.ts:551` |  |
| P2-QA-07 | major | Visible aria-hidden text escapes hover and pressed contrast checks | `design/ak-default/qa/run.ts:343` |  |
| P2-QA-08 | major | Touch and APP target checks accept dimensions below their hard minimum | `design/ak-default/qa/run.ts:286` |  |
| R3-A01 | major | The proof can modify files outside its temporary directory | `ai/prep/evidence/ds-1.0.1/r1-source/tools-proof.sh:27` |  |
| R3-A02 | major | The value comparison still misses incorrect dark and nondefault density exports | `design/ak-default/source/build.ts:683` |  |
| R3-A03 | major | The new DTCG type checks weaken recursive invalid-value detection | `design/ak-default/source/checks.ts:572` |  |
| R3-A04 | major | Identical split labels on one line evade copy-exception counts and regions | `design/ak-default/source/checks.ts:519` |  |
| R3-A05 | major | Individually drawing focus rules can cancel every visible cue | `design/ak-default/source/checks.ts:252` |  |
| R3-A06 | major | A CSS variable fallback bypasses the new contrast check | `design/ak-default/source/checks.ts:129` |  |
| R3-A08 | major | The checksum gate can accept a stale staged manifest | `tooling/validators/ds-checksums.sh:24` |  |
| R3-A09 | minor | RTL expression normalization loses denominator grouping | `design/ak-default/source/checks.ts:267` |  |
| R3-A10 | minor | HTML comment stripping hides active CSS inside style elements | `design/ak-default/source/checks.ts:653` |  |
| R3-A11 | minor | Expo coverage checks the key registry instead of the emitted token map | `design/ak-default/source/build.ts:667` |  |
| R3-A13 | minor | The candidate can supply instructions to its own independent reviewer | `tooling/validators/ds-codex-audit.sh:15` |  |
| R3-B-03 | major | Full-size controls bypass expanded hit-area overlap checks | `design/ak-default/qa/run.ts:242` |  |
| R3-B-04 | major | A scrollable axis prevents measurement of clipping on the other axis | `design/ak-default/qa/run.ts:238` |  |
| R3-B-05 | major | Old runners with findings are counted as having missed faults | `design/ak-default/qa/negative.test.ts:157` |  |
| R3-B-06 | major | The tracked-file safety check does not cover every direct source read | `ai/prep/evidence/ds-1.0.1/negative-tests/run-negative-tests.sh:48` |  |
| R3-B-07 | major | Contrast exception validation accepts a wildcard alternative | `design/ak-default/qa/run.ts:66` |  |
| R3-B-08 | major | Frozen-column coverage counts sticky cells that cannot stick horizontally | `design/ak-default/qa/run.ts:410` |  |
| R3-B-09 | major | A fully transparent Arabic panel passes the RTL rendering check | `design/ak-default/qa/run.ts:543` |  |
| R3-B-10 | major | An invisible SVG stroke can hide a failing icon fill | `design/ak-default/qa/run.ts:352` |  |
| R3-B-11 | minor | Focused visibility probes accept completely clipped text | `ai/prep/evidence/ds-1.0.1/focused-qa/slider-plurals.mjs:17` |  |

Full text of each finding: `P2-*` and `P21-*` in `ai/prep/evidence/ds-1.0.1/round-3/codex/`, `R3-A*` and `R3-B*` in `ai/prep/reviews/codex-review-20261220T132347Z-3011824.json` and
`ai/prep/reviews/codex-review-20261220T132348Z-3012515.json`.

## Runs on `a5e0757`

| Run | Result |
|---|---|
| Full gate (`round-3/SUMMARY.txt`) | `DRAFT-PASS`: every step passes, 112 cards, 0 findings. A draft because Node was 24.16.0 and `.nvmrc` pins 24.23.0 |
| Negative tests (`round-3/negative-tests/`) | `FAIL`: one of 85 runner cases, P2-13b. The runner reported the fault; the case still expected the width of the card before it was corrected. Every other line passes. The case is corrected together with the product fixes |
