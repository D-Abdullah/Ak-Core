# Locale reference

Generated on every build from Intl (ICU 78.3). Never hand-type dates, numbers or currency: format them with `Intl` (Angular: locale-aware pipes; RN: Hermes Intl) using the tag in the first column: it is the exact tag that produced the row. Arabic uses Western digits (`-u-nu-latn`, DS-13). Hijri is an optional second line (DS-14): the same tag with the calendar `islamic-umalqura`, for example `ar-SA-u-ca-islamic-umalqura-nu-latn`; every other date column uses the Gregorian calendar (`calendar: 'gregory'`).

| Locale tag | Week starts | Date (medium) | Date (short) | Time | Number | Money (sample currency XXX) | Hijri (Umm al-Qura) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `ar-EG-u-nu-latn` | Saturday | 14‏/03‏/2027 | 14‏/3‏/2027 | 8:00 م | 1,234,567.89 | ‏12,450.00 ¤ | 6 شوال 1448 هـ |
| `ar-SA-u-nu-latn` | Sunday | 14‏/03‏/2027 | 14‏/3‏/2027 | 8:00 م | 1,234,567.89 | ‏12,450.00 ¤ | 6 شوال 1448 هـ |
| `ar-AE-u-nu-latn` | Monday | 14‏/03‏/2027 | 14‏/3‏/2027 | 8:00 م | 1,234,567.89 | ‏12,450.00 ¤ | 6 شوال 1448 هـ |
| `en-US` | Sunday | Mar 14, 2027 | 3/14/27 | 8:00 PM | 1,234,567.89 | ¤12,450.00 | Shaw. 6, 1448 AH |
| `en-GB` | Monday | 14 Mar 2027 | 14/03/2027 | 20:00 | 1,234,567.89 | ¤12,450.00 | 6 Shaw. 1448 AH |

## Rules

- Default tags (DS-50): English `en-GB` with `hourCycle: 'h12'` (day-first dates, Monday-first weeks, 8:00 PM) and US spelling; Arabic `ar-EG-u-nu-latn` (day-first dates, Saturday-first weeks). The table above shows raw Intl output per tag for reference, so its en-GB time is 24-hour; `exports/locale/format.ts` applies the 12-hour default.
- Store dates as ISO 8601 in UTC with the record's time zone; display in the organization's zone (ui-ux-date). Samples use UTC.
- Store money as integer minor units + ISO 4217 code; display with `Intl.NumberFormat(locale, { style: 'currency', currency })`. In Arabic the currency follows the number (e.g. `12,450.00 ¤` for the sample currency `XXX`). Samples use one placeholder currency, ISO 4217 `XXX` (no currency), through the build's `{{money:…}}` placeholder (foundations/09-sample-data.md); products set their own.
- Phone numbers are stored in E.164 and shown LTR inside RTL text (DS-29).
- Ids, codes, emails, URLs and phone numbers are wrapped in an LTR isolate: `.ak-id` or `<bdi dir="ltr">`. A bare `<bdi>` takes its direction from the first strong letter, so use it only where that is wanted, for example around a person's name.
- Percentages and signed numbers inside Arabic sentences are isolated too (`+12%`, `58%`).
