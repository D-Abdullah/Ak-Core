# Document standards

| Field | Value |
|---|---|
| Status | `PROPOSED`. Plan task B4.1, brought forward by the owner on 2026-12-22 (change request CR-037). In force only after change request CR-RD-14 puts it into the specification |
| Version | 0.1.0, 2026-12-22 |
| Owner | The owner approves; the Orchestrator keeps the files |
| Reader | Whoever writes or reviews a project document, person or agent |

One standard and one filled sample for each document that a project starts from.

| # | Document | Question it answers | Standard | Sample |
|---|---|---|---|---|
| 1 | Client file | What do we get, when, and what does it cost to run? | [01-client-file.md](01-client-file.md) | [sample](samples/01-client-file.sample.md) |
| 2 | BRS | Which business results and rules must hold? | [02-brs.md](02-brs.md) | [sample](samples/02-brs.sample.md) |
| 3 | PRD | Which product gives those results? | [03-prd.md](03-prd.md) | [sample](samples/03-prd.sample.md) |
| 4 | SRS | What must the software do, so that a test can prove it? | [04-srs.md](04-srs.md) | [sample](samples/04-srs.sample.md) |
| 5 | TRD | How is it built and run? | [05-trd.md](05-trd.md) | [sample](samples/05-trd.sample.md) |
| 6 | ADR | Why was this option chosen? | [06-adr.md](06-adr.md) | [sample](samples/06-adr.sample.md) |
| 7 | System design | Which parts are there, and how do they work together? | [07-system-design.md](07-system-design.md) | inside the standard |
| 8 | Architecture | How is the code divided, and what may depend on what? | [08-architecture.md](08-architecture.md) | inside the standard |
| 9 | Implementation plan | What is built in which order, and how is each step checked? | [09-implementation-plan.md](09-implementation-plan.md) | inside the standard |
| 10 | Plan | What does a person or agent who was not in the conversation do next, and how is it checked? | [10-plan.md](10-plan.md) | [sample](../../tooling/claude/project/skills/ak-plan/sample-plan.md) |
| 11 | Logs and traces | How is a fault found from the logs? | [11-logs-and-traces.md](11-logs-and-traces.md) | inside the standard |
| 12 | System patterns | What must hold in a large and sensitive system, before and after its first real data? | [12-system-patterns.md](12-system-patterns.md) | the sample application of the copy |
| 13 | Code | Can a developer who is new to the code understand it without asking? | [13-code.md](13-code.md) | inside the standard |

The Page Map standard (task B4.2) is a separate piece of work under `docs/standards/page-map/`. How a quiet skill gets opened, with the tests behind it, stands in [skills-loading.md](skills-loading.md); it is a test record and no document standard.

## 1. What these files add

Three sources already exist. They are cited here, not copied:

| Source | Owns |
|---|---|
| `AK-CORE.md` Part 5, 7.3, D.1 | The section skeletons and the writing rules. It wins where this folder differs, until CR-RD-14 is approved |
| `design/ak-default/foundations/11-document-standards.md` | Statuses, claim labels, writing patterns, page layout, sign-off block |
| The R&D decision registers under `docs/research/` | The decisions `D-RD-nnn` that change the skeletons. They are `PROPOSED` too |

New here: what each section must contain, when it is finished, which IDs a document must hold, a checklist a reviewer can answer with yes or no, and a filled sample.

## 2. Rules for every document

1. **Decision brief first.** The first page says what was decided, what differs from the kernel defaults, the risks and what is still open. At most one page. A reader who stops there knows enough to decide.
2. **Trace up in the row itself.** Every ID names its parent ID. A document cites the ID of the document above it and does not copy its text.
3. **Exact edges.** Every limit says what happens at the limit, one below and one above. Every period says its first and last day and its time zone.
4. **No silent defaults.** An open point is a row with an owner and a date. A choice made by an agent is marked "proposed" until the owner has answered (D-RD-085).
5. **IDs are never used again.** A dropped row keeps its ID with the status `retired`. A split creates new IDs that name the old one.
6. **One word for one thing.** The glossary starts in the BRS. Other documents use its words.

In the client file the one-page summary is the decision brief.

## 3. IDs and small rules that the specification leaves open

CONFLICT-PREP-024 lists six points where the specification disagrees with itself. The owner sent them to this task (`ai/prep/evidence/a2/decision-sheet.md`, entry 16.4). Proposed answers:

| # | Point | Proposed rule |
|---|---|---|
| 1 | IDs of assumptions and risks | A project BRS owns `AS-NN` for assumptions. Risks are `RISK-NNN` in every document. `RK-NN` stays only in the BRS of AK-Core itself |
| 2 | Priority | `Must@R1`, `Should@R1`, `Could@R2`, `Won't@R1`. `Must@1.0` stays only in the SRS of AK-Core itself |
| 3 | Status of a document | The five words of a requirement: `draft`, `reviewed`, `approved`, `changed`, `retired`. `PROPOSED` is a word for change requests, research, and standards that wait for one |
| 4 | Claim labels | The five of foundation 11, `ASSUMPTION` included |
| 5 | Change requests and BRD | `CR-NNN`. A BRD is written as a BRS |
| 6 | Fields of a requirement row | All fields of `AK-CORE.md` 5.2, always, plus the verification method |

Three kinds of ID are used here that the specification does not define fully:

| ID | Meaning | Owned by |
|---|---|---|
| `CP-NN` | A commitment in the client file. The prefix exists in `AK-CORE.md` 5.1, the width does not | Client file |
| `OQ-NN` | Open question with owner and date | The document that asks it |
| `ERR-<AREA>-<REASON>` | One error the user or a client program can get | SRS |

Digits in a project: three for `FR`, `RISK` and `CR`, four for `ADR`, two for the others that end in a number. `ERR` has no number. IDs of the kernel and of outside sources (`K10`, `D-RD-…`, ticket numbers) keep their own form.

## 4. Closing check, the same for every document

A document is ready for the owner when every line is "yes".

| Check | Question |
|---|---|
| C1 | Is the decision brief there, on one page or less? |
| C2 | Is every ID unique, and does every cited ID exist? |
| C3 | Does every row name its parent, and does every parent of this scope have a child in the next document or a reason? |
| C4 | Is there no unanswered question that touches a `Must` row? |
| C5 | Does every other open question have an owner and a date? |
| C6 | Does every external fact have a claim label with source and date? In the client file: is the source in the list kept for the owner? |
| C7 | Do numbers, dates and names agree with the other documents? |
| C8 | Can a second reader build or test from the text without asking? The reader writes down each assumption that was needed; each one becomes a question or a recorded answer |
| C9 | Has an independent reviewer, not the writer, answered the checklist of the document type? |
| C10 | Is the approval empty until the owner fills it? |

**Who checks today.** A person or a reviewing model, by hand. A script for C2, C3 and part of C7 is `PLANNED` (plan T4.3).

## 5. The samples

The six samples of documents 1 to 6 describe the same invented product, so the trace can be followed from the first promise to the last decision.

> **Toolshelf** lends workshop tools. **Example Workshop** is the invented client. Members reserve a tool online, collect it at the desk and bring it back within seven days.

Every name, number and date in a sample is invented. The samples are short: they show each kind of row once or twice, not a complete product. They sit inside `example` blocks, so their IDs do not mix with the IDs of AK-Core (`AK-CORE.md` 0.4).

Follow one line through all six files:

| Step | Where | ID in the sample |
|---|---|---|
| Promise: a tool is not promised twice | Client file | `CP`, number 2 |
| Rule: one tool, one member, one period | BRS | `BR`, number 1 |
| Feature: reserve a tool | PRD | `FEAT`, number 2 |
| Requirement and its test case: refuse an overlapping reservation | SRS | `FR` and `ACC`, number 3 |
| Module, table and test | TRD | `MOD` 2, `ENT` 2, `TST` 3 |
| Reason for the technique | ADR | `ADR`, number 1 |

## 6. Which documents a project needs

`AK-CORE.md` 4.1 decides this by tier. A Lite project has a client file, a short PRD and a short TRD. It has no BRS and no SRS. The PRD and TRD keep the sections marked **L** in their standard and say "not needed: tier Lite" for the rest. What the missing documents would have carried has a new home:

| Asked for | Source in a Lite project |
|---|---|
| `BG` | PRD section 3, from the goals of the client file |
| `BR` | A line "Rules" in the `FEAT` row, with the last allowed and the first forbidden case |
| `FR`, `ACC` | The `FEAT` row itself, with two or three cases in Given/When/Then, numbered `ACC-NN` |
| `NFR` | The kernel profile; a difference is a line in TRD section 2 |
| `ERR` | A line "Refusals" in the `FEAT` row: name and the text the user reads. TRD section 8 cites the name, and an `ACC` case that ends in a refusal names it |
| `DR`, `SEC` | TRD section 7, written there first; security is the kernel default, and a difference is a line in TRD section 0 |
| `IR` | PRD section 8 and TRD section 3 |
| Trace | `CP` → `FEAT` → `ACC` → `MOD` → `TST`, in TRD section 21 |

In the checklists "SRS", `FR` and "requirement" then mean these places. Three PRD checks change: PR7 (roles) applies when the project has accounts, PR9 (messages) when it sends messages, and then the section is written although it has no **L**. PR12 uses sections 6 and 9, and 13 if there is one. C3 follows the trace above. No other check is dropped.
