# SRS standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md). Sample: [samples/04-srs.sample.md](samples/04-srs.sample.md).

## 1. What it is

The SRS says exactly what the software must do, in sentences that a test can prove. It does not say how it is built.

- **Reader:** builders, the test author, reviewers.
- **Written from:** the BRS and the PRD.
- **After reading, a person can:** write every acceptance test without asking a question.

## 2. Structure

The 14 sections are those of `AK-CORE.md` 5.6, after the decision brief. Lite projects have no SRS (`AK-CORE.md` 4.1).

| # | Section | Must contain | Finished when |
|---|---|---|---|
| 0 | Decision brief | Counts per type, what differs from the kernel packs, the hardest five requirements, open questions | One page |
| 1 | Introduction | Scope, conventions, the closed list of subjects (section 4) | |
| 2 | Overall description | Users, environment, limits, what is taken from kernel requirement packs | Packs are cited by name and version, their text is not copied (D-RD-084) |
| 3 | Functional requirements | `FR` rows by `CAP`, state tables, decision tables | Section 4 and 5 below |
| 4 | Data | `DR`: fields with type, range, unique or not, class, how long kept, who may change it | Every field an `FR` names is here |
| 5 | Interfaces | `IR`: screens by page ID, outside services with their failure behaviour, files, messages | Every outside service has a "down" row |
| 6 | Quality | `NFR` over the nine characteristics of ISO/IEC 25010:2023 | Each characteristic has a row, a kernel default, or "not needed" with a reason. Only differences from the kernel profile are written out (D-RD-083) |
| 7 | Security | `SEC`, permission matrix, abuse cases of the PRD | Every abuse case has a row |
| 8 | Privacy | What is asked, shown, exported, deleted | Every personal field of section 4 has a deletion rule |
| 9 | Accessibility | WCAG 2.2 AA, plus 44 px touch targets and zero automated violations (D-RD-145) | |
| 10 | Languages | Languages, direction, formats, who translates | |
| 11 | Operation | Backup, recovery, opening hours of support, alerts | |
| 12 | Acceptance and errors | `ACC` cases, error catalogue `ERR` | Section 6 below |
| 13 | Trace | `BR`/`FEAT` → `FR`/`NFR` → `ACC` | No row without parent and case |
| 14 | Sign-off | Approval block | Empty until the owner fills it |

## 3. Required IDs

| ID | Rule | Comes from | Goes to |
|---|---|---|---|
| `FR-NNN` | One behaviour | `FEAT` or `BR` | `ACC`, `API`, `TST` |
| `NFR-NN` | One quality with metric, threshold, method, environment | `BG`, `CON` or kernel profile | `TST` or a fitness function |
| `DR-NN` | One thing that is stored | Business data in the BRS | `ENT` |
| `IR-NN` | One boundary to a person or another system | `FEAT` | `API`, page |
| `SEC-NN` | One protection, with its OWASP ASVS 5.0 chapter | Abuse case, law | `TST` |
| `ACC-NN` | One case that proves one behaviour | `FR`, `NFR`, `SEC` | `TST` |
| `ERR-…` | One error | `FR` | Text in both languages |

## 4. How to write a functional requirement

**Subjects are a closed list:** the API, the web app, the admin app, the mobile app, the desktop app, the worker, or a module by name. "The system" is not used, because nobody can test it.

**Sentence:** the patterns of foundation 11, section 6. One trigger, at most two conditions. With three or more conditions use a decision table and one short sentence that points to it.

**Fields:** those of `AK-CORE.md` 5.2 and 5.6. For a row that changes data these are never left out:

| Field | Question it answers |
|---|---|
| Who | Which role, and own records only or all? |
| At the edge | What happens at the limit, one below, one above? |
| Twice | What if the same request comes twice? Sign-in and rights are checked again before the first answer is given out |
| At once | What if two people do it in the same moment? |
| Time | Which clock, which zone, which day? |
| When it fails | Which `ERR`, and is anything kept? |
| Trace left | Audit entry? Message to someone? |

A field that does not apply says "not needed" and why.

**Every "When" has its "If".** For each `Must` row the six standard failures are answered: invalid input, not allowed, same request twice, conflict, a service is down, too slow. Several rows may share one answer in the error catalogue.

## 5. States and decisions

Anything with a life (an order, a loan, a ticket) has a state table: state, event, new state, condition, what else happens. Pairs that are not listed are forbidden, and the table says which error they give. The table also says what a repeated event gets, so that it does not contradict the line "Twice" of the requirement.

A decision table lists its rows in the order in which they are checked. The first row that matches decides.

## 6. Acceptance cases

- One behaviour, one "When". No button names; the page may change, the behaviour may not.
- Named data: "Given member A with three open items", with the data set defined once.
- Each `Must` requirement has a good case, a failing case and, where roles matter, a forbidden case.
- Money, quantities and periods also get the rule that must always hold, written as a sentence ("At no time do two members hold the same tool on the same day").
- The test author is not the builder (D-RD-094). Critical modules also have hidden cases (D-RD-104). The SRS only says that they exist.

## 7. Quality checklist

| Check | Question | Who |
|---|---|---|
| SR1 | Does every `FR` have one behaviour and a subject from the list? | Reviewer |
| SR2 | Is every forbidden word of `AK-CORE.md` 5.2 absent or followed by a number? | Reviewer |
| SR3 | Does every row that changes data answer all seven fields of section 4? | Reviewer |
| SR4 | Do two readers write the same test for the same `Must` row? | Two reviewers |
| SR5 | Does every state table say what happens with a forbidden event? | Reviewer |
| SR6 | Does every `NFR` have metric, threshold, method, environment and amount of data? | Reviewer |
| SR7 | Is every quality characteristic answered? | Reviewer |
| SR8 | Is every cell of the permission matrix filled, visitors included? | Reviewer |
| SR9 | Does every error have a text for the user that says what to do next? | Reviewer |
| SR10 | Does every personal field have a deletion rule? | Reviewer |
| SR11 | Does every `KPI` that software can measure have an `FR` that records its event? | Reviewer |
| SR12 | Do `FR` rows with the same trigger agree with each other? | Reviewer |
| SR13 | Does every requirement have a parent, a case and a verification method? | Reviewer |

## 8. Differences from `AK-CORE.md` 5.6

Added: closed list of subjects, the seven fields, state and decision tables, error catalogue, "rule that must always hold", kernel packs by reference. The requirement row keeps every field of 5.2; the table of AK-Core's own SRS leaves three out (CONFLICT-PREP-024, point 6).
