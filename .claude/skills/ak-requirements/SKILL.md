---
name: ak-requirements
description: Turns what the client and the owner want into requirements exact enough to build and test from, as BRS, PRD and SRS. Use for "write the requirements", "write the BRS", "PRD", "SRS", "business rules", "acceptance criteria", "user stories", "what is still unclear", "what goes into the first release", "the client now wants one more thing". The same requests in Arabic count. Not for the first talk or the proposal (ak-product), not for market facts (ak-research), not for the list of pages (ak-page-map), not for the plan (ak-plan), not for technical decisions (ak-architecture), and not for the layout of a document (ak-default-documents).
---
# ak-requirements: two builders must build the same thing

Read first: the intake (its market facts keep source, date and state of confirmation) and client file, received files, `docs/15-plan/DECISIONS.md`. Never ask what is written there. Start a document with `node scripts/docs/new.mjs document brs` (or `prd`, `srs`); its form is `docs/standards/02-brs.md`, `03-prd.md`, `04-srs.md`, its layout `ak-default-documents`.

A conclusion on law, tax or personal data stays `waiting for a professional`, in a rule or a row too (skill `ak-research`, "ak-core-research-guard").

**A Lite project has no BRS or SRS** (`docs/standards/README.md`, section 6): a business rule is a line "Rules" in its `FEAT` row of the PRD, a requirement and its `ACC-NN` cases are that `FEAT` row itself, and a measurable requirement that differs from the default is a line under "Quality goals" of the TRD, with its `ACC` case in the `FEAT` row.

## requirements-elicitation: ask what changes the build

Ask when two answers give a different screen, table, permission, bill or text. A sentence such as "staff manage the bookings" answers none of these:

| Subject | Ask |
|---|---|
| Permissions | Per action and role: own records or everyone's? Who may undo it? What does the other one see, and is told? What does a visitor see? |
| Data | Which personal fields and why, who sees them, how long, what deleting does to old records? One business, or several that must not see each other? |
| Money | Who pays whom and when? Deposit, refund, part refund, fee, currency, rounding, failed or double payment? |
| Time | Which zone and day? The last moment that is still allowed? |
| Languages | Which texts does the business type itself, in both languages or one, and what shows when one is missing? In which language does a message go out? |
| Collisions | The same request twice? Two people at once? |

- Ask them in one go, grouped, multiple choice, the recommended option first. A recommendation is not an answer: until one comes, the point is `- open: all <question>` under "Open questions" in `DECISIONS.md`, and no `Must` row hides it.
- **A contradiction stays visible:** both statements, who said each and when, then the question.

## ak-docs-brs, business-rules-modeling: the rules of the business

- One `BR` per rule, with the lines of section 4 of the BRS standard. With money, booking or lending, write the rules first.
- The test for each sentence: give it to two builders in your head. "Cancel up to 24 hours before" leaves open: exactly 24 hours, by which clock, staff too, the deposit, a booking made 3 hours ahead. Each gap becomes a question or a line with the last allowed and the first forbidden case.
- Look for two rules that meet in one case and answer differently (BR5).

## ak-docs-prd, prd-authoring, user-story-mapping: the product

- Map each user's journey from start to result (`JRN`), with what fails at each step. Cut releases across the journeys, never by layer: the first release is the thinnest journey that a person can finish.
- Each feature says what it does **not** include; readers assume what is not said.
- A story a client told is a `JRN` or `FEAT` with its source, not a new rule.

## ak-docs-srs, acceptance-criteria: what a test can prove

- **A number replaces the word.** For "fast", "easy", "secure", "many": ask what happens today and when it becomes a complaint; then write metric, threshold, how measured, where, with how much data. No number from the client: a proposed one, marked `proposed`, with its open question. Never as their wish.
- Each `Must` row has a good, a failing and, where roles matter, a forbidden case in Given, When, Then: another user's record, and another tenant's when there are several.
- **The tools read a row only when the line starts with the ID** (`| FR-001 |`, a heading or a list item). An ID in running text is not defined. An `ACC` line names its `FR`, so tests are found.

## requirements-prioritization, scope-control: what is in, and what arrives later

- `Must@R1` only when without it a goal fails or a law or rule is broken. All `Must`: show the owner what to drop first. Priority is the owner's; you propose.
- **A later wish is never edited silently into a document**, however small. Write it down as `docs/01-client/README.md`, "The client asks for something new", says (`scripts/report/notes.mjs`, kind `wish`), with its effect on size and order. The owner decides.
- A change to an approved requirement goes through the skill `change-request`. The ID stays; a dropped row is marked `retired`, never reused.

## Languages of the files

Documents are English. The client's own words in `docs/01-client/NEW-WISHES.md` or a `CLIENT-NOTES.md` may be Arabic. An Arabic term in another document, such as a glossary, fails `node tooling/validators/check-language.mjs`: add that one file, with its reason, to `tooling/validators/check-language.allow.json` and name it in the pull request. Never translate the client's words to pass the check.

## Check

```bash
node scripts/docs/check.mjs
node scripts/docs/trace.mjs    # not in a Lite project
node tooling/validators/check-language.mjs
```

Lite: `trace.mjs` reads `docs/04-requirements/` only, so check by hand. List the IDs with the command below, then answer both ways: has each `FEAT` row an `ACC` case, and does each `ACC` case stand in a `FEAT` row? Name every gap; do not copy rows into an SRS folder to please the script.

```bash
grep -nE '(FEAT|ACC)-[0-9]+' docs/03-product/PRD.md
```

Then the checklist of the document's standard, answered by a reviewer that did not write it (`ak-review`). Sign-off stays empty: only the owner approves. Next: `ak-page-map`.
