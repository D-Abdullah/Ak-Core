# CR-006 — C-04: resolver `version` is the string `"2025.10"`

| Field | Value |
|---|---|
| ID | CR-006 |
| Title | Add a DTCG row to the version snapshot (29.1): resolver `version` is the format string `"2025.10"` |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | PROPOSED |
| Class | spec-text |
| Sources | AK Default C-04 (`design/ak-default/governance/qa-report.md` §5, line 72); CF-DS-05 (path analysis §4); GAP-014; GAP-020 (version matrix, related) |
| Impacted IDs | AK-CORE 29.1; `docs/COMPATIBILITY.md` (T1.3); FR-120 (pipeline must not rewrite the field) |

## 1. Reason

- AK Default C-04 (`qa-report.md:72`, "Applied since Batch 0"): the resolver `version` is the string `2025.10`, not a date. C-04 targets "29.1 (resolver note)", but 29.1 has no design-token row today (`AK-CORE.md:2690–2704`, checked 2026-12-07), so the note needs a new row.
- Evidence: `design/ak-default/exports/dtcg/ak-default.resolver.json` has `"$schema": "https://www.designtokens.org/schemas/2025.10/resolver.json"` and `"version": "2025.10"`; brief G11 (`ai/prep/briefs/G11-design-system.md:55`): the field is written by `build.ts:524`, is the DTCG format version and must not be renumbered with releases.
- Risk addressed: the D-08 renumbering (DS 1.0.0, older 0.x) and every future release bump could be applied to this field by mistake; a date-like string also invites "fixing".
- External fact status: DTCG format version 2025.10 — PARTIALLY_VERIFIED (repository evidence only; the designtokens.org specification was not fetched for this CR). The new row says so and asks for the link at T1.3.

## 2. Changes

Zero-context hunk against branch `agent/claude/ak-prep`; apply with `git apply --unidiff-zero`. New table row after `AK-CORE.md:2704` (the Codex CLI row, unchanged anchor).

Current text of the anchor (exact): `| Codex CLI | Current | PARTIALLY_VERIFIED: \`codex exec\` flags per Part 23.3 |`

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -2704,1 +2704,2 @@
-| Codex CLI | Current | PARTIALLY_VERIFIED: `codex exec` flags per Part 23.3 |
+| Codex CLI | Current | PARTIALLY_VERIFIED: `codex exec` flags per Part 23.3 |
+| Design tokens (DTCG) | Format 2025.10. The resolver field `version` is the string `"2025.10"`: the DTCG format version, not a date and not the design-system version; release builds never renumber it | PARTIALLY_VERIFIED: `$schema` `https://www.designtokens.org/schemas/2025.10/resolver.json` in `design/ak-default/exports/dtcg/ak-default.resolver.json`; confirm with a source link in `docs/COMPATIBILITY.md` at T1.3 |
````

## 3. Impact

- AK-CORE 29.1 (one row). The Codex CLI row itself is stale (GAP-007/GAP-020) and is changed by CR-010/CR-017; this hunk only uses it as an anchor. If CR-010/CR-017 rewrite that row first, re-anchor this row on the new text (the inserted line itself is unchanged).
- T1.3: `docs/COMPATIBILITY.md` gets a DTCG entry with a source link and date.
- Effort: 5 minutes.

## 4. Risk and rollback

- Risk: very low.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. New 29.1 row (this CR) — recommended** | The format version is pinned and verified like every other dependency |
| B. Note in 14.4 only | 14.4 is about token structure; versions belong in 29.1 and `docs/COMPATIBILITY.md` (Part 29 rule) |

## 6. Verification

```bash
f=$(mktemp); awk '/^````diff$/{f=1;next}/^````$/{f=0}f' docs/change-requests/CR-006-c04-resolver-version.md > "$f"
git apply --unidiff-zero --check "$f"          # before applying
grep -n '^| Design tokens (DTCG)' AK-CORE.md     # after: one row in 29.1
grep -o '"version": *"[^"]*"' design/ak-default/exports/dtcg/ak-default.resolver.json   # "2025.10"
```

## 7. Note on C-05

`qa-report.md` §5 does contain C-05 (line 73): "ADR-0011/0013 (tooling) — No AK-CORE change needed: the generator is now TypeScript (`source/build.ts`, Node 22, no dependencies)", status Closed. No CR is drafted for it. The Node 22 vs Node 24 baseline difference it implies is CF-DS-06 (CR-009).
