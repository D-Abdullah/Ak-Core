---
name: change-request
description: Draft a change request when approved scope, schema, API, design, infrastructure, process or specification text must change, or when a gap/conflict needs a spec edit. Produces a CR file with exact diffs and waits for the owner's decision. Not for applying unapproved changes.
---
# Change request (P20 format)

1. Classify: scope | schema | API | design | infra | process | spec-text.
2. Find impacted requirement IDs, modules, entities, endpoints, pages, tests, plan tasks and dates (cite `file:line`).
3. Write `docs/change-requests/CR-<nnn>-<slug>.md` (or the project's CR location) with:
   - Header: ID, title, date, author (agent), status `PROPOSED`, source (gap/conflict/decision IDs).
   - Location(s); current text (quoted exactly); proposed text as a unified diff; reason; evidence (file:line, URL + date).
   - Impacted IDs; effort and timeline impact; risk and rollback; options with consequences when more than one fix exists.
   - For schema changes: expand/contract plan. For design changes: corrective design prompts.
4. Present the CR list to the owner (ID, title, impact, recommendation) and stop.
5. After the owner's decision, apply exactly the approved diff, re-run reference/link checks, and set status `IMPLEMENTED`.
   Only the owner sets `APPROVED`.
