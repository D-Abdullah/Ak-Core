# AK Default 1.0.1, Round 3: design and copy audit of a5e0757

**Result: 5 findings are open: 1 major, 2 minor and 2 nit, with no blocker.** DA2-1, DA2-3, DA2-4, DA2-5 and DA2-6 are closed. DA2-2 is closed for the defect I reported but its fix created a new problem (DA3-2). One of the five new findings, DA3-1, comes from the fix for DA2-6.

All paths are under `<scratch>/ak-default-1.0.1/design/ak-default/` unless noted. My screenshots are in the new scratch folder `<scratch>/da3-egl6`, made from `git archive a5e0757`. I did not touch the tree and I did not run the gate.

## 1. Round-2 findings

| ID | Status | Evidence |
|---|---|---|
| DA2-1 Avatar group in hc | Closed | Avatar viewed in light, dark and hc-dark at 390 and in hc at 320 and 390. Every group member has a visible ring and the initials "AM", "LH", "ON" and "+3" are whole. Neutral avatars have an edge in hc and hc-dark (`source/components.css`, the `.ak-avatars` rules). |
| DA2-2 SwipeActions at 320 | Closed, but see DA3-2 | The open-row name is now one line with an ellipsis and has a `title` (`SwipeActions/preview.html:17,27`). There are no mid-word breaks. The result at 320 is a 3-letter stub. |
| DA2-3 pointer-target docs | Closed | `source/model.ts:294` and `README.md:84` now say "on every platform" and list the controls. |
| DA2-4 "Check requests" | Closed | It is now a Link-pattern link with `target="_blank" rel="noopener"`, a hint and a mirrored external icon, in both languages (TemplateFlowStates, hc at 320). The README says "opens in a new tab, so the form stays as it is". The idempotency sentence is now marked "not visible in the card". |
| DA2-5 glossary week start | Closed | `foundations/10-content-glossary.md:3` names en-GB Monday-first and ar-EG Saturday-first. It now agrees with `foundations/08-locale.md:7` and the Arabic calendars. |
| DA2-6 TypeSpecimen mode tiles | Closed | At 1280 the tiles split 4 and 4 and a row never mixes the languages. At 320 and 390 there is one tile per row. |

## 2. New findings

### DA3-1 · major · TypeSpecimen: `overflow-wrap: anywhere` breaks Arabic words, numbers and English display words
- **File:** `components/TypeSpecimen/preview.html:11` (the card CSS; the fix for DA2-6 and the TypeSpecimen inline-style fix touched this block). The generating code is in `source/build.ts` and `source/preview.css`.
- **What the user sees:** In the mixed-direction table at 320, 390 and 1280:
  - The Arabic header "الكمية" splits into "الك / مي / ة" and "السعر" into "السع / ر".
  - The prices split: "48,000.00" becomes "48,0 / 00.0 / 0" at 320 and "48,00 / 0.00" at 390.
  - At 1280 "الكمية" splits as "الكمي / ة" and English "Qty" as "Qt / y".
  - The currency sign "¤" drops to its own line under "48,000.00" in both languages, at all widths.
  - At 320, the English display words "confidence" (display-2xl) and "Precision" (display-xl) also split mid-word.
- **Cause:** `overflow-wrap: anywhere` on `.card` shrinks every column's minimum width to one character, so the table collapses.
  - Test: the same card with `overflow-wrap: normal` keeps all words and numbers whole at 390 and 1280. The long Arabic text wraps normally.
  - The scan below flags only this card.
- **Recommendation:**
  - Restrict `overflow-wrap: anywhere` to the type-scale rows (`.row`). They are the ones that would otherwise overflow.
  - Keep `.card th, .card td` at `overflow-wrap: normal`.
  - Make prices `white-space: nowrap`, or use a no-break space before "¤".
  - If the display rows must not scroll sideways, use `overflow-wrap: break-word`, not `anywhere`, or accept the documented 420 px limit in `qa/accepted.json`.
- **testToProve:** At 320, 390 and 1280 in AR and EN, no word of 4 or more characters in TypeSpecimen is split across lines. My scan (`ovf3.mjs`, which checks every word with 4 or more characters) must print nothing for TypeSpecimen.
- **Confidence:** high.

### DA3-2 · minor · SwipeActions: the open row shows only a 3-letter stub of the name at 320, and the full name sits in a `title`
- **File:** `source/components.css:1161`, `components/SwipeActions/preview.html:17,27`. Card platform: APP only (README line 5).
- **What the user sees:** At 320, in hc and light, the open row shows "Ale…" and "ألك…" next to the avatar. The caption "الفريق 4" wraps to "الفريق" and "4". At 390 the name is readable. The DA-14 purpose, to see whose row the actions change, is only met by the avatar letter.
- **Why it matters:** The fix leans on the `title` attribute, which touch devices do not show, and SwipeActions is touch-only.
- **Recommendation:** Pick one.
  - (a) Reduce `--ak-swipe-action` below 360 px to 1.4 touch targets, which leaves about 20 px more for the name.
  - (b) Keep `white-space: normal` for the name, with `overflow-wrap: break-word` so only a word longer than the line breaks. Cap the lines with `line-clamp: 2`.
  - (c) State in the README that the open row hides most of the name by design, and give an `aria-label` equivalent.
  - Also add `white-space: nowrap` to the caption.
- **testToProve:** At 320 in AR and EN, the open row shows at least the first word of the name, and the caption stays on one line.
- **Confidence:** medium.

### DA3-3 · minor · Signed numbers are not isolated in Arabic, so the sign lands on the wrong side
- **Files:** `components/Avatar/preview.html` (the Arabic group, the overflow chip `+3`; template `source/previews/Avatar.html.tpl:11`). `components/DataViz/preview.html:40` (`<span>−40%</span>`, `<span>+40%</span>`).
- **What the user sees:** In the Arabic panel the chip shows "3+" and the diverging scale shows "40%−" and "40%+". In English they read "+3", "−40%" and "+40%".
- **Rule broken:** `foundations/08-locale.md:20` says signed numbers and percentages in Arabic pages are isolated (`+12%`).
- **Recommendation:** Wrap them in `<bdi dir="ltr">+3</bdi>` and `<bdi dir="ltr">−40%</bdi>`. For DataViz, fix it in the shared source.
- **testToProve:** In an RTL document the chip reads "+3" and the scale ends read "−40%" and "+40%" with the sign on the left of the number. Add a lint case for a bare signed number in RTL text.
- **Confidence:** high.

### DA3-4 · nit · ColorRoles, Arabic panel: English sentences show their final period at the start
- **File:** `components/ColorRoles/preview.html`, the Arabic panel specimen.
- **What the user sees:** "color-text-secondary — supporting copy on surface." displays as ".supporting copy on surface" with the period at the left. The English sentences sit unisolated in an RTL block.
- **Recommendation:** Give those specimen lines `dir="ltr"`, or isolate them with `<bdi dir="ltr">`.
- **testToProve:** The period appears after the last word in the RTL panel.
- **Confidence:** medium.

### DA3-5 · nit · DatePicker hint at 320 splits the Hijri date at the day number
- **File:** `components/DatePicker/preview.html` (the hint line).
- **What the user sees:** In English "· 6" stays at the end of the first line and "Shawwal 1448 AH" starts the next.
- **Recommendation:** Use no-break spaces in the Hijri date format (day, month, year, "AH"). The same function feeds `exports/locale/format.ts`, so fix it there.
- **testToProve:** No line break between "6" and "Shawwal" at 320.
- **Confidence:** medium.

## 3. Checks run

| Check | Result |
|---|---|
| Diff `02fd03e..a5e0757`: the 5 preview files (ColorRoles, DataViz, SwipeActions, TemplateFlowStates, TypeSpecimen), 39 README changes, and the `components.css` diff | Read in full |
| Triage r2 (source) | Read; the six DA2 rows match what I saw |
| Automated scan of all 112 previews: horizontal overflow, and any word of 4 or more characters split across lines. 8 mode/direction combinations (light, dark, hc and hc-dark, each with a direction), 320 and 390 px, 896 renders | Only TypeSpecimen is flagged for split words (DA3-1). Cover overflows (accepted). Nothing else |
| Screenshots: ColorRoles, DataViz, TypeSpecimen, SwipeActions, TemplateFlowStates, Avatar and Button, in 4 modes at 320, 390 and 1280 (84 PNGs) | Taken. Viewed: ColorRoles light 320 and hc 320 (Arabic panel), DataViz hc 320 and light 1280, TypeSpecimen light 320 and hc-dark 1280, SwipeActions hc 320, Avatar in 4 modes at 390 |
| Screenshots: SplitButton, ButtonGroup, DatePicker, DateRangePicker, Checkbox, Radio, Slider, BulkActionsBar, CtaBand, Drawer, SegmentedControl, Tabs, Table, DataGrid, Link, Breadcrumbs, TopNav in hc and light at 320 and 390 | Taken (hc and light only, not dark or hc-dark; 320 and 390 only, not 1280). Viewed: SplitButton (4 modes), DatePicker, DateRangePicker, Checkbox, Radio, BulkActionsBar, CtaBand |
| SplitButton in hc and hc-dark | Divider between the label and the caret is visible in primary and secondary, in AR and EN. Pass |
| DateRangePicker hc: range days | Dashed outline on days 11 to 13, selected ends are filled. RTL order is correct (start at the right) |
| Arabic and English copy | The changed text matches meaning. The DataViz fixture mixes Latin and Arabic project names (Orbit, Project B) outside the fixture sheet. It is a deliberate mixed-script specimen, so I did not file it |

## 4. Not checked

- No native Arabic review of wording (still open). "مراجعة الطلبات" for "Check requests" also reads as the request type "Review".
- Not every card was viewed. Those not listed above were checked only by the scan, which catches overflow and split words but not weak hierarchy or colour.
- Not viewed: the dark and hc-dark modes of the second screenshot set, 1280 px for that set, the frozen header of DataGrid and Table, Slider thumbs, the closing Drawer, and a disabled checked or mixed checkbox. The Checkbox card shows only a disabled unchecked box, so the disabled mark rule (`.ak-check ... :disabled:is(:checked, :indeterminate)::after`) has no example in the card.
- Forced colours were judged by eye in the hc tokens. I did not use a real Windows forced-colors session.
- No screen reader output, no real touch or swipe gesture, no keyboard walk of the changed cards.
- I did not re-run the gate or the QA runner. I did not check the platform files (`platforms/`) or `qa/` changes.
- Known and not filed: calendar day width on a narrow phone, the 10 s toast with an action, and the "2 working days" assumption.
