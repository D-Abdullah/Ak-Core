# CR-006 — C-04: resolver `version` is the string `"2025.10"`

| Field | Value |
|---|---|
| ID | CR-006 |
| Title | DTCG row in the canonical version matrix (TRD §20, applied by CR-017): resolver `version` is the format string `"2025.10"` |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | IMPLEMENTED (owner decision CP-2, 2026-12-08: approved with recommended options; applied by `tooling/validators/apply-crs.sh --in-place`) |
| Class | spec-text |
| Sources | AK Default C-04 (`design/ak-default/governance/qa-report.md` §5, line 72); CF-DS-05 (path analysis §4); GAP-014; GAP-020 (version matrix, related) |
| Impacted IDs | `AK-CORE-TRD.md` §20 (via CR-017); `docs/COMPATIBILITY.md` (T1.3); FR-120 (pipeline must not rewrite the field) |

## 1. Reason

- AK Default C-04 (`qa-report.md:72`, "Applied since Batch 0"): the resolver `version` is the string `2025.10`, not a date. C-04 targets "29.1 (resolver note)", but 29.1 has no design-token row today (`AK-CORE.md:2690–2704`, checked 2026-12-07), so the note needs a new row (placed in the canonical matrix, see §2).
- Evidence: `design/ak-default/exports/dtcg/ak-default.resolver.json` has `"$schema": "https://www.designtokens.org/schemas/2025.10/resolver.json"` and `"version": "2025.10"`; brief G11 (`ai/prep/briefs/G11-design-system.md:55`): the field is written by `build.ts:524`, is the DTCG format version and must not be renumbered with releases.
- Risk addressed: the D-08 renumbering (DS 1.0.0, older 0.x) and every future release bump could be applied to this field by mistake; a date-like string also invites "fixing".
- External fact status: DTCG format version 2025.10 — PARTIALLY_VERIFIED (repository evidence only; the designtokens.org specification was not fetched for this CR). The new row says so and asks for the link at T1.3.

## 2. Changes

**No diff in this CR.** The first draft added a "Design tokens (DTCG)" row to the 29.1 table, but CR-017 (applied later in the canonical order) removes that table and makes `AK-CORE-TRD.md` §20 the only version matrix (CONFLICT-PREP-021). The 29.1 hunk is therefore dropped here, and the DTCG row moves into CR-017's TRD §20 matrix with this wording:

````text
| Design tokens (DTCG) | Format 2025.10. The resolver field `version` is the string `"2025.10"`: the DTCG format version, not a date and not the design-system version; release builds never renumber it | PARTIALLY_VERIFIED: `$schema` `https://www.designtokens.org/schemas/2025.10/resolver.json` in `design/ak-default/exports/dtcg/ak-default.resolver.json`; confirm with a source link in `docs/COMPATIBILITY.md` at T1.3 |
````

Approving CR-006 approves the content of that row; the row itself is applied by CR-017. If CR-017 is rejected at CP-2, CR-006 is re-issued with a 29.1 hunk written against the tree at that time.

## 3. Impact

- `AK-CORE-TRD.md` §20 (one row, carried by CR-017). No direct edit of AK-CORE 29.1.
- T1.3: `docs/COMPATIBILITY.md` gets a DTCG entry with a source link and date.
- Effort: 5 minutes.

## 4. Risk and rollback

- Risk: very low.
- Rollback: the row is part of CR-017's TRD §20 diff; reverse that diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. New row in the canonical matrix TRD §20 (applied by CR-017) — recommended** | The format version is pinned and verified like every other dependency |
| B. Note in 14.4 only | 14.4 is about token structure; versions belong in the version matrix and `docs/COMPATIBILITY.md` (Part 29 rule) |

## 6. Verification

```bash
tooling/validators/apply-crs.sh   # all CRs in canonical order, in a temp copy; CR-017 carries the row
grep -n '^| Design tokens (DTCG)' AK-CORE-TRD.md   # after CR-017 is applied: one row in §20
grep -o '"version": *"[^"]*"' design/ak-default/exports/dtcg/ak-default.resolver.json   # "2025.10"
```

## 7. Note on C-05

`qa-report.md` §5 does contain C-05 (line 73): "ADR-0011/0013 (tooling) — No AK-CORE change needed: the generator is now TypeScript (`source/build.ts`, Node 22, no dependencies)", status Closed. No CR is drafted for it. The Node 22 vs Node 24 baseline difference it implies is CF-DS-06 (CR-009).
