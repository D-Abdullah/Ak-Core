# Sample: page map

Invented client, product and numbers. Standard: [../README.md](../README.md). The product Toolshelf is the one of the document samples in `docs/standards/samples/`: members of a workshop reserve tools, collect them at the desk and bring them back within seven days. Rows that repeat a pattern are cut and say so. No page of this sample has been made; it shows how the text is filled in.

This repository holds English only (`AGENTS.md` rule 10). `[Arabic text]` marks the places where a project writes its real Arabic text. In a project such a place is never left open.

```markdown example
# Page map: Toolshelf

Version 1.0 · 11 March 2027 · Follows: PRD 1.0, SRS 1.0 · Owner: project owner · Status: reviewed

- Order of work: normal. The engine was finished and checked on 1 March 2027.
- Brand status: provisional until 29 March 2027. Without the final files on that day the opening moves.
- PWA: yes (option B, "can be put on the phone's home screen").
- AK Default: 1.0.1. Languages: Arabic (right to left) first, English second.
- Profiles: Public Site, Web App, Admin, Messages. Not used: Mobile (option C was not chosen), Desktop.

## 1. Pages

| Page | Title | Profile | From | Critical | Between 768 and 1023 |
|---|---|---|---|---|---|
| WEB-90-01 | Shell, public | Public Site | PRD 9 | Yes | Phone navigation |
| WEB-90-02 | Shell, signed in | Web App | PRD 9 | Yes | Laptop |
| WEB-01-01 | Home | Public Site | JRN-01 | Yes | Phone navigation, two columns |
| WEB-01-02 | How it works | Public Site | PRD 9 | No | Phone navigation, two columns |
| WEB-01-03 | Rules | Public Site | BR-01 to BR-05 | No | Text page |
| WEB-02-01 | Shelf (anchor of the lists) | Web App | FEAT-01 | Yes | Laptop, one column less |
| WEB-02-02 | Tool (anchor of the details) | Web App | FEAT-01, FEAT-02 | Yes | Laptop, calendar below |
| WEB-03-01 | My tools | Web App | FEAT-03 | Yes | Laptop |
| WEB-04-01 | Account, install, messages | Web App | PRD 8 | No | Laptop |
| ADM-01-01 | Today | Admin | FEAT-05 | Yes | A view of its own: tablet at the desk (UX-03) |

(Sign-in family, system pages 403, 404, 500, maintenance, offline, session expired, empty account, the other admin
pages and the page schema fields of the catalog are cut.)

Shelf and Tool are one page each for visitors and members. Visitors see the public shell around them.

Messages, listed as text because the catalog has no place for them yet: reservation made, due tomorrow, tool still
out on your pick-up day.

Page families without a page: Commerce and Billing (no payment), Content (no articles), Realtime, File management,
Desktop-specific, Mobile-specific.

## 2. Three home page styles

The same in all: text, sections (what is free today, search, how it works in three steps, rules in short, opening
hours), action "Find a tool", colours, word mark. Motion is "balanced" in all three because the PRD fixes it (UX-02).

| Axis | A "Catalogue" | B "Workbench" | C "Open door" |
|---|---|---|---|
| Layout | Editorial columns | Dense grid, search first | Full-width bands |
| Type | Large display type | Text face only | Display type for one line |
| Pictures | Line drawings of tools | Small photos of single tools | Large photos of the workshop |
| Density | One idea per screen | Many tools per screen | One idea per screen |
| Motion | Balanced | Balanced | Balanced |
| Shape and motif | Sharp corners, hairlines | Refined corners, dots of a peg board | Soft corners, a curve |
| Differs from A in | — | 5 axes | 4 axes |
| Differs from B in | 5 axes | — | 5 axes |
| What it says | "We know our tools" | "Get it and go" | "Come in" |
| Needs from the client | Nothing | Photos of the tools, already promised | Ten good photos of the workshop |

## 3. Style lock

STYLE LOCK Toolshelf, version 1, 10 March 2027
Picked: B "Workbench", by the workshop manager, on 10 March 2027. Mixed in: nothing.
Brand status: provisional until 29 March 2027. Theme file: design/brand/theme.css, checksum: written at the build.
Axes: layout dense grid, search first; type text face only; pictures small photos of single tools; density many tools per
screen; motion balanced; shape and motif refined corners, dots of a peg board.
Slot values: typefaces IBM Plex Sans and IBM Plex Sans Arabic; radius refined; motion calm-precise; motif peg-board dots. Slot patch: design/brand/theme-slots.patch,
on AK Default 1.0.1. Fonts: design/brand/fonts/.
Rules every page follows:
1. Search or the next task comes first, before any welcome text. Home: the search field is the first element.
2. A tool is always a row or tile with photo, name and next free day. Home: "Free today".
3. Numbers and days are the largest text of a tile, the name comes second.
4. Groups are separated by space and one hairline, not by boxes in boxes.
5. The peg-board dots mark the start of a section and appear nowhere else.
Not allowed: large mood pictures, more than one filled button in a view, tiles without a day.
Per profile: Web App carries over all rules; Admin takes type, corners and accent, not the dots.
Changes: none.

## 4. Page prompt, filled: Tool

Create design/claude-design/Web/02_Shelf/02-02_tool.html, page WEB-02-02 "[Arabic text] / Tool".
Shell for each role: visitor WEB-90-01, member WEB-90-02. Anchor page: this is the anchor of the details.
Material: component sheets of the components in point 6; shells WEB-90-01 and WEB-90-02; anchor page: none.

1. Purpose: the member decides whether this tool on this day is the right one and reserves it in under a minute.
   Primary action: "[Arabic text] / Reserve tool". Success: a reservation with pick-up day and due day.
2. People: visitor sees everything and signs in to reserve; member reserves for himself or herself; staff reserve in Admin.
3. Ways in: Shelf, search, a shared link, the mail "Tool still out". Out: My tools, similar tools. After signing in the
   person is back here with the same day.
4. Field list. Source of the shape: API operations of FR-001 and FR-002.

| Field | Type | Limits | May be empty | Must be sent | Example |
|---|---|---|---|---|---|
| name | Text per language | 1 to 80 characters | No | No | [Arabic text] / Cordless drill |
| photo | Picture | One | Yes, then the placeholder | No | — |
| what it is for | Text per language | Up to 400 characters | Yes, then the part is left out | No | [Arabic text] / For wood and metal |
| free days | Day and yes or no | Today to today plus 60 | No | No | 11 May 2027: free |
| next free pick-up day | Day from which the whole loan is free | Within the 60 days | Yes, see state empty | No | 11 May 2027 |
| tool | Reference | — | No | Yes: from the address of the page | — |
| pick-up day | Day | A free pick-up day | No | Yes: chosen in the calendar | 11 May 2027 |
| member | Reference | — | No | Yes: from the sign-in | — |

5. Laptop: photo and text in the first column, calendar with two months and the summary "Pick up, bring back"
   in the second. The button is under the summary, visible at 1440 by 900.
   Phone: the one task is "take it on a day". Order: photo, name, next free day, what it is for, similar tools. Button at
   the lower edge above the tab bar.
   Differences:
   (1) The calendar opens as a sheet, because it is needed once and takes half of the screen.
   (2) The button says the next free pick-up day, "[Arabic text] / Reserve for Tue 11 May", because most people take it.
   (3) Similar tools are a list to swipe through with a visible "All" link, because the thumb is there.
   Moved on the phone: the rules in short go into the sheet, under the calendar.
   Between 768 and 1023: laptop view, the calendar with one month under the photo.
6. Components: laptop: DatePicker (open), Card, Breadcrumbs. Phone: LargeTitleHeader, BottomSheet, List. Both: Button primary,
   StatusTag, Skeleton, Toast, InlineMessage, OfflineBanner, EmptyState, ErrorState.
   Checklist row A3 will be "open: gap 1" because of LargeTitleHeader, BottomSheet and the tab bar.
7. States:

| State | Text (Arabic / English) or reason |
|---|---|
| initial | [Arabic text] / Choose a pick-up day |
| loading | With skeleton, no text. Announced: [Arabic text] / Loading free days |
| skeleton | Photo, two lines, calendar |
| success | [Arabic text] / Pick up Tue 11 May, bring back by Tue 18 May |
| empty | [Arabic text] / No free pick-up day until 9 July. See similar tools |
| no-results | Not needed: the page has no search or filter |
| error | [Arabic text] / We could not load the free days. Try again |
| partial | Similar tools are missing: the part is left out, the rest works. No text |
| offline | [Arabic text] / You are offline. Days as of 10:20 AM. Reserving needs a connection |
| forbidden | Not needed: everybody may see a tool |
| unauthenticated | [Arabic text] / Sign in to reserve. Tool and day stay in this form; nothing is reserved yet |
| disabled | Day: [Arabic text] / Taken, or [Arabic text] / Desk closed. Button at the limit: [Arabic text] / You have 3 tools. Return one to reserve another |
| submitting | [Arabic text] / Reserving… The button cannot be pressed twice |
| success-feedback | [Arabic text] / Reserved. Pick up on Tue 11 May. Link: [Arabic text] / My tools |
| conflict | [Arabic text] / Someone was faster. We chose the next free day for you: Wed 19 May. Confirm it or change the day |
| rate-limited | [Arabic text] / Too many tries. Wait a minute and try again. Your choice is kept |

8. Motion, level balanced: the sheet rises, the chosen day fills, the summary changes in place. Nothing else moves.
9. Widths: as in the template. Special: at 320 a calendar day is as wide as its column and keeps its full height (the
   exception of AK Default); a typed date field stands above the calendar.
10. Accessibility: one h1 with the tool name. Laptop focus: breadcrumbs, photo, calendar, button. Phone focus: back, button, and
    in the sheet first its title. A chosen day announces pick-up and due day together. After signing in, the public shell
    changes to the member shell, and the focus is back on the button.
11. Search: title "[Arabic text] / Cordless drill | Toolshelf"; description: use and next free day; type Product
    without a price.
12. Events: reservation_made on success.
13. Rules a person can see: 60 days ahead; back within 7 days (BR-03); at most 3 open items (BR-02); a late tool blocks a new
    reservation (BR-05); a tool that is not collected is released when the desk closes (BR-04).
14. Not on this page: who has the tool. Instead: "taken" and the next free day. No countdown and no "only one left";
    instead the plain next free day.
15. PWA: offline shows the last loaded days with their time. The header has a way back. Parts that live here: the install
    hint, once after the first reservation, never on the first visit; closed stays closed.
16. Sample data, "today" is Monday 10 May 2027: normal: cordless drill; longest name: 80 characters in both languages;
    largest: 61 days, all free; empty: a table saw without a free day; mixed direction: "[Arabic text] XR-200 (18V)".

(The finishing checks of the template follow unchanged.)

## 5. State of the work

| Page | Design | Checklist | Open rows |
|---|---|---|---|
| WEB-01-01 | Style B picked, page not checked yet | — | All |
| WEB-02-02 | Not started | — | All |

PWA list of the project (checklist, part L): L4 hint on WEB-02-02, entry and L5 guide on WEB-04-01; L1 and L3 wait for the
brand; L2 names in both languages, in the file of the web app; L6 and L7 on every page of the Web App; L8 in both
shells; L9 not needed: the PRD has no push messages. Nothing is proved yet.

Approval: ____________ (owner only)   Date: ______
```

## What this sample shows

| Point | Where |
|---|---|
| The PRD fixed the motion level, so the styles do not differ in it, and four axes are still different | Section 2 |
| The phone is planned as a different screen with reasons, not as a narrow laptop page | Page prompt, point 5 |
| All 16 state words are answered; three of them with "not needed" or without a text, and a reason | Page prompt, point 7 |
| Every message in the page says what the person can do next (rule UX-04 of the PRD sample) | States |
| Every text has a place in both languages. The English sentences are complete sentences and not labels; the Arabic ones are marked, see the top | States |
