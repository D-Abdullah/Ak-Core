# Checklist: this page follows AK Default in full

`PROPOSED`, version 0.1.0, 2026-12-22. Standard: [README.md](README.md). Rules cited: `design/ak-default/` 1.0.1 and `AK-CORE.md` 14.7, 14.9, 15.9.

One filled copy per page, stored next to the page. The person or model that made the page does not fill it.

**How to answer.** `yes`, `no`, `not needed: reason`, or, in row A3 only, `open: gap <number>`. After a change of the brand, rows F4, F5, I3, J1 and K5 may say `yes, taken over from <old checksum>`. A `yes` names its proof: picture, command output or line. Without proof the answer is `no`. "Not run" is an honest answer and counts as `no`. One `no` in a row marked **B** (blocker) stops the page, whatever the score says.

**Who measures.** S = a script can answer it (the scripts are `PLANNED`, stage AK6; until then the browser's own tools and search), P = a person or another model looks.

Head of every filled copy:

```text
Page <PAGE-ID> · file <path> · sha256 <...> · AK Default <version> · style lock <version> · theme checksum <...>
Made by <model or person> · checked by <another one> · date <...> · browser and version <...>
```

## A. Components

| # | | Question | By |
|---|---|---|---|
| A1 | **B** | Is every interface part a component from the AK Default list, with its marker `data-ak-component`? | S |
| A2 | **B** | Is no component changed: no own CSS on `.ak-` classes, no copy with another name? | S |
| A3 | **B** | Is every component used on a platform it is listed for? `open: gap <number>` is allowed only for a gap in section 12 of the standard; it is no `yes`, see "Result" | S |
| A4 | | Does every control show hover, focus, pressed, disabled and, where it waits, loading? | P |
| A5 | | Is there one primary action per view, and one only? | P |
| A6 | | Are all icons from the AK Default set, and does every icon without text have a name? | S |

## B. One theme layer

| # | | Question | By |
|---|---|---|---|
| B1 | **B** | Is there one token block, with the same checksum as the project's theme file? | S |
| B2 | **B** | Is there no raw colour, size, time or typeface in the page's own CSS, and no `--palette-` token? | S |
| B3 | **B** | Swap test as in section 7 of the standard (test brand and the three corner values added, not replaced; four themes): do accent, signature, neutral colours and the corners of the three slots change everywhere, and does nothing break? | P |
| B4 | | Does the signature colour cover at most 3 percent of the view? | P |
| B5 | | While the brand is provisional: is the note shown, and does the logo stand in its fixed box? | P |

## C. Themes

| # | | Question | By |
|---|---|---|---|
| C1 | **B** | Were light, dark, hc and hc-dark opened, in both views? | P |
| C2 | **B** | Is the contrast reached in all four: text 4.5 (hc 7), large text and controls 3 (hc: large text 4.5)? | S |
| C3 | | Is no information given by colour alone? | P |
| C4 | | Do pictures, charts and the logo work on dark? | P |

## D. RTL and LTR

| # | | Question | By |
|---|---|---|---|
| D1 | **B** | Was every view opened in both directions, with text in the matching language? | P |
| D2 | **B** | Does the CSS use logical properties only? | S |
| D3 | | Do direction icons, steps, progress and sheets turn, and do clocks, media controls, check marks and logos stay? | P |
| D4 | | Do codes, mails, addresses, phone numbers and signed numbers read correctly inside Arabic sentences? | P |
| D5 | | Are digits Western and dates, numbers and money formatted for the language? | P |
| D6 | | Is Arabic text free of tracking, of capital styling and of cut marks? | P |

A project with one direction answers D1 with "not needed: one direction". D2 stays, so that a second language can be added.

## E. Accessibility

| # | | Question | By |
|---|---|---|---|
| E1 | **B** | Does an automatic check (axe) report zero violations in every state, theme and direction? | S |
| E2 | **B** | Can the whole task be done with the keyboard, in an order that makes sense, without a trap? | P |
| E3 | **B** | Is the focus always visible and never covered by a bar that stays in place? | P |
| E4 | **B** | Is every single control at least 44 by 44 px on touch, and 48 by 48 px inside `data-ak-platform="app"`? Only a calendar day may be narrower on a narrow screen, as `foundations/04-space-layout.md` of AK Default says, with a typed date field next to it | S |
| E5 | | Are there one h1, headings in order, landmarks and a page title? | S |
| E6 | | Are errors tied to their field, and are results announced? | P |
| E7 | | Does the page stay usable with text at 200 percent and in forced colours? | P |
| E8 | | With reduced motion: does nothing move, and is everything still understandable? | P |

An automatic check finds only a part of the problems. E1 alone never proves accessibility.

## F. States

| # | | Question | By |
|---|---|---|---|
| F1 | **B** | Are all 16 words answered: built, or "not needed" with a reason that is true? | S |
| F2 | **B** | Can every built state be switched on in both views? | S |
| F3 | | Does loading have the shape of the content, without a jump when it arrives? | P |
| F4 | | Does every empty state say what is missing and give one way on? | P |
| F5 | | Does every error say what happened, what was kept and what to do next? | P |
| F6 | **B** | Are the texts of the states exactly those of the page prompt, in every language? | S |

## G. Laptop

| # | | Question | By |
|---|---|---|---|
| G1 | **B** | Opened at 1024, 1280, 1440 and 1920: no overflow, no overlap, no lost content? | S |
| G2 | | Does the layout use the width: no stretched phone column, no line longer than the text container? | P |
| G3 | | Is the primary action visible at 1440 by 900 without scrolling? | P |
| G4 | **B** | Tablet, opened at 768 and 1023: is it the view that the page prompt names, with no overflow, nothing lost, every control reachable and the focus visible? | S |
| G5 | **B** | At the two borders, 767 to 768 and 1023 to 1024: is exactly one view shown on each side, and does the chosen state survive the change? | S |

## H. A mobile design of its own

| # | | Question | By |
|---|---|---|---|
| H1 | **B** | Opened at 320, 360, 390 and 430: no horizontal scroll, nothing cut? | S |
| H2 | **B** | Are there at least three real differences to the laptop view, each with a reason? | P |
| H3 | **B** | Is everything that matters reachable on the phone? | P |
| H4 | | Is the navigation the one of the shell (tab bar or drawer), with a way back on every detail? | P |
| H5 | | Is the primary action at the lower edge, clear of home bar, tab bar and keyboard? | P |
| H6 | | Do tables, choices and long forms take the form that the profile names for the phone (Web App: list, sheet, steps; Admin: list, drawer)? | P |
| H7 | | Does every gesture have a visible second way? | P |
| H8 | | Was the page looked at on a real phone at least once per page family? | P |

## I. PWA (only if the page map says yes)

| # | | Question | By |
|---|---|---|---|
| I1 | | Without browser bars: are there title, way back and reload? | P |
| I2 | | Does content keep clear of the safe areas, upright and across? | P |
| I3 | | Is the offline state honest about what works and what is sent later? | P |
| I4 | | Does the page show the parts that part L gives it, in each case that part L names? | P |

## J. Content and style

| # | | Question | By |
|---|---|---|---|
| J1 | **B** | Is all data marked as sample, and is nothing invented: praise, logos, awards, numbers, prices? | P |
| J2 | | Do the long name, the large number, the empty list and the mixed-direction line hold? | P |
| J3 | **B** | Does the page follow every rule of the style lock? A rule that cannot apply here is named with its reason. Before the pick: a candidate home page follows every point of its style prompt; the comparison sheet is neutral (default type and corners, no motif, no motion, the three styles in the same size and frame) | P |
| J4 | **B** | Would the page be recognised as this product without its logo (D-RD-147)? If not, a written reason is needed | P |
| J5 | | Does moving content explain something, and is every library beyond CSS justified in the page prompt? | P |

## K. File

| # | | Question | By |
|---|---|---|---|
| K1 | **B** | Does the file open without a network, and does it load nothing from another host? | S |
| K2 | | Are the six `ak:` meta values there and right, `ak:states` equal to the built states? | S |
| K3 | | Does the preview toolbar have theme, direction, language, view and state, and is it hidden in print? | P |
| K4 | | Does every id exist once, and is the hidden view hidden from assistive technology? | S |
| K5 | | In the design-first order: does the page show only fields of its field list? | P |
| K6 | **B** | Is there no password, key or token in the file, not even one that looks real? | S |

## L. PWA, one copy per project (only if the page map says yes)

Every row names the page or file that owns it, and the proof. A row without an owner is `no`. Part L passes when every row is `yes`; L9 may be `not needed` only if the PRD has no push messages.

| # | | Question | By |
|---|---|---|---|
| L1 | **B** | Icons of 192 and 512 px, and a maskable icon with the mark inside the inner circle (80 percent) on a full background? | S |
| L2 | **B** | Full name and a short name that is not cut under an icon? | P |
| L3 | **B** | Start page, start screen colours and system bar colours, light and dark? | P |
| L4 | **B** | Install hint: absent on the first visit, shown once after a finished task, can be closed, stays closed on the next visit; and the quiet entry in the account page? All four cases opened | P |
| L5 | **B** | Drawn install guide for iPhone and iPad? | P |
| L6 | **B** | Way back, title and reload on every page without browser bars? | P |
| L7 | **B** | Offline state on every page, with what works and what is sent later? | P |
| L8 | **B** | Notice for a new version, and no reload while someone types? | P |
| L9 | **B** | Push, if the PRD has it: reason first, question after a tap, screens for allowed, refused and not possible? | P |

While the brand is provisional, L1 and L3 are answered `no: waits for the brand`. They close after the final files.

## M. Design first: comparison with the finished API

Only for the order "design first". One copy per page, filled when the backend is finished and before `DESIGN_APPROVED`.

```text
Page <PAGE-ID> · API version <...> with checksum <...> · field list of <date> · compared by <not the maker> · <date>
```

| Field on the page | Field in the API | Type | Limits | May be empty | Must be sent | Difference | Closed by |
|---|---|---|---|---|---|---|---|
| <name> | <operation, name, or "missing"> | same, or <...> | same, or <...> | same, or <...> | no, or yes: value comes from <input, choice, sign-in, address> | none, or <...> | <design changed and rows checked again, or change request ID> |

| # | | Question | By |
|---|---|---|---|
| M1 | **B** | Is every field of the page in the table, and every field of its API operations too, used or "not shown: reason"? Has every field that must be sent a source on the page or in the session, also when it is not shown? | P |
| M2 | **B** | Is every action of the page an operation of the API, with its errors matched to states of the page? | P |
| M3 | **B** | Is every difference closed, and were the changed pages checked again? | P |

## N. The project, one copy per project

| # | | Question | By |
|---|---|---|---|
| N1 | **B** | Are there three complete home pages, each with file and checksum, and are text, sample records, primary action, navigation labels, colours and logo the same in all three? | P |
| N2 | **B** | Does the table of the six axes show at least four clear differences for each pair, and do the pages show them too? | P |
| N3 | **B** | Is the client's pick recorded with style, person and date, and is the style lock confirmed by the owner before the first prompt after it? | P |
| N4 | **B** | Did the client get the PDF "How the work runs" before the first decision: right order of work, client's language, two pages, no open placeholder? Proof: file, checksum, date | P |
| N5 | **B** | Is there one master prompt for each profile in use, stored, without an open placeholder, all with the same style lock and digest? The prompts of the candidates and of the comparison sheet do not count; they are in the archive | S |
| N6 | **B** | Has the owner approved every shell, every anchor page and every key page, each with a date? | P |
| N7 | **B** | Is there one theme file in use, with its slot patch and fonts, and do all pages after the pick carry its checksum? The candidates that were not picked and the folder `sheet` are in the archive, each with its own checksum | S |

## Result

```text
Blockers: <number of B rows answered no>   Rows answered no: <list>   Not run: <list>   A3: <yes | no | open: gap n>
Score by AK-CORE.md 14.9: <n> of 100 (pass from 85 with zero blockers)
Page: <passes | goes back with correction 1 | made again | to the owner>
Follows AK Default in full: <yes | no | pending: gap n>
```

The last line is `yes` only when every row of parts A to F is `yes` or a true `not needed`, and A3 is `yes`. The score cannot replace it. With `open` in A3 the page may pass, and the line says `pending`.

For the whole project one table counts the filled copies, one for each page and, in the Desktop and Mobile profiles, for each system: passed, blockers, rows not run, and the last line as three numbers (yes, no, pending).

- The page map is finished when every copy passes, part N passes, part L passes if PWA is yes, and no row says "not run" without a named reason and an owner decision.
- The words "follows AK Default in full" are used for a project only when every copy says `yes` in the last line. One `no` or `pending` is enough to leave them out.
