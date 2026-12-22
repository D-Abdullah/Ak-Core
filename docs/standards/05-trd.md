# TRD standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md). Sample: [samples/05-trd.sample.md](samples/05-trd.sample.md).

## 1. What it is

The TRD says how the product is built, run and changed. It explains choices by pointing to ADRs and proves that every requirement has a home and a test.

- **Reader:** builders, reviewers, operations.
- **Written from:** the SRS. Business reasons are cited, not repeated.
- **After reading, a person can:** name the module that owns any requirement, and say what happens when any part fails.

## 2. Structure

The 21 sections are those of `AK-CORE.md` 5.7, after the decision brief. **L** marks what a Lite project keeps.

| # | Section | Must contain | Finished when |
|---|---|---|---|
| 0 | Decision digest **L** | At most twelve lines: what differs from the kernel, every one-way door, extra infrastructure, cost effect, open points (D-RD-088, D-RD-089) | The owner can approve the architecture from it |
| 1 | Document control **L** | Header, versions of BRS, PRD, SRS | |
| 2 | Quality goals **L** | The five `NFR` that shape the design, ranked, each as a scenario: source, event, part, situation, answer, measure | A lower goal gives way to a higher one, in the kernel order (D-RD-086) or by an ADR |
| 3 | Context **L** | C4 level 1: people and outside systems | Every `IR` is an arrow |
| 4 | Strategy **L** | Key decisions, one line each with the ADR | No decision without an ADR or "kernel default" |
| 5 | Building blocks **L** | C4 level 2; module table: `MOD` or kernel module, what it owns, justified by which ID | Every gated kernel module and pack has a requirement ID (`AK-CORE.md` 4.3) |
| 6 | Runtime | One sequence for each critical journey and each risky moment: two at once, a retry, a service that is down | Each sequence shows the failing branch |
| 7 | Data **L** | `ENT` with owner module, keys, rules held by the database, growth in three years | Every `DR` maps to an `ENT`; every "must always hold" says where it is enforced |
| 8 | API **L** | `API` table: method, path, role, request key, errors, `FR` | Every `FR` with an outside effect has a row |
| 9 | Web front end | Apps, rendering per route, state, offline and install behaviour | Matches the page map |
| 10 | Mobile | Only with the Mobile profile: navigation, offline, push, release channels | |
| 11 | Outside services | For each: owner, test account, time limit, retries, what happens when it is down, how to leave it | No unknown that would change the data model |
| 12 | Security | Threat model (STRIDE) for each boundary, roles, secrets by name, encryption | Every threat has an answer or an accepted risk with a name |
| 13 | Performance | Budgets split from page to API to query, load estimate with its arithmetic | Sums fit the `NFR` |
| 14 | Reliability | Targets, backup, restore, what is switched off first | A restore test has a date |
| 15 | Watching | Logs, measures, alerts: who gets woken and what they do | Every alert has an action |
| 16 | Testing | `TST` by level, data, environment | Every `ACC` has a `TST` |
| 17 | Delivery **L** | Environments, pipeline, release, way back | The way back is a command or a named procedure |
| 18 | AI | In the product: purpose, budget, refusal, hand-over to a person. In the work: which rules apply | "Not used" is a valid answer |
| 19 | Versions **L** | Each part with exact version, source, date | No "latest" |
| 20 | Risks and debt | `RISK`, known shortcuts with the date they end | |
| 21 | Trace and sign-off **L** | `FR`/`NFR` → `MOD`/`ENT`/`API` → `TST`; approval block | No empty cell |

## 3. Required IDs

| ID | Rule | Comes from | Goes to |
|---|---|---|---|
| `ARCH-NN` | A rule the structure must obey | `NFR`, `CON` | A fitness function |
| `MOD-NN` | A module of this product. Kernel modules keep their `K` number | `CAP` | Code folder with one owner |
| `ENT-NN` | A stored thing with one owner module | `DR` | Migration |
| `API-NN` | One operation | `FR`, `IR` | Contract, client |
| `INF-NN` | A part of the running environment | `NFR` | Infrastructure code |
| `OPS-NN` | A task of operation with its procedure | `NFR`, `INF` | Runbook |
| `TST-NN` | One test or group with level and place | `ACC`, `NFR`, `SEC` | Evidence |
| `ADR-NNNN` | See the [ADR standard](06-adr.md) | Any | The parts it governs |

## 4. Rules

1. **Kernel first.** The TRD lists what the project switches on and what it adds. It does not describe the kernel again.
2. **Rules live at the lowest safe place.** If the database can hold a rule, it does. The TRD names the place for every rule that must always hold.
3. **At most three extra infrastructure parts** beyond the kernel, each with an ADR, a trial and a way out (D-RD-093).
4. **Diagrams as text** (Mermaid), with a sentence below that says what the reader should see.
5. **Facts have a date.** Versions, limits and prices come from the official source, with a claim label.
6. **Schema changes after the freeze** go through an `SCR` (`AK-CORE.md` 12.6).

## 5. Quality checklist

| Check | Question | Who |
|---|---|---|
| TR1 | Can the owner decide from the digest alone? | Owner |
| TR2 | Does every `FR`, `NFR` and `SEC` have a module and a test? | Reviewer |
| TR3 | Does every gated module and pack name the requirement that needs it? | Reviewer |
| TR4 | Does every outside service have a time limit, a retry rule and a "down" behaviour? | Reviewer |
| TR5 | Is it clear where each "must always hold" is enforced, and what that place does not cover? | Reviewer |
| TR6 | Does each critical journey have a sequence with the failing branch? | Reviewer |
| TR7 | Do the budgets add up to the `NFR`? | Reviewer |
| TR8 | Does every one-way door have an accepted ADR? | Reviewer |
| TR9 | Is every version exact, with source and date? | Reviewer |
| TR10 | Does each way back, for release and for data, name its last successful test, or say `NOT RUN` with a planned date? | Reviewer |
| TR11 | Are secrets named and never shown? | Reviewer |
| TR12 | Could a builder start with the first module without asking? | Reviewer who did not write it |

## 6. Differences from `AK-CORE.md` 5.7

| Place | Today | Here |
|---|---|---|
| Before section 1 | — | Decision digest of at most twelve lines; the owner approves the architecture separately, before backend work (D-RD-088) |
| Section 8 | API tools as in Part 13 | Collection tool Bruno instead of Postman (D-RD-098). Until CR-RD-07 is approved, Part 13 counts |
| Section 14 | Recovery values of Part 22 | The project names its values; the kernel default is in conflict (CONFLICT-RD-13) |
