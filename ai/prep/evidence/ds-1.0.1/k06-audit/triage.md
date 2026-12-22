# Triage of the K-06 card audits (AK Default 1.0.1)

Date: 2026-12-20. Author: Claude (plan task A3.3). Reports: `k06-a-l.md` (30 findings) and `k06-m-z.md` (48 findings), copied unchanged. Their paths point to the main working copy; the sources are `design/ak-default/source/previews/`.

Severity, counted from the tables: 44 minor, 34 nit. The headline of `k06-m-z.md` says 29 minor and 19 nit; its table has 28 and 20 (TA-1; the report is kept unchanged).

**Result: 78 findings, 78 FIXED, 0 REJECTED, 0 open.** Four proposals were improved, marked below. Each finding was checked against the card, the fixture sheet (`foundations/09-sample-data.md`) and the glossary (`foundations/10-content-glossary.md`) first. IMPLEMENTED: the writer made and checked these changes; the independent re-check is open. No native speaker has reviewed the Arabic.

| ID | Result | What was done |
|---|---|---|
| K06-A-01 | FIXED (53cb1d2) | As proposed |
| K06-A-02 | FIXED (53cb1d2) | As proposed |
| K06-A-03 | FIXED (53cb1d2) | As proposed; same cause as M-05 |
| K06-A-04 | FIXED (53cb1d2) | As proposed |
| K06-A-05 | FIXED (53cb1d2) | As proposed |
| K06-A-06 | FIXED (53cb1d2) | As proposed |
| K06-A-07 | FIXED (53cb1d2) | As proposed |
| K06-A-08 | FIXED (53cb1d2) | As proposed |
| K06-A-09 | FIXED (a3964e5) | As proposed |
| K06-A-10 | FIXED (a3964e5) | As proposed |
| K06-A-11 | FIXED (60fb62a) | As proposed |
| K06-A-12 | FIXED (60fb62a) | As proposed; the counters are computed from the text (47 and 70) |
| K06-A-13 | FIXED (60fb62a) | As proposed |
| K06-A-14 | FIXED (60fb62a) | As proposed; also the empty result in SearchField ("client" → "requester") |
| K06-A-15 | FIXED (53cb1d2) | As proposed |
| K06-A-16 | FIXED (60fb62a) | As proposed |
| K06-A-17 | FIXED (a3964e5) | As proposed |
| K06-A-18 | FIXED (60fb62a) | **improved:** Arabic "زيادة 12%" and "زيادة 1.1 نقطة" instead of "أعلى بمقدار" (shorter); English as proposed ("Up"). The longer line broke inside both parts in a narrow tile (1.0.0 already did this for "pts"), so "ak-kpi__delta" now wraps between them: the only CSS change of 1.0.1 |
| K06-A-19 | FIXED (53cb1d2) | As proposed; both comparison labels |
| K06-A-20 | FIXED (53cb1d2) | As proposed |
| K06-A-21 | FIXED (53cb1d2) | As proposed |
| K06-A-22 | FIXED (60fb62a) | As proposed |
| K06-A-23 | FIXED (53cb1d2) | As proposed, in all places: DataGrid, Dialog, FAB, FormField, List, DescriptionList, Table and the initials in FAB, List, Avatar; SwipeActions is M-21 |
| K06-A-24 | FIXED (53cb1d2) | **improved:** `name@example` instead of the proposed `layla.hassan@example`, because the fixture sheet allows only `name@` addresses; the very long name in List is now a record of the sheet |
| K06-A-25 | FIXED (53cb1d2) | As proposed; same cause as M-06, also in DescriptionList and Table |
| K06-A-26 | FIXED (a3964e5) | As proposed |
| K06-A-27 | FIXED (60fb62a) | As proposed |
| K06-A-28 | FIXED (60fb62a) | As proposed |
| K06-A-29 | FIXED (60fb62a) | As proposed, in the card and in `source/docs.ts` |
| K06-A-30 | FIXED (60fb62a) | Glossary changed to مؤكَّد (the smaller of the two proposals) |
| K06-M-01 | FIXED (a3964e5) | As proposed with `Intl.PluralRules`; checked in the browser for 0, 1, 2, 3, 11, 15 and 25 in both languages (`slider-plurals.txt`) |
| K06-M-02 | FIXED (60fb62a) | As proposed |
| K06-M-03 | FIXED (53cb1d2) | As proposed |
| K06-M-04 | FIXED (53cb1d2) | As proposed |
| K06-M-05 | FIXED (53cb1d2) | As proposed |
| K06-M-06 | FIXED (53cb1d2) | As proposed, in every table and list that shows the due date |
| K06-M-07 | FIXED (60fb62a) | As proposed |
| K06-M-08 | FIXED (60fb62a) | As proposed, also in ErrorState |
| K06-M-09 | FIXED (60fb62a) | As proposed, also in PermissionDenied and TemplateAdminDetailStates |
| K06-M-10 | FIXED (60fb62a) | As proposed |
| K06-M-11 | FIXED (a3964e5) | As proposed |
| K06-M-12 | FIXED (bd5096f) | As proposed (the copy gate of A3.2 reported the same line) |
| K06-M-13 | FIXED (53cb1d2) | As proposed |
| K06-M-14 | FIXED (60fb62a) | As proposed |
| K06-M-15 | FIXED (60fb62a) | As proposed |
| K06-M-16 | FIXED (53cb1d2) | As proposed, in all six phone screens |
| K06-M-17 | FIXED (60fb62a) | As proposed |
| K06-M-18 | FIXED (53cb1d2) | **improved:** "دولار كندي (CAD) / Canadian dollar (CAD)" instead of the pound: the Arabic word for pound is on the domain denylist (it names a local market currency) |
| K06-M-19 | FIXED (53cb1d2) | As proposed |
| K06-M-20 | FIXED (60fb62a) | As proposed, also the count in TemplateDetail |
| K06-M-21 | FIXED (53cb1d2) | As proposed, same pair as A-23 |
| K06-M-22 | FIXED (60fb62a) | As proposed |
| K06-M-23 | FIXED (60fb62a) | As proposed |
| K06-M-24 | FIXED (53cb1d2) | As proposed |
| K06-M-25 | FIXED (53cb1d2) | As proposed |
| K06-M-26 | FIXED (60fb62a) | As proposed; the counters are computed from the text (94 and 132) |
| K06-M-27 | FIXED (60fb62a) | As proposed |
| K06-M-28 | FIXED (60fb62a) | As proposed |
| K06-M-29 | FIXED (53cb1d2) | As proposed |
| K06-M-30 | FIXED (60fb62a) | As proposed |
| K06-M-31 | FIXED (53cb1d2) | As proposed |
| K06-M-32 | FIXED (60fb62a) | As proposed |
| K06-M-33 | FIXED (60fb62a) | As proposed |
| K06-M-34 | FIXED (60fb62a) | As proposed |
| K06-M-35 | FIXED (53cb1d2) | As proposed, also "ومسؤولوها" → "ومالكوها" in TopNav |
| K06-M-36 | FIXED (60fb62a) | As proposed, also FileUpload and the Gallery guideline |
| K06-M-37 | FIXED (60fb62a) | As proposed |
| K06-M-38 | FIXED (60fb62a) | As proposed |
| K06-M-39 | FIXED (60fb62a) | As proposed, also the section title, the card subtitle and the guideline ("submission not confirmed") |
| K06-M-40 | FIXED (60fb62a) | As proposed |
| K06-M-41 | FIXED (60fb62a) | As proposed |
| K06-M-42 | FIXED (a3964e5) | As proposed (`list`) |
| K06-M-43 | FIXED (53cb1d2) | **improved:** the Card already shows "Process guide" as a Project Delta document of 12 Jan, so the Web home item becomes "Records policy / سياسة السجلات", Project Cedar, 2 Mar 2027 |
| K06-M-44 | FIXED (53cb1d2) | As proposed, also Footer |
| K06-M-45 | FIXED (53cb1d2) | As proposed |
| K06-M-46 | FIXED (60fb62a) | As proposed |
| K06-M-47 | FIXED (60fb62a) | As proposed |
| K06-M-48 | FIXED (60fb62a) | Same change as A-30 |

## The two points the audits left open

| Point | Decision |
|---|---|
| Closed answers in Accordion and Faq were only "…" | Short neutral answers, made from facts the cards already state: reply within 2 working days, who can see a request, an invitation for an outside reviewer, 10 MB per file |
| Phone status bar 9:41 | 10:42, the "now" of the fixture sheet, which states it for status bars too |

## Extra fix found on the way

Table showed REQ-2026-004812 as "Awaiting payment"; the fixture sheet and the other cards say "Confirmed". Fixed in 53cb1d2.

## Looked at and left on purpose

| Place | Why it is correct |
|---|---|
| TreeView `map-pin` (mentioned in M-42) | It marks real regions (North region, South region); MapCard shows a map |
| Calendar icons in ButtonGroup, DatePicker, Sidebar, SegmentedControl and beside dates | They mean a calendar or a date |
| "180" in Pagination and Alert | Totals of projects and imported records, not items of one request |
| "Date" in DatePicker, InlineMessage and TemplateDocument | A date of its own (chosen date, document date), not a due date |
| Faq "within 2 hours" | Corrected in round 1 (DA-9): the Faq and the contact form are one contact path, so both now say 2 working days |
| Footer column heading "Contact" | Names the column; the link is "Contact us" |
| "Reviews" in Rating and the Testimonial card | Corrected in round 1 (DA-2): the same 4.6 / 128 record is "ratings" in TemplateDetail, so all three now say "ratings" |
| FeatureGrid "مسؤول واحد" | One point of contact, not a document owner |
| Arabic "قبل" in other sentences | It means "before" there ("before sending", "before launch"), not "by" a date |
