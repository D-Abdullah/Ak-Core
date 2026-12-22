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

## Round 2: `codex-review-20261222T195216Z-567243.json`, base `18bb381`, commit `ea16292`

6 major, 5 minor. Closed from round 1: PM-01, 04, 05, 09, 11, 12, 14, 15, 16, 17. All new findings accepted.

| Finding | Severity | Answer |
|---|---|---|
| PM-R2-01 a page that says `no` did not stop the word "in full" for the project | major | Fixed: every copy must say `yes`; three numbers are counted |
| PM-R2-02 the project could be finished with an open PWA list | major | Fixed: part L has a pass condition and is part of "finished"; L9 is a blocker; the sample names L2, and L9 is not needed there |
| PM-R2-03 the guide still promised laptop designs to every product | major | Fixed: "for every kind of screen in your product" |
| PM-R2-04 the comparison with the API misses a field that must be sent | major | Fixed: a column of its own in the field list, in part M and in the sample, with the source of the value |
| PM-R2-05 filled-in text counted as an order | major | Fixed: only the fixed wording gives orders; reports describe a strange sentence and do not copy it |
| PM-R2-06 old pictures as proof for files with the new brand | major | Fixed: new checklist copy, and all parts that depend on the picture are answered again |
| PM-R2-07 two answers for A3 in mails | minor | Fixed: `open: gap 2` |
| PM-R2-08 tablet rows for Desktop and Messages | minor | Fixed in the table of profiles; prompts name the sizes of the profile |
| PM-R2-09 the guide has an older rule for CR-038 | minor | Fixed |
| PM-R2-10 search before the old checksum is replaced | minor | Fixed: order changed, the archive is not searched |
| PM-R2-11 no style rule for the comparison sheet | minor | Fixed: neutral, with its own criteria |

**Question of the reviewer:** the sample held Arabic interface text, and `AGENTS.md` rule 10 asks for English. Answered after round 3: the sample now holds the mark `[Arabic text]`. Whether the rule gets an exception is the owner's decision (CONFLICT-PREP-029).

## Round 3: `codex-review-20261222T195815Z-709856.json`, base `ea16292`, commit `2c1afef`

3 major, 1 minor. Closed: seven of the eleven findings of round 2. All new findings accepted.

| Finding | Severity | Answer |
|---|---|---|
| PM-R3-01 a product with several profiles is promised every page on every screen | major | Fixed: each page only for the kinds of screen that it is made for; the guide's README has a rule for mixed products |
| PM-R3-02 the core also refuses the design lines of a page prompt | major | Fixed: two sources of instructions, the fixed wording and the design lines, with the limit of what a design line may decide; everything else stays data |
| PM-R3-03 J2 and J4 could be copied after a change of the brand | major | Fixed the other way round: every row is answered again; only five rows about words and fields may be copied |
| PM-R3-04 a value that another token still uses is no old value | minor | Fixed: values are compared name by name, the search looks only for values that the confirmed theme does not hold |

Question of the reviewer: gap 2 covers mail and push messages. The gap table says so now.

This was the last of the three Codex rounds. The answers to round 3 are checked by a fresh Claude reviewer (below).

## Round 4: fresh Claude reviewer (`independent-reviewer`) on the whole tree, commit `d1dc881`

Result: FAIL, no blocker, 7 major, 8 minor. All accepted. This reviewer had AK Default, `AK-CORE.md` and the R&D decisions in its input, which Codex did not have.

| Finding | Severity | Answer |
|---|---|---|
| PM-C-01 the core still refuses filled lines of the shell, rights, events and PWA parts | major | Fixed: every labelled line counts, with the same limit; free text inside it stays data |
| PM-C-02 the swap test cannot work as written | major | Fixed and tried: block replaced, the template breaks; test brand added, it changes completely |
| PM-C-03 the package lacks the token block, component classes, shell and anchor page | major | Fixed: table "material" with source for each tool; the artifact adapter stops when something is missing |
| PM-C-04 no row proves three styles, the client PDF and the master prompts | major | Fixed: part N, one copy per project; closing question 12 |
| PM-C-05 phone rules against the profiles Admin and Public Site | major | Fixed: the profile wins; row H6 reworded |
| PM-C-06 no mail can pass C1 | major | Fixed in the table of profiles, also for B2 and B3 |
| PM-C-07 shells use the reserved section 00 | major | Fixed: section 90, rule in section 11 |
| PM-C-08 the change of the brand leaves old values in prompts and page map | minor | Fixed |
| PM-C-09 navigation between 768 and 1023 | minor | Fixed in both profiles and in the shell prompt |
| PM-C-10 the digest counted as instructions | minor | Fixed: reference data between marks |
| PM-C-11 wrong source for two kinds of sample data | minor | Fixed |
| PM-C-12 key pages without the owner's approval | minor | Fixed: step 7, row N6 |
| PM-C-13 the sample's style lock had no axes and slots | minor | Fixed |
| PM-C-14 `PermissionPriming` missing in gap 1; Sidebar as Drawer | minor | Fixed |
| PM-C-15 nobody says how three theme files are made | minor | Fixed: build in a copy; tried, the pinned folder keeps its checksums |

Two procedures were run on 2026-12-22 with Node.js 24.23.0 and Chrome 159: the build of AK Default in a copy (unchanged source: all checksums equal; another accent colour: the build passes and `exports/ak-default.css` differs), and the swap test on the template `TemplateAdminList` (three pictures compared by eye, light theme only).

## Round 5: fresh Claude reviewer, only the answers to round 4, commit `03a7d5a`

Result: FAIL, no blocker, 4 major, 6 minor. 11 of the 15 findings of round 4 are closed, 4 were closed in part. All new findings accepted. The procedures were then tried with scripts; scripts and logs are in `ai/prep/evidence/b4/`.

| Finding | Severity | Answer |
|---|---|---|
| D-01 the artifact prompt stops on the first home page | major | Fixed: every page prompt has a line "Material"; "none" is an answer, and a tool stops only for what the line names |
| D-02 fonts are missing in the material and in the recipe | major | Fixed: row, step and rule; a style in a fallback font is not finished |
| D-03 the recipe fails for corners and does not place the motif | major | Fixed: exact edits for each slot. Reproduced: with the values alone the build stops. `sharp`, `soft`, `round` and one complete candidate now build. The reviewer expected `round` to need a change request; without an alias for the two values it builds, and the style lock notes it |
| D-04 the swap test fails correct pages of a `soft` project | major | Fixed: three corner values that no personality uses. Tried with a `soft` theme in four themes |
| D-05 digest and theme path in the Claude Code adapter | minor | Fixed |
| D-06 the list of instruction lines looks complete | minor | Fixed: "every labelled line", with examples |
| D-07 rows without a rule for messages | minor | Fixed: C1, D2, F3 to F5, K2 |
| D-08 N5 and N7 and the candidates | minor | Fixed: they count after the pick; candidates go to the archive; N5 is answered again after a change of the brand |
| D-09 the edited theme source is deleted | minor | Fixed: the slot patch is kept; tried, it gives the same file again |
| D-10 "tried" without stored output | minor | Fixed |

## Round 6: fresh Claude reviewer, only the answers to round 5, commit `f71412e`

Result: FAIL, no blocker, 1 major, 5 minor. Nine findings of round 5 are closed for the artifact tool or in full; the reviewer ran both scripts and got the stored logs. All new findings accepted.

| Finding | Severity | Answer |
|---|---|---|
| E-01 the Claude Code adapter names files that do not exist before the pick | major | Fixed: before the pick, digest, theme and fonts come from the candidate folder in the line "Material", and there is no lock; after the pick that folder moves to `design/brand/` |
| E-02 no step makes the theme of the comparison sheet | minor | Fixed: a fourth folder `sheet`, only the project's colours |
| E-03 the swap test names too few things that stay | minor | Fixed: chart series and `radius-xs` added; tried on `ChartKit` and `Checkbox` |
| E-04 no dialog corner in the log | minor | Fixed: `Dialog` added to script and log |
| E-05 `expressive` also needs the easing of enters | minor | Tried: the build of 1.0.1 refuses it (`easing-decelerate` is never used). The recipe changes the times only, and gap 5 records it for AK Default 2.0 |
| E-06 the line "Material" is missing in template 6 and the sample; one shell only | minor | Fixed |

The reviewer also named, outside the commit, that template 1 has no list of the 16 state words. Added.

## Round 7: the same reviewer as in round 6, only the answers to round 6, commit `c2de6a7`

Result: **PASS**, 3 minor. E-01 to E-06 are closed; both scripts were run again and gave the stored logs, byte for byte. The three are fixed in the next commit; that commit had no further review.

| Finding | Answer |
|---|---|
| F-01 a correction of the picked home page points to a folder that is gone | Fixed in template 6 and in the sentence after it |
| F-02 a mix or a new round has no folder | Fixed: a folder of its own; the move happens after the last pick |
| F-03 rows N5 and N7 do not know the folder `sheet` | Fixed |
