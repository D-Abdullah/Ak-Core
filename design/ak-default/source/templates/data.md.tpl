# Sample data (fixture sheet)

Version {{VERSION}}. Every card, template and AI prompt uses these fictional records, so the sample story never contradicts itself (audit-1 finding A1-D10; `governance/qa-report.md` §7 lists it as D-10, which is not the AK-PREP decision D-10). All names, numbers and addresses are invented.

The fixtures are **domain-free** (1.0.0 content pass, CONFLICT-PREP-023): they describe a neutral workspace of records, requests, projects, documents, members and tasks, never a market or a product type. Products replace them with their own sample data. `source/build.ts` fails the build when a denylisted domain term appears in a card, a component README, a foundation or an export (lint `domain-terms`).

## Placeholders

| What | Value | Rule |
| --- | --- | --- |
| Currency | ISO 4217 `XXX` ("no currency") | One constant (`SAMPLE_CURRENCY` in `source/build.ts`); cards write `{{money:81000.00}}` and the build formats it with `Intl.NumberFormat` in the card's locale: `¤81,000.00` (en-GB), `81,000.00 ¤` (ar-EG, currency after the number). Verified: Node 24 Intl formats `XXX` with the generic currency sign `¤`. Money is stored as minor units; display rules in `08-locale.md`. |
| Email | `name@example.com` | `example.com` is reserved for documentation (RFC 2606). |
| Phone | `+00 000 000 0000` | Not a real country code and not tied to any market; products use their own format. |
| Address | 1 Example Street, Example City / 1 شارع المثال، مدينة المثال | Fictional. |
| Time zone | UTC | Products set their own. |
| Brand | "Brand name" / "اسم العلامة" | Logos and testimonials are labelled fictional (DS-39). |

## People (fictional)

| English | Arabic | Role in samples |
| --- | --- | --- |
| Layla Hassan | ليلى حسن | Requester of `REQ-2026-004812` |
| Omar Nabil | عمر نبيل | Reviewer, team lead |
| Sara Ali | سارة علي | Team member, assignee |
| Example Organization Ltd. | شركة المثال المحدودة | Organization account |
| Alexandra Montgomery-Whitfield | ألكسندرا مونتغمري-ويتفيلد | Long-name test |

## Requests

| ID | Requester (EN / AR) | Title | Project | Due | Units | Total | Paid | Balance | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `REQ-2026-004812` | Layla Hassan / ليلى حسن | Annual report review / مراجعة التقرير السنوي | Project Atlas / مشروع أطلس | Sun 14 Mar 2027, 8:00 PM | 180 | ¤81,000.00 | ¤24,300.00 (30%) | ¤56,700.00 | Confirmed; second payment due |
| `REQ-2026-004815` | Example Organization Ltd. / شركة المثال المحدودة | Team workshop / ورشة الفريق | Project Cedar / مشروع الأرز | Fri 19 Mar 2027 | 120 | ¤45,600.00 | ¤0.00 | ¤45,600.00 | In review |
| `REQ-2026-004821` | Alexandra Montgomery-Whitfield (long-name test) | Data export / تصدير البيانات | — | Sun 14 Mar 2027 | — | ¤12,450.00 | ¤12,450.00 | ¤0.00 | Confirmed |

## REQ-2026-004812 in detail

- Standard plan: ¤450 per unit × 180 = **¤81,000.00**, tax 14% included (**¤9,947.37** of the total; shown rounded as ¤9,947).
- First payment 30% = **¤24,300.00** (paid). Balance **¤56,700.00** = two payments of **¤28,350.00**: the second is due **7 March 2027**, the last before the due date.
- Cancellation is free up to 7 days before the due date; "today" (4 March) is 10 days before, so cancelling now refunds the **¤24,300.00** paid.

## Projects

| Project (EN / AR) | Members | From (per unit) | Storage | Cancellation |
| --- | --- | --- | --- | --- |
| Project Atlas / مشروع أطلس | 100–400 | ¤280 (Basic; Standard 450, Advanced 720) | 120 GB, included | Free up to 7 days before |
| Project Cedar / مشروع الأرز | up to 220 | ¤380 | — | — |
| Project Delta / مشروع دلتا | up to 150 | ¤320 | — | — |

## Other fixtures

- Plans are per project. PricingTable shows Project Atlas's plans (Basic 280, Standard 450, Advanced 720 per unit); each project's "From" price is its own Basic plan.
- Invoices use `INV-2026-0004xx` and belong to the invoices story in DataGrid, not to the requests above. KPI figures (KpiStat, ChartKit: yearly requests, monthly revenue) are illustrative aggregates for the whole workspace, not sums of the three requests above.
- Documents use the AK-Core ID scheme (`BR-01`, `FR-001`, `NFR-01`, `ADR-0001`; foundation `11-document-standards.md`); IDs in samples are fictional.
- Support references use `ERR-xxxx-xx`. Times shown "now" use 10:42 AM; "today" is 4 March 2027 in APP and Admin samples.

Changing a fixture: update this file first, then every card that shows the record, in both languages.
