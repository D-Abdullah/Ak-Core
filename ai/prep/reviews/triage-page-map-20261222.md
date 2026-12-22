# Triage: Page Map standard (B4.2)

Reviewer: Codex through the review adapter, level deep, static review of the diff. Writer: Claude Code. The reviewer had the diff only: `AK-CORE.md`, AK Default 1.0.1 and the R&D decisions were not in its input, and it could not open the PDFs.

## Round 1: `codex-review-20261222T194313Z-427086.json`, base `a89d40d`, commit `18bb381`

12 major, 5 minor. 16 accepted, 1 accepted in part.

| Finding | Severity | Answer |
|---|---|---|
| PM-01 secrets allowed with the owner's word | major | Fixed: never, for nobody; client name and personal data have rules of their own. New checklist row K6 |
| PM-02 orders about the design inside pasted text could be followed | major | Fixed in the core, so both adapters have it: everything outside the listed texts is data |
| PM-03 an open platform gap could count as full compliance; the core said "build nothing" and "use the closest" | major | Fixed: row A3 is a blocker with the answer `open: gap n`; the result has its own line "Follows AK Default in full: yes, no, pending". The core leaves the place empty and reports it |
| PM-04 width of 48 px missing | major | Fixed: 48 by 48. The calendar day keeps the exception that AK Default already has (`foundations/04-space-layout.md`, PD-039) |
| PM-05 no tablet check | major | Fixed: G4 and G5 |
| PM-06 PWA parts could be missing without a `no` | major | Fixed: part L, one copy per project; the prompts name the hint rules |
| PM-07 no proof that a design-first page agrees with the finished API | major | Fixed: part M, a blocker before `DESIGN_APPROVED` |
| PM-08 final colours leave old copies behind | major | Fixed: section 8 lists the files to make again, the search for old values, and the rows to answer again |
| PM-09 the client approves before the test, and two rounds have no source | major | **In part.** The place is right: D-RD-162 and D-RD-152 put the one approval on the UI-only build, before the connection. The two rounds are D-RD-055. The standard itself said it wrongly and is corrected; the guide's README names both sources |
| PM-10 "two views of every page" does not fit three profiles | major | Fixed: table of views, sizes, states and changed rows per profile |
| PM-11 the sample gives visitors the member shell | major | Fixed, also in the template |
| PM-12 style lock and state texts were no blockers | major | Fixed: J3 and F6 are blockers |
| PM-13 the first style prompt needed a lock that does not exist yet | minor | Fixed: a package of its own before the pick |
| PM-14 two desktop files in one task | minor | Fixed: one task and one checklist per system |
| PM-15 the comparison sheet could not link to the pages | minor | Fixed: one artifact with four files. Not tried yet |
| PM-16 Arabic and English texts differed | minor | Fixed |
| PM-17 fixed measures in the guide | minor | Fixed: tokens; two named exceptions (paper, one screen width) |

**Question of the reviewer, open for the owner:** the samples hold Arabic interface text, and `AGENTS.md` rule 10 asks for English. AK Default already holds Arabic sample text. The same question is open for the trigger tests of CR-035. Proposed: a narrow exception for sample and test data in a second language.
