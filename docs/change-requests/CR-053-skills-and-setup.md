# CR-053: One record per skill, seven additions, and the setup of 2.1.0

| Field | Value |
|---|---|
| ID | CR-053 |
| Title | The catalog keeps one record per skill instead of one per ID; seven proposed additions enter the catalog; AK-Core 2.1.0 is built |
| Date | 2026-12-28 |
| Author | Claude Code (agent) |
| Status | PROPOSED. The owner ordered the change with the plan of 2.1.0; the diff below is applied by task T38. The part for protected files is an owner patch of its own (`CR-053-owner.patch`, task T33) |
| Class | scope, spec-text, process |
| Sources | PD-198 to PD-214; [the plan of 2.1.0](../../ai/waves/ak-core-2.1-plan.md) |
| Impacted IDs | catalog 1.4 and 1.5, table of additions in Part 2, Part 3 (36 workflow skills); no requirement ID changes |

## Reason

The catalog names 266 specialist and 36 workflow skills, and asks for one record and one folder for each ID (sections
1.4 and 1.5). The names of the skills are loaded in every turn, and section 1.3 allows at most 12 visible skills. One
folder per ID is therefore not usable. The plan places 249 IDs in 47 skills: the 201 entries of P0 and P1, the seven
additions of P0 and P1, five entries of P2 and P3 that the owner brought forward, and the 36 workflow skills.

The five are `parallax-and-scroll-storytelling` (in `ak-scroll-world`) and, by the change of the owner of 2026-12-28
(PD-209), `gsap-motion-engineering`, `threejs-scene-engineering`, `shader-and-webgl-engineering` and
`3d-performance-optimization` (in the new skill `ak-motion-3d`).

By the addition of the owner of the same day (PD-213), `ak-art-direction` also gets two reference files, one for planning
pictures and one for the order of work of a luxury page, and one full proof page is built before the release. This adds no
skill and no ID: 47 and 249 stay.

By a second addition of that day (PD-214), nobody has to know the name of a skill: "Tool routing" covers every skill that
Claude may open and each tool and subagent that matters, with one working rule above it, here and in copied projects.

## Changes

`docs/spec/AK-CORE-CATALOG.md`: sections 1.4 and 1.5, and the table of additions. The status words of the entries and the
count tables change in the same task (T38), from the result of `coverage.mjs`, not from this text.

```diff
--- a/docs/spec/AK-CORE-CATALOG.md
+++ b/docs/spec/AK-CORE-CATALOG.md
@@ -76,10 +76,13 @@
 
 ## 1.4 Canonical skill record (schema `agent-kit/schemas/skill-registry.schema.json`)
 
+**One record per skill, not per ID (CR-053).** A skill is one folder and may hold many IDs of this catalog. `covers` lists them. Each ID has exactly one place: a skill, a file and a heading. `tooling/skills/map.json` holds the places and `tooling/skills/coverage.mjs` checks them.
+
 ```yaml
 skill:
-  id: postgresql-schema-design        # stable; never renamed (aliases keep history)
-  name: PostgreSQL Schema Design
+  id: ak-database                     # the folder of the skill; stable, never renamed (aliases keep history)
+  covers: [postgresql-schema-design]  # IDs of this catalog that the skill holds; shortened here
+  name: Database
   layer: specialist                   # workflow | specialist | external
   domain: H
   priority: P1
@@ -111,8 +114,7 @@
 
 ```text
 agent-kit/skills/                                   # canonical, host-independent (Agent Skills format)
-├── workflow/<ak-*>/SKILL.md (+ references/ templates/ scripts/ evals/ CHANGELOG.md)
-├── specialist/<A-…>/<skill-id>/SKILL.md
+├── <skill>/SKILL.md (+ references/ templates/ scripts/ evals/)   # one folder per skill; it may hold many IDs
 └── shared/{references,templates,scripts,evals}/
         │  pnpm ak skills:sync  (generator; checksum manifest agent-kit/skills/.sync-manifest.json)
         ├──► .claude/skills/<id>/        (Claude Code)
@@ -630,7 +632,7 @@
 | `design-ops-and-design-governance` | Manages token/component versions, visual approval and brand changes | P1 | Conditional | PLANNED |
 | `data-residency-and-region-architecture` | Data distribution, regions, cross-border transfer risk, residency and regional recovery | P2 | On-demand | PLANNED |
 
-### Proposed additions (not part of the 266; `PROPOSED`)
+### Accepted additions (CR-053; counted beside the 266)
 
 | ID | Domain | Responsibility | Priority | Reason |
 |---|---|---|---|---|
@@ -641,6 +643,11 @@
 | `market-profile-research` | K | Dated, sourced legal/tax/payment research per market with UNVERIFIED markers | P1 | Market profiles eg/sa/ae/eu/uk are in 1.0 (D11) |
 | `test-impact-selection` | L | Which checks a change needs, from the files that it touches | P1 | Rule 4 of CR-046: related tests, not all tests |
 | `review-findings-triage` | L | Reproduce a finding, then fix it, send it to the backlog or close it | P1 | Rule 5 of CR-046: one fix pass, blockers only |
+
+### Proposed additions (not part of the 266; `PROPOSED`)
+
+| ID | Domain | Responsibility | Priority | Reason |
+|---|---|---|---|---|
 | `ak-core-skill-harvest` | A | Turn a method that worked twice into a skill or a rule | P2 | Work in projects should improve the next one (CR-046) |
 | `ak-core-speed-audit` | A | Measure where the time of a batch went and remove the largest cost | P2 | The process had become slower than the work (CR-046) |
 
```

## Impact

- New: `tooling/skills/` (map, coverage check, copies), 30 skills, checked tools, an update package for copies of 2.0.0.
- The 60 entries of P2 and P3 that are left, and two proposed additions of P2, stay in the catalog as they are.
- `CLAUDE.md` and `AGENTS.md` get the routing table and its rule, by the owner patch of T33; a stored test of about 100
  requests shows whether the right skill opens (T46).
- No ID is renamed or removed. No requirement, gate or date of the stages AK0 to AK9 changes.

## Risk and rollback

- An ID could get lost inside a larger skill. `coverage.mjs` fails when an ID has no place or two places.
- A request could open a wrong skill. The test counts it; skills that cost or change something must never open wrongly.
- Rollback: revert the commit of T38. The skills go on working without the catalog text.

## Options

1. **One record per skill with `covers` (recommended, ordered by the owner).** 47 names.
2. One record per ID, as today: 249 names in every turn, against the load limit of section 1.3.
3. A ready skill pack from outside: refused by the owner.

## Verification

- `git apply --check` accepts the diff on the commit `f7c8a270`.
- After T38: `node tooling/skills/coverage.mjs` and `node tooling/validators/check-references.mjs` exit 0.
