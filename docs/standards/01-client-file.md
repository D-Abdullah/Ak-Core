# Client file standard

Status `PROPOSED`, version 0.1.0. Common rules and the closing check: [README.md](README.md). Sample: [samples/01-client-file.sample.md](samples/01-client-file.sample.md).

## 1. What it is

The client file is everything the client receives before work starts. It has two parts in one document: the **proposal** and a one-page **acceptance summary**. The client signs these two, not the BRS or PRD (D-RD-077, which replaces that part of D-RD-011). It is the only commercial document of AK-Core (D-RD-069).

- **Reader:** the people who decide at the client. They are busy and not technical.
- **Language:** the client's language (D-RD-014). AK-Core keeps the standard in English.
- **After reading, the client can say:** what we get, what we do not get, when, what it costs to run each year, and what we must deliver ourselves.

## 2. Structure

The order may change. A section may be left out only where the table allows it.

| # | Section | Must contain | Finished when |
|---|---|---|---|
| 1 | Cover | Product name, one-line promise, client, provider, date, valid until | No internal version number |
| 2 | One-page summary | The problem, the result, the recommended option, the date, the yearly running cost as a range | A reader who stops here can choose an option |
| 3 | Goals | Two to four goals in the client's words, each with a number and a date | Every goal becomes a `BG` row in the BRS |
| 4 | Who uses it | Each group and what changes for them | Every group appears in at least one feature chapter |
| 5 | Look and feel | Brand, languages, phone and laptop use, accessibility | Says whether colours and logo are final or provisional |
| 6 | Feature chapters | One table per chapter: feature and why, what the visitor gains, what management gains | Every row carries a commitment ID `CP-NN` |
| 7 | Trust | Privacy, safety, quality checks, in plain words | Every claim is a thing we do, not a guarantee of a result |
| 8 | Busy days (only with a launch or a peak) | Expected load, plan for the day, risk table | The load is a number with its source |
| 9 | What if | Six to twelve things that can go wrong with orders, people, money or systems, and what happens then | Every answer is a behaviour that a later requirement can prove |
| 10 | Foundation and ownership | What the client owns, that the kernel is open source under MIT, when the code is handed over | Matches section 4 of this standard |
| 11 | How we work | The steps, who decides what | Refers to the short PDF "How the work runs" (Page Map standard) |
| 12 | Timeline | Steps with dates, and which date depends on the client | Each client date is also in section 15 |
| 13 | Running costs | One line per cost at three levels of use: fixed, by use, payment fees, renewal price; the exchange rate with its date when two currencies appear | No development cost. A range now, exact figures after the architecture is approved (D-RD-079, D-RD-080) |
| 14 | Scope options | Three options side by side, one recommended (D-RD-075) | The difference is visible in one table. In the file that is signed the table stays and carries the line "For information. What you sign is option <X>, described in the rest of this file" |
| 15 | What we need from you | Item, person at the client, date, effect if late | Every item has a date |
| 16 | Scope and warranty | Included, not included, later by separate agreement; 30 days of fixes for defects (D-RD-076) | "Not included" names what a reader could expect by mistake |
| 17 | Acceptance summary | One page: what must work at handover, exclusions, client duties, how acceptance happens | Each numbered promise cites its `CP`; exclusions, duties and the way of acceptance need none |
| 18 | Signatures | Names, roles, date, chosen option | Names and dates are empty until people sign. If the client wants another option than the recommended one, the file is issued again for that option first |

## 3. Required IDs

| ID | Rule |
|---|---|
| `CP-NN` | One commitment a client could hold us to. One sentence, one promise. Goes to a `BG` or `BR` in the BRS |

In the version for the client the ID is small print at the end of the row. No other ID, gate name or tool name appears.

## 4. Fixed statements

| Subject | Text rule | Source |
|---|---|---|
| Ownership | The client owns the project code, its data, brand and design. The kernel is open source under the MIT License: the client receives it with its source, and its licence notice stays with it | D-RD-074, CR-051 |
| Handover of repository and rights | At the final handover: all stages finished, product live, final payment recorded | D-RD-078 |
| Acceptance test | Counts as accepted after 10 business days without a written rejection | D-RD-072 |
| Development cost | Never in a client file | D-RD-070 |
| How the work is produced | Describe the method and its guarantees: stages, independent reviews, automated checks. The file does not say that AI produces the work, and it makes no claim about the size or kind of the team | D-RD-418, D-RD-466 |
| If the client asks how the work is produced | The owner gives a short, truthful answer. Before signature the intake asks whether the client's contract limits development tools | D-RD-428 |
| AI features of the product | Named and described fully, as features the client buys | D-RD-468 |

Deemed acceptance, licence and handover are contract terms. Until then each of the three carries the note "Legal review: open". **A lawyer of the client's market checks them before first use**; AK-Core gives no legal advice.

## 5. Quality checklist

| Check | Question | Who |
|---|---|---|
| CF1 | Can a person outside the project repeat the promise after the first page? | Reviewer |
| CF2 | Does every feature row name a gain for the visitor and one for management? | Reviewer |
| CF3 | Does every number have a source, or the word "estimate" and its assumption? | Reviewer |
| CF4 | Do the three options differ in scope, not only in words? | Owner |
| CF5 | Is each running cost there at three levels of use, with its renewal price? | Reviewer |
| CF6 | Is development cost absent? | Reviewer |
| CF7 | Is every client duty dated, with the effect of a delay? | Owner |
| CF8 | Are games of chance, stored credit, marketing messages and data sent abroad marked "enabled after legal review"? | Reviewer |
| CF9 | Are these absent: "guaranteed", "100% secure", "phase 2", internal version words, "maintenance"? | Reviewer |
| CF10 | Does the file avoid naming AI, an agent or a model as the producer, and also avoid any statement that would be untrue about it? | Reviewer |
| CF11 | Is author and tool data removed from the PDF, with the business name as author (D-RD-469)? | Reviewer |
| CF12 | Does each numbered promise of the acceptance summary cite a `CP` that says the same? | Reviewer |
| CF13 | Are there no emojis and no invented quotes, logos or results? | Reviewer |
| CF14 | Outside the comparison table of section 14, does the file that is signed describe the chosen option only: scope, dates, acceptance? Does the table carry its line "For information"? | Owner |
| CF15 | Has the lawyer closed the review of licence, handover and acceptance before the file goes out for signature? | Owner |

## 6. Differences from `AK-CORE.md`

| Place | Today | Here |
|---|---|---|
| 5.3.2, row "How we deliver on time" | "AI-assisted method" | Left out (D-RD-418) |
| 5.3.3, ownership | Delivery of code left to the contract | Kernel with its source, handover at the end (D-RD-074, D-RD-078) |
| 5.3.2 | No scope options | Three options |
| 5.3.2 | No acceptance summary | One page, signed with the proposal |
