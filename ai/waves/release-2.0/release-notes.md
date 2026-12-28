# AK Default 2.0.0

A major version of the AK Default design system. It is for teams that use 1.0.1.

Read the migration guide before you update:
[`governance/migration.md`, section "1.0.1 → 2.0.0"](https://github.com/D-Abdullah/Ak-Core/blob/ak-default-v2.0.0/design/ak-default/governance/migration.md).
Start with its rows marked **Action**.

## What breaks

- **Three classes of the old Hero are removed** without an alias: `.ak-hero__lead`, `.ak-hero__proof` and `.ak-hero__media`. Write the
  markup of the Hero card again.
- **Many sizes and layouts change.** Display and heading type has new sizes, and Arabic headlines use IBM Plex Sans Arabic instead of Amiri.
  Tests of your own may need new assertions.
- **Also act on:** font files and their names, the menu button of TopNav below 1024 px (with a short script for browsers without invoker
  commands), legends of areas and bars, Angular icons without the
  inlined sprite, and an Expo `AkTheme` that you build yourself. The guide also has rows for copied brand files, charts, Arabic headlines in
  Amiri and builds from the source of the system.
- No token is removed or renamed.

## What is new

- Font files ship in `exports/fonts/`, with their licences.
- Three motion levels, with reveals and signature moments.
- Client themes with their own spacing, motion level and motif, and visitor preferences for text size, motion and contrast.
- A chart adapter, illustrations, email files, new components, many more page templates and four product recipes.
- One settings file for the facts of a project.
- Stricter checks in the build and in the browser.
- The overlay limit of 1.0.1 on a very low screen is closed: at 320 × 256 px, at 100% and 200% text size, overlays fit or scroll (checked
  in Chromium only).
- Three texts below the minimum contrast are repaired, one of them (the Arabic line of the Cover card) also in 1.0.1.

## Licence and contrast figures

- AK-Core and AK Default are now released under the MIT License; the text is in
  [`LICENSE`](https://github.com/D-Abdullah/Ak-Core/blob/ak-default-v2.0.0/LICENSE), and the archive holds a copy. The fonts keep their own
  licence (OFL-1.1). The other third-party material is listed in
  [`NOTICE.md`](https://github.com/D-Abdullah/Ak-Core/blob/ak-default-v2.0.0/NOTICE.md) in the root of the repository.
- The advisory APCA Lc values are no longer in the colour documentation or the build code. The separate report `qa/results/contrast-apca.md`
  and the packages `apca-w3` and `colorparsley`, added while 2.0 was built, are gone too. The WCAG 2 contrast ratios stay the rule and are
  unchanged.

## Known limits

- **The contrast check of text has blind spots.** It does not judge text inside SVG or text made by `::before` or `::after`. It does not see
  a last line under a pinned bar, or the ground that a pinned text meets further down. A result within about 2.5% of the minimum can go
  either way. All limits are in `governance/qa-report.md`, section 21.
- One minor point of that check stays open: it can report a readable text that has its own opacity under a veil (planned for 2.0.1).
- An Angular link with a click handler that is clicked before the page has hydrated does not open until the page is loaded again
  (`platforms/README.md`, rule 3).
- When only the root font size is larger (200%), the labels, hints and error messages of fields do not grow, except on a page with
  `data-ak-platform="web"`. They do grow with the large-text preference. What stands in a field grows in both cases (BL-103, planned for
  2.0.1).
- Arabic `strong` inside text of weight 700 does not stand out by weight: 700 is the heaviest font file (BL-102, planned for 2.0.1).
- Under the CSS property `zoom` (above 1, measured from 1.1 to 2; the zoom of the browser is not affected) a tall calendar or filter
  panel that the browser centres runs above and below the screen. Place it beside its control with `position-area`, or cap a centred one
  with a class of your own (guides of Filters, DatePicker and DateRangePicker; BL-099, planned for 2.0.1).
- In the sample cart, while a number outside the range is being typed, the total stays at the last valid number (BL-002, planned for
  2.0.1).
- A chart of the adapter leaves out what does not fit: a bar chart with one series writes values above its bars only when every value
  fits, else it shows the value axis; with very many values, such as a month of days on a phone, the axis names every second or third
  one, or fewer. A turned name longer than 12 times the text size, or than 40% of the picture, ends in "…". A server drawing (`renderChartSVG`) estimates text widths and may leave out a name that would overlap. The table of
  the chart has all.
- The stand-in font for Arabic, shown until IBM Plex Sans Arabic arrives, was sized only against a font on Linux (planned for 2.0.1).

## What was not tried

- The automated gate runs in Chromium. It did not run in Firefox or Safari.
- A real phone was not part of the gate. The phone test of the owner: done by the owner on 2026-12-27 on an iPhone and an Android phone, acceptable on both; there are small points that the owner did not describe, they do not hold the release; models, system versions and a result per page were not noted. The phone test was before all of the last look changes, and these were tried in Chromium only, not in Safari or Firefox and not on a phone. The owner looked at before and after pictures of the ten look fixes and approved them on 2026-12-27. The look changes of the last four points were made after that; the owner looked at before and after pictures of them and approved them on 2026-12-28.
- No screen reader was used, neither in the gate nor in the phone test. The VoiceOver and TalkBack pass is no release condition any more (PD-183).
- The Angular and Expo kits were checked by their own tests, not on a device.
- No single reader read the whole release candidate. Who read what is recorded in the repository.

## Files

`ak-default-2.0.0.tar.gz` holds the folder of the design system; `SHA256SUMS` is the checksum list of its files, the same file as inside the
archive. Check an unpacked copy inside its folder with `sha256sum --check --quiet SHA256SUMS`.
