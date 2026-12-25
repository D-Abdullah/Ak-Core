# System design standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md).

## 1. What it is

The system design says how the parts of the product work together under load and failure: what each part owns, how a request travels, and what breaks first. It comes before the database design and the code. It points to the TRD for modules, data and API, and to ADRs for reasons; it repeats none of them.

- **Reader:** builders and reviewers.
- **Written from:** the SRS, above all its quality requirements.
- **After reading, a person can:** say what happens to each critical journey when a part is slow or down.

## 2. Structure

| # | Section | Must contain | Finished when |
|---|---|---|---|
| 0 | Decision brief | The shape chosen, what differs from the kernel, top risks, open questions | One page |
| 1 | Scope and load | Users, busiest hour and second, data size in three years, each with its arithmetic and claim label | Every `NFR` about speed or size has a number here |
| 2 | Parts and their jobs | Table: part, what it owns, whom it calls, time limit, what happens when it is down | Every outside service of the SRS is a row |
| 3 | Flows | For each critical journey a sequence as text (Mermaid), with the failing branch | Two at once, a retry and a lost connection are covered where they can happen |
| 4 | Consistency and limits | What must be exact at once, what may be late and by how much; each limit and what the user sees at it | Every limit says one below and one above |
| 5 | Growth and way out | What breaks first at ten times the load, the signal that warns, the next step | The signal is measured today or has a task |

## 3. Required IDs

None of its own. A part cites `MOD-NN` or a kernel module, a risk is `RISK-NNN`, a decision `ADR-NNNN`.

## 4. Rules

1. **No part without a failure answer.** "It does not fail" is not an answer.
2. **Start with the smallest shape that meets the load.** A queue, a cache or a second store needs the number that forces it.
3. **A diagram has a sentence** below it that says what the reader should see.

## 5. Quality checklist

| Check | Question | Who |
|---|---|---|
| SD1 | Can the load numbers be computed again from what is written? | Reviewer |
| SD2 | Does every part have a "down" behaviour that the user can notice or an operator is told about? | Reviewer |
| SD3 | Does each critical flow show its failing branch? | Reviewer |
| SD4 | Is every extra infrastructure part forced by a number and recorded in an ADR? | Reviewer |
| SD5 | Is there nothing here that contradicts the TRD? | Reviewer |

## 6. Short sample

Invented product Toolshelf, as in the other samples.

```markdown example
Load: ASSUMPTION 300 members in the first hour, 10 requests each, so 0.83 a second on average, 5 in the busiest.
| Part | Owns | Calls | Time limit | When it is down |
|---|---|---|---|---|
| API | items | database | 2 s | the app shows "try again"; no item is half stored |
| Email service | delivery | - | 5 s | the reservation stays; the reminder goes to the list "Please call" |
At ten times the load the database write of one popular tool is first; the signal is refused writes per minute.
```
