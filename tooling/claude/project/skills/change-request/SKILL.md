---
name: change-request
description: Use when something already approved must change - scope, a requirement, the database design, an API, a page design, infrastructure or a written rule - or when two approved sources disagree and one must be edited. Writes the change with its effect and exact new text, and waits for the owner. Also "change request", "change control", "the client changed their mind about an approved rule". The same requests in Arabic count. Not for applying an unapproved change, not for a first version of a document (ak-requirements), not for planning (ak-plan).
---
# Change an approved thing

Nothing approved is edited silently. A change is written, the owner decides, then it is applied exactly.

## change-control

Where the project has its own place or form for change requests (its `AGENTS.md`, `CLAUDE.md` or docs say so), use that. A project made from the template has this:

| What changed | Where it goes |
|---|---|
| A new wish of the client | The heading "The client asks for something new" in `docs/01-client/README.md`; follow it, not the steps below |
| Any other change of something approved | `docs/15-plan/DECISIONS.md`, under "Decisions and changes", one section `### CR-<nnn> <title>` (next free number, three digits) |
| A choice of technique behind it | An ADR: `node scripts/docs/new.mjs adr "<title>"` |

## Write it

1. Say what kind it is (scope, data, API, design, infrastructure, process, text) and why, with the source: the message, the conflict or the finding.
2. Find what it touches: requirement IDs, modules, tables, endpoints, pages, tests, tasks, dates. Search for each ID (`git grep -n <ID>`); cite file and line.
3. The section holds: date, `status: proposed`, current text quoted exactly, proposed text, effect on size, order and money, risk, how to go back, and the options with their consequences when there is more than one fix, the recommended first.
4. A change to the database is written in two steps that can each be released alone: add the new, move the data, only later remove the old (skill `ak-database`). A change to a design names the new design prompt or page.
5. While the owner has not answered, add one line `- open: <task or phase, or all> <question>` under "Open questions": it keeps the plan from going on.
6. Show the owner: ID, title, effect, your recommendation. Stop.

## After the answer

There are three ends, and only the last changes anything approved. The session that got the message from the owner writes the record; a subagent or a task branch never writes an answer (`docs/15-plan/DECISIONS.md` has the same rule for approvals).

**No clear answer** (silence, half an answer, "let me think"): `status: proposed` and the `- open:` line stay, nothing is applied. Ask again.

**Refused:** write `status: refused`, the date and, in English, what the owner said and why. Remove the `- open:` line. Nothing is applied and the approved text stays as it is. Stop.

**Approved:** only from words that the owner really wrote. An agent never writes an approval that nobody gave. A yes to one part: cut the proposed text to that part, and only that is approved, in the owner's words; the rest becomes a change request of its own and stays open.

1. Write `status: approved`, the date and the owner's words in English (say so when you translated them). Do not write a `- approved:` line: the plan check takes that line only for the master plan, a round, a phase, a feature or a draft, so the yes to a change request stands in its section.
2. Apply exactly the approved text, nothing more. A dropped requirement keeps its ID with the status `retired`; the ID is never used again.
3. Remove the `- open:` line, then run the checks: `node scripts/docs/check.mjs` and `node scripts/docs/trace.mjs`. In a project made from the template the plan too: `node scripts/plan/check.mjs`.
4. Only after the checks passed, set `status: applied` and name the commit. A failed check: it stays `approved`, and you report what failed.

The requirements themselves are written with `ak-requirements`, the plan is changed with `ak-plan`, the code follows with `ak-slice`.

## Checks

- Every touched ID is in the section, and no approved text changed before the answer.
- The owner is the only approver; an agent never writes the yes for them.
