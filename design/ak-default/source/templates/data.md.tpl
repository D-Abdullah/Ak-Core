# Sample data (fixture sheet)

Version {{VERSION}}. Every card, template and AI prompt uses these fictional records, so the sample story never contradicts itself (audit-1 finding A1-D10; `governance/qa-report.md` §7 lists it as D-10, which is not the AK-PREP decision D-10). All names, numbers and addresses are invented.

The fixtures are **domain-free** (1.0.0 content pass, CONFLICT-PREP-023): they describe a neutral workspace of records, requests, projects, documents, members and tasks, never a market or a product type. Products replace them with their own sample data. `source/build.ts` fails the build when a denylisted domain term appears in a card, a component README, a foundation or an export (lint `domain-terms`).

## Placeholders

| What | Value | Rule |
| --- | --- | --- |
| Currency | ISO 4217 `XXX` ("no currency") | One key (`currency` in `source/project-settings.json`); cards write `{{money:81000.00}}` and the build formats it with `Intl.NumberFormat` in the card's locale: `¤81,000.00` (en-GB), `81,000.00 ¤` (ar-EG, currency after the number). Verified: Node 24 Intl formats `XXX` with the generic currency sign `¤`. Money is stored as minor units; display rules in `08-locale.md`. |
| Email | `name@example.com` | `example.com` is reserved for documentation (RFC 2606). An incomplete address in an error sample is `name@` (no domain; `name@example` would be valid for a browser). Organization mailboxes use `hello@` and `billing@`; the wrapping test in List uses one long local part. |
| Phone | `+00 000 000 0000` | Not a real country code and not tied to any market; products use their own format. |
| Address | 1 Example Street, Example City / 1 شارع المثال، مدينة المثال | Fictional. |
| Time zone | UTC in the single-component cards (TimePicker also shows the same time at UTC+1, to teach the hint); UTC+02:00 in the request story of the template pages | Products set their own. |
| Brand | "Brand name" / "اسم العلامة" | Logos and testimonials are labelled fictional (DS-39). |

## People (fictional)

| English | Arabic | Role in samples |
| --- | --- | --- |
| Layla Hassan | ليلى حسن | Requester of `REQ-2026-004812` |
| Omar Nabil | عمر نبيل | Reviewer, team lead |
| Sara Ali | سارة علي | Team member, assignee |
| Karim Adel | كريم عادل | Support, replies to messages (TemplateAbout) |
| Example Organization Ltd. | شركة المثال المحدودة | Organization account |
| Alexandra Montgomery-Whitfield | ألكسندرا مونتغمري-ويتفيلد | Long-name test |
| Fatima-Alexandra Montgomery-Whitfield-Abdelrahman | فاطمة الزهراء عبد الرحمن محمود الحسيني الأنصاري | Very long name in both languages; only for wrapping tests (List). The two names test length and are not a translation of each other |

## Requests

| ID | Requester (EN / AR) | Title | Project | Due | Items | Estimate | Final | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `REQ-2026-004812` | Layla Hassan / ليلى حسن | Annual report review / مراجعة التقرير السنوي | Project Atlas / مشروع أطلس | Sun 14 Mar 2027, 8:00 PM | 3 | ¤81,000.00 | ¤81,000.00 | Confirmed; reviewer's question awaits a reply by 7 March |
| `REQ-2026-004815` | Example Organization Ltd. / شركة المثال المحدودة | Policy update / تحديث السياسة | Project Cedar / مشروع الأرز | Fri 19 Mar 2027 | 2 | ¤45,600.00 | ¤0.00 | In review |
| `REQ-2026-004821` | Alexandra Montgomery-Whitfield (long-name test) | Data export / تصدير البيانات | — | Sun 14 Mar 2027 | — | ¤12,450.00 | ¤12,450.00 | Confirmed |
| `REQ-2026-004830` | Layla Hassan / ليلى حسن | Annual report 2026, second review / مراجعة ثانية للتقرير السنوي 2026 | Project Atlas / مشروع أطلس | — | 2 files | — | — | Submitted (TemplateFlowStates confirmation) |

Totals: the three dated requests amount to **¤139,050.00** (TemplateAdminList KPI "Requests value", DataGridAdvanced March group).

## REQ-2026-004812 in detail

- Document: Annual report 2026 (48 pages, owner Omar Nabil, updated 4 March 2027). Reviewer: Omar Nabil. Attachments: 2 files.
- The reviewer asked a question on 3 March; the requester's reply is due **7 March 2027** ("Reply due in 3 days" on 4 March).
- The request can be edited until the review starts; after that the requester adds a comment and the reviewer updates the request.

## The request story of the template pages

The template pages tell one story about numbered requests, separate from the `REQ-2026-…` records above. The numbers and titles are also listed in `source/checks.ts` (`SAMPLE_REQUESTS`), which the build reads against every page.

| Number | Title (EN / AR) | From | With | Status | Reply by |
| --- | --- | --- | --- | --- | --- |
| 1031 | Archive the 2025 files / أرشفة ملفات 2025 | Layla Hassan | Omar Nabil | Confirmed | 24 Feb 2027 |
| 1036 | Name plates for the offices / لوحات أسماء المكاتب | Example Organization Ltd. | Nobody yet | Received | 9 Mar 2027 |
| 1038 | Figures for the annual report 2026 / أرقام التقرير السنوي 2026 | Layla Hassan | Omar Nabil | In review | 8 Mar 2027 |
| 1039 | Quality checklist / قائمة فحص الجودة | Example Organization Ltd. | Omar Nabil | In review | 7 Mar 2027 |
| 1042 | Confirm the reading room floor plan / تأكيد مخطط غرفة القراءة | Layla Hassan | Omar Nabil | Waiting for a detail | 3 Mar 2027 |
| 1045 | Update the records policy / تحديث سياسة السجلات (Project Cedar) | Layla Hassan | Nobody yet | Received | 5 Mar 2027 |
| 1046 | Add two power sockets by the reading tables / إضافة مقبسَي كهرباء قرب طاولات القراءة | The reader of the step flow | Omar Nabil | Just sent | 2 working days |
| 1051 | Annual report review / مراجعة التقرير السنوي | Layla Hassan | — | Paid | 14 Apr 2027 (the review starts on 7 Apr) |

- **1042** (Project Atlas): sent 1 March 9:12 AM, taken by Omar Nabil at 9:40 AM, asked for the width of the emergency exit 2 March 11:05 AM, answered (1.20 m) at 2:20 PM, confirmed 3 March 10:30 AM. A page shows the moment it stands at: the staff pages and the request page are at 2 March.
- **1045** has nobody on it on every staff page, so no message addresses its reader as its owner. The due date reminder of the email template is about **1039**, which is with its reader.
- **1051**, cart to invoice: Annual report review ¤450, Second review ¤300, Data export ¤150, subtotal ¤900, member discount -¤90, tax (sample rate 15%) ¤121.50, processing fee ¤18, total **¤949.50**. Paid 4 April 2027; invoice `INV-2027-0042`.
- The product page offers the same service at ¤450 for one review and ¤750 for two, with the data export at ¤150.

## Projects

| Project (EN / AR) | Owner | Open requests | Updated |
| --- | --- | --- | --- |
| Project Atlas / مشروع أطلس | Omar Nabil | 12 | 4 Mar 2027 |
| Project Cedar / مشروع الأرز | Sara Ali | 5 | 2 Mar 2027 |
| Project Delta / مشروع دلتا | Omar Nabil | 3 | 25 Feb 2027 |

## Chart figures

The two charts of ChartKit, July to December 2026, for the whole workspace. Revenue and target are in millions (¤ M).

| | Jul | Aug | Sep | Oct | Nov | Dec |
| --- | --- | --- | --- | --- | --- | --- |
| Requests | 60 | 80 | 120 | 100 | 50 | 140 |
| Revenue | 0.48 | 0.68 | 0.77 | 0.98 | 0.94 | 1.24 |
| Target | 0.85 | 0.90 | 0.95 | 1.00 | 1.05 | 1.10 |

## How to draw a chart

- **Two words, two jobs.** `color-dataviz-*` holds the colours of charts, `chart-*` holds their shapes: line widths, points, bars, the fill under a line, grid lines and height (ADR-0023). A chart uses both and no value of its own.
- **Every chart has three texts:** a title, one sentence that says what the reader should see, and the same numbers as a table (`<details class="ak-chart__data">`, which works without a script).
- **The drawing follows its container.** Positions are percentages of the plot. Never scale a finished drawing with a `viewBox`: its text shrinks with it. Chart text keeps its size, 12 px in English and 13 px in Arabic, also on a phone; the floor is 11 px.
- **When labels do not fit,** name every second step. A bar with its value above it needs no value axis (`data-ticks="none"`).
- **Never colour alone.** Every series has its name in the legend and beside the line, and a second series is dashed. One series per chart takes the emphasis width.

## Other fixtures

- Plans (PricingTable, Card, PriceDisplay) are priced per request: Basic ¤280, Standard ¤450, Advanced ¤720; prices include tax and no rate is shown (no market tax rate in samples).
- The pricing page template sells monthly plans instead: Basic ¤120, Standard ¤450, Advanced ¤900 a month (¤1,200, ¤4,500, ¤9,000 a year), tax included.
- The one rate in the samples is the 15% of the 1051 purchase pages and its invoice; they label it as a sample rate.
- Invoices use `INV-2026-0004xx` and belong to the invoices story in DataGrid, not to the requests above. The one exception is `INV-2027-0042`, the invoice of request 1051. KPI figures (KpiStat, ChartKit, DataViz: yearly requests, monthly totals, requests by project) are illustrative aggregates for the whole workspace, not sums of the three requests above.
- Documents use the AK-Core ID scheme (`BR-01`, `FR-001`, `NFR-01`, `ADR-0001`; foundation `11-document-standards.md`); IDs in samples are fictional.
- Support references use `ERR-xxxx-xx`. Times shown "now" use 10:42 AM (phone status bars: 10:42); "today" is 4 March 2027 for the `REQ-2026-…` records; the request story pages stand at their own day in early March 2027 (see above).

Changing a fixture: update this file first, then every card that shows the record, in both languages.
