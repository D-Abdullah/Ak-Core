# PRD standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md). Sample: [samples/03-prd.sample.md](samples/03-prd.sample.md).

## 1. What it is

The PRD says which product meets the goals of the BRS: who uses it, what they do step by step, and which features they get. It has no "shall" sentences and no architecture.

- **Reader:** the owner, designers, the writer of the SRS and the builder of the page map.
- **Written from:** the BRS and the client file.
- **After reading, a person can say:** what each user can do on each platform, and what happens when it goes wrong.

## 2. Structure

The 19 sections are those of `AK-CORE.md` 5.5, after the decision brief. **L** marks what a Lite project keeps.

| # | Section | Must contain | Finished when |
|---|---|---|---|
| 0 | Decision brief **L** | Users, platforms, features of the first release, what was left out and why | One page |
| 1 | Document control **L** | Header, change log | Names the BRS version |
| 2 | Summary **L** | One paragraph | Could stand on the home page |
| 3 | Goals served **L** | `BG` and the features that serve each | No goal without a feature |
| 4 | Users **L** | `PER`: goal, trouble, device, language, access needs | Two to five users; each appears in a journey |
| 5 | Jobs | "When …, I want …, so that …" | Each job belongs to a journey |
| 6 | Journeys **L** | `JRN` as step tables with a failure path and an abuse case | Section 4 below |
| 7 | Features **L** | `CAP` with their `FEAT` rows | Section 5 below |
| 8 | Platforms **L** | Which of the six profiles are used (D-RD-121), and a table feature × platform: full, reduced, none | Every "reduced" and "none" has a reason |
| 9 | Structure of the product **L** | Navigation tree for each platform, at most two levels unless a reason is given | Every screen a journey needs is in a tree |
| 10 | Roles | Table role × feature: see, do, own only, none | No empty cell |
| 11 | Experience rules | `UX`: tone, motion level (calm, balanced, expressive), density, recovery from errors, right-to-left | Each rule can be seen in a design |
| 12 | Content and languages | Who writes what, in which language, by when | Every page has a content owner |
| 13 | Messages | Table event × channel × reader, with the page each message opens | Every message has a reason and a way to stop it, where law or courtesy asks for it |
| 14 | Measures | Main measure, events for each `KPI` | Every `KPI` that software can measure has an event |
| 15 | Outside services | What the user notices, and what the user sees when the service is down | Every service has a "down" line |
| 16 | Release **L** | What is `Must@R1`, what is behind a flag, what must be true to open | |
| 17 | Left out **L** | Things a reader could expect, with the reason | Same list as "Not included" in the client file, or longer |
| 18 | Open points **L** | `OQ`, `AS`, `RISK` | |
| 19 | Sign-off | Approval block | Empty until the owner fills it |

## 3. Required IDs

| ID | Rule | Comes from | Goes to |
|---|---|---|---|
| `PER-NN` | A kind of user, not a job title | `STK` | `JRN`, role table |
| `JRN-NN` | One goal of one user, from start to result | `BG`, `PER` | `FR`, pages, end-to-end tests |
| `CAP-NN` | A group of features with one purpose | `BG` | `FEAT` |
| `FEAT-NN` | Something a user can do | `CAP`, `BR` | `FR` |
| `UX-NN` | A rule for every screen | `CON`, brand | Page map, design review |

## 4. How to write a journey

A table: step, what the user wants, what the product does, how it can fail, what the user sees then. Then two lines:

- **Way back:** how the user leaves and comes back without losing work.
- **Abuse case:** "As someone with bad intent I …", and what stops it. It becomes a `SEC` row in the SRS.

Mark the journeys without which the product has no value as `critical`. Their pages are designed first and tested end to end.

## 5. How to write a feature

| Line | Content |
|---|---|
| Name and `CAP` | A verb and a thing: "Reserve a tool" |
| Value | For the user; for the business with the `BG` |
| Includes | What it can do |
| Does not include | What a reader could expect, with the reason |
| Rules | The `BR` it obeys |
| Edge cases | At least: nothing there, too many, twice at once, not allowed, offline, language and direction |
| Switch | The flag that turns it off, or "always on" with a reason |
| Priority | `Must@R1` and so on |

## 6. Quality checklist

| Check | Question | Who |
|---|---|---|
| PR1 | Does every `CAP` serve a `BG`? | Reviewer |
| PR2 | Does every step of a critical journey have a failure path? | Reviewer |
| PR3 | Does every `FEAT` list its edge cases and its flag? | Reviewer |
| PR4 | Does every `FEAT` say what it does not include? | Reviewer |
| PR5 | Is every `BR` used by at least one feature, or is there a reason? | Reviewer |
| PR6 | Is the phone experience described for itself, not as a smaller laptop page? | Owner |
| PR7 | Is every cell of the role table filled? | Reviewer |
| PR8 | Is the feature × platform table complete? | Reviewer |
| PR9 | Does every message name the page it opens? | Reviewer |
| PR10 | Is the text free of "shall", of tables of a database and of framework names? | Reviewer |
| PR11 | Is there an abuse case for each critical journey? | Reviewer |
| PR12 | Could the page list be written from sections 6, 9 and 13 alone? | Reviewer |

## 7. Differences from `AK-CORE.md` 5.5

| Place | Today | Here |
|---|---|---|
| Section 8 | Three platforms: Web, APP, Admin | Six optional profiles (D-RD-121) and a feature × platform table |
| Section 7 | Description, values, edge cases, flags | Also "Includes" and "Does not include" |
| Section 6 | Failure path per journey | Failure path per step in critical journeys, way back, abuse case |
