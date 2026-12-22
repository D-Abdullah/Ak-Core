# BRS standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md). Sample: [samples/02-brs.sample.md](samples/02-brs.sample.md).

## 1. What it is

The BRS says which business results the product must bring and which business rules it must obey. It holds nothing about screens or technology. A BRD is the same document (README, section 3).

- **Reader:** the owner, the analyst, and every agent that writes the PRD and SRS.
- **Written from:** the client file and the intake answers.
- **After reading, a person can say:** how we will measure success, and what the business does in each special case.

## 2. Structure

The 13 sections are those of `AK-CORE.md` 5.4, after the decision brief. What each must hold:

| # | Section | Must contain | Finished when |
|---|---|---|---|
| 0 | Decision brief | Goals in one line each, the rules that cost most, top three risks, open questions | One page |
| 1 | Document control | Header, change log | The version of the client file it follows is named |
| 2 | Business context | How the organization earns or saves; the problem with evidence; what happens if nothing is done; `BG` with `KPI` | Every `BG` has at least one `KPI` with baseline, target, date, owner and the way it is measured |
| 3 | Stakeholders | `STK` with role, interest, decision rights | Every decision type has exactly one person who decides |
| 4 | Business scope | In, out, later; map of business capabilities | Every `CP` of the client file is in, or has a reason |
| 5 | Today and tomorrow | One flow as it is, one as it will be, with the steps that disappear | Each problem of section 2 is visible in the flow of today |
| 6 | Business rules | `BR` rows (section 4 below) | Each rule has an example at the edge and an exception |
| 7 | Business data | Things the business keeps, who owns them, how sensitive they are, how long they are kept | Personal data is named field by field |
| 8 | Constraints | `CON`: budget, dates, law, providers, brand, languages, places | Each says what it forbids |
| 9 | Assumptions | `AS`: statement, owner, date, effect if false | None supports a `Must` rule after closing |
| 10 | Risks | `RISK` rows in the format of `AK-CORE.md` D.8 | The three highest have a mitigation and a trigger |
| 11 | Law and compliance | Subject, name of the law, who confirms, label | No legal statement without a person who confirms it |
| 12 | Measuring success | When each `KPI` is read, from which data, who gets the report | The data exists or the SRS must create it |
| 13 | Glossary and sign-off | One term per thing, forbidden synonyms; approval block | The later documents use these words |

Order for a money, booking or lending product: write section 6 first. Most open questions are found there.

## 3. Required IDs

| ID | Rule | Comes from | Goes to |
|---|---|---|---|
| `BG-NN` | A result for the business, with a number and a date | `CP` or intake answer | `CAP`, `FEAT`, `NFR` |
| `KPI-NN` | One measure of one `BG` | `BG` | A measuring event in the SRS |
| `BR-NN` | A rule that would be true without software | `CP`, law or intake answer | `FEAT`, `FR` |
| `STK-NN` | A person or group with interest or decision right | Intake | `PER` where they use the product |
| `CON-NN` | A limit we cannot change | Client, law, owner | `NFR`, `ARCH` |
| `AS-NN` | A statement we believe and have not checked | Writer | Closed, or becomes `CON`, `RISK` or `BR` |
| `RISK-NNN` | See `AK-CORE.md` D.8 | Any section | Plan |
| `OQ-NN` | Open question | Any section | An answer in the row it touches |

## 4. How to write a rule

Every `BR` has these lines. None is empty; "none" is a valid exception only with a reason.

| Line | Content |
|---|---|
| Statement | One sentence, one rule |
| Words | Each term that could be read in two ways, defined here or in the glossary |
| Reason | Why the business wants it |
| Source | `CP`, law, or the intake answer with its date |
| Example | With numbers: a normal case, the last allowed case and the first forbidden case |
| Exception | Who may break the rule, when, and what is recorded |
| Status | One of the five words |

A rule with three or more conditions gets a small decision table instead of a long sentence.

## 5. Quality checklist

| Check | Question | Who |
|---|---|---|
| BR1 | Does every `BG` have a `KPI` with baseline, target, date, owner and method? | Reviewer |
| BR2 | Is a missing baseline an open question, not a guess? | Reviewer |
| BR3 | Does every `BR` show the last allowed and the first forbidden case? | Reviewer |
| BR4 | Does every `BR` name its exception and who may use it? | Reviewer |
| BR5 | Does every pair of rules that can meet in one case either give the same answer or have a written winner? | Reviewer |
| BR6 | Does every rule about time name the day, the hour and the time zone? | Reviewer |
| BR7 | Does every legal line name the law and the person who confirms it? | Owner |
| BR8 | Is the text free of screens, buttons, database tables and names of technical products? | Reviewer |
| BR9 | Does every `CP` of the client file appear? | Reviewer |
| BR10 | Is each kind of personal data listed with how long it is kept? | Reviewer |
| BR11 | Does every stakeholder with a decision right know about it? | Owner |

## 6. Differences from `AK-CORE.md` 5.4

Added: decision brief, glossary, the lines "Words" and "last allowed, first forbidden" in a rule, `AS` and `OQ` IDs. Nothing is removed.
