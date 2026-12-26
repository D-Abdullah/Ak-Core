# ADR standard

Status `PROPOSED`, version 0.1.0. Common rules: [README.md](README.md). Sample: [samples/06-adr.sample.md](samples/06-adr.sample.md).

## 1. What it is

An ADR records one decision that is hard to undo, or that a later reader would question: what was chosen, against what, why, and when to look at it again. One to two pages.

- **Reader:** the owner today, and a builder in two years.
- **After reading, a person can:** defend the decision, or see that its reason no longer holds.

## 2. When to write one

Write an ADR when at least one line is true. This is the closed list on which agents stop (D-RD-087):

| # | Trigger |
|---|---|
| 1 | A new dependency that runs in the product |
| 2 | A new data store, or data moved to another one |
| 3 | A new outside service |
| 4 | A change to sign-in, roles or tenancy |
| 5 | A change that breaks an API or event |
| 6 | A schema change after the freeze that is not only an addition |
| 7 | A new dependency between modules, or a rule of the structure broken |
| 8 | A difference from a kernel default |
| 9 | A change in the order of the quality goals |

The owner may also ask for an ADR when no line is true; the ADR then names the request as its trigger.

No ADR for a choice that can be undone in a day without loss (`AK-CORE.md` 7.1). It gets a line in the pull request. More than two serious options, or an effect on several teams: an RFC first.

## 3. Structure

The template is `AK-CORE.md` D.1. What each part must hold:

| Part | Must contain | Finished when |
|---|---|---|
| Title | The decision as a sentence, not the subject | "The database refuses overlapping items", not "Reservations" |
| Status, date, deciders, related | One of `proposed`, `accepted`, `superseded by ADR-NNNN`, `deprecated` | IDs of the requirements that force the decision are named |
| Context | The problem in five sentences, with the limits | A reader outside the project understands why there is a choice at all |
| Drivers | Requirement IDs with weights, sum 100 | No driver without an ID or a reason |
| Options | At least two real ones, and "do nothing" when it is possible | Each could have won |
| Matrix (more than two serious options) | Scores 1 to 5 with a short reason for each driver; total; sensitivity | The sensitivity test is computed, not claimed |
| Decision | One paragraph: we choose … because … | Names the option that lost most narrowly, and why |
| Consequences | Good, bad, risk, cost of undoing it | At least one bad one |
| Guard | The check that fails when somebody breaks the decision | An automatic check, or "none" with the reason |
| Look again | A date or an event | Can be noticed without reading the ADR |

**Sensitivity:** raise and lower the highest weight by 10 points. The other weights shrink or grow in proportion, so that the sum stays 100. If the winner changes, the ADR says so and the owner decides.

## 4. Required IDs

| ID | Rule |
|---|---|
| `ADR-NNNN` | Next free number, never used again. File name `ADR-NNNN-short-title.md` |

Rejected proposals stay in the folder with the status `deprecated` and the reason in the first line. An accepted ADR is not edited; a new one replaces it.

## 5. Who decides

An agent writes the draft with the status `proposed`. Only the owner accepts it. A project does not repeat a kernel ADR that the owner has accepted; it records only differences. This inheritance is the proposal D-RD-089. A kernel ADR without a recorded acceptance is not inherited and counts as open.

## 6. Quality checklist

| Check | Question | Who |
|---|---|---|
| AD1 | Is there exactly one decision? | Reviewer |
| AD2 | Is there a trigger of section 2? | Reviewer |
| AD3 | Does each driver cite an ID? | Reviewer |
| AD4 | Would a supporter of the losing option call its description fair? | Reviewer |
| AD5 | Are the sums and the sensitivity right when computed again? | Reviewer |
| AD6 | Is there at least one bad consequence and a cost of undoing it? | Reviewer |
| AD7 | Do facts about products have a claim label, source and date? | Reviewer |
| AD8 | Is there a guard, or a reason why not? | Reviewer |
| AD9 | Does it say what the decision does not solve? | Reviewer |
| AD10 | Is "look again" something that will be noticed? | Owner |

## 7. Differences from `AK-CORE.md` 7.3 and D.1

Added: closed list of triggers, title as a sentence, the way the sensitivity is computed, "what it does not solve". The parts and their order are the same.
