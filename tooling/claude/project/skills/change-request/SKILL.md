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

1. Write what the owner said, in their words, with the date, into the section: `status: approved` or `status: refused`. Silence or a half answer is not a yes. An approval of the plan stays in its own form under "Approvals"; do not write `- approved:` for a change request, the plan check refuses an unknown name.
2. Apply exactly the approved text, nothing more. A dropped requirement keeps its ID with the status `retired`; the ID is never used again.
3. Remove the `- open:` line, then run the checks: `node scripts/docs/check.mjs` and `node scripts/docs/trace.mjs`. In a project made from the template the plan too: `node scripts/plan/check.mjs`. Then set `status: applied` and name the commit.

The requirements themselves are written with `ak-requirements`, the plan is changed with `ak-plan`, the code follows with `ak-slice`.

## Checks

- Every touched ID is in the section, and no approved text changed before the answer.
- The owner is the only approver; an agent never writes the yes for them.
