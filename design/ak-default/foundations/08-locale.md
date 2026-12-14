# Locale reference

Generated on every build from Intl (ICU in Node 24.16.0, ICU 78.3). Never hand-type dates, numbers or currency: format them with `Intl` (Angular: locale-aware pipes; RN: Hermes Intl) using these locale tags. Arabic uses Western digits (`-u-nu-latn`, DS-13). Hijri is an optional second line (DS-14).

| Locale | Week starts | Date (medium) | Date (short) | Time | Number | Money (sample currency XXX) | Hijri (Umm al-Qura) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `ar-EG` | Saturday | 14‏/03‏/2027 | 14‏/3‏/2027 | 8:00 م | 1,234,567.89 | ‏12,450.00 ¤ | 6 شوال 1448 هـ |
| `ar-SA` | Sunday | 14‏/03‏/2027 | 14‏/3‏/2027 | 8:00 م | 1,234,567.89 | ‏12,450.00 ¤ | 6 شوال 1448 هـ |
| `ar-AE` | Monday | 14‏/03‏/2027 | 14‏/3‏/2027 | 8:00 م | 1,234,567.89 | ‏12,450.00 ¤ | 6 شوال 1448 هـ |
| `en-US` | Sunday | Mar 14, 2027 | 3/14/27 | 8:00 PM | 1,234,567.89 | ¤12,450.00 | Shaw. 6, 1448 AH |
| `en-GB` | Monday | 14 Mar 2027 | 14/03/2027 | 20:00 | 1,234,567.89 | ¤12,450.00 | 6 Shaw. 1448 AH |

## Rules

- Default tags (DS-50): English `en-GB` with `hourCycle: 'h12'` (day-first dates, Monday-first weeks, 8:00 PM) and US spelling; Arabic `ar-EG-u-nu-latn`. The table below shows raw Intl output per tag for reference, so its en-GB time is 24-hour.
- Store dates as ISO 8601 in UTC with the record's time zone; display in the organization's zone (ui-ux-date). Samples use UTC.
- Store money as integer minor units + ISO 4217 code; display with `Intl.NumberFormat(locale, { style: 'currency', currency })`. In Arabic the currency follows the number (e.g. `12,450.00 ¤` for the sample currency `XXX`). Samples use one placeholder currency, ISO 4217 `XXX` (no currency), through the build's `{{money:…}}` placeholder (foundations/09-sample-data.md); products set their own.
- Phone numbers are stored in E.164 and shown LTR inside RTL text (DS-29).
- Ids, codes, emails, URLs and phone numbers are wrapped in an LTR isolate (`.ak-id` or `<bdi>`).
- Percentages and signed numbers inside Arabic sentences are isolated too (`+12%`, `58%`).
