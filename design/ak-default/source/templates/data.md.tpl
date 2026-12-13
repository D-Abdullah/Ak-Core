# Sample data (fixture sheet)

Version {{VERSION}}. Every card, template and AI prompt uses these fictional records, so the sample story never contradicts itself (audit-1 finding A1-D10; `governance/qa-report.md` §7 lists it as D-10, which is not the AK-PREP decision D-10). All names, numbers and addresses are invented. The fixtures are fictional sample data in one locale (Egypt: EGP, `+20` phone numbers) for demonstration only; the system stays market-neutral, and each product localises its own sample data (names, phone format, currency, time zone). Phone numbers use `+20 100 000 0000`; email uses `example.com`. Money is in EGP, stored as minor units; display rules in `08-locale.md`.

## Bookings

| ID | Client (EN / AR) | Event | Venue | Date and time | Guests | Total (EGP) | Paid | Balance | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `BK-2026-004812` | Mona El-Sayed / منى السيد | Wedding | Grand Nile Hall / قاعة النيل الكبرى | Sun 14 Mar 2027, 8:00 PM | 180 | 81,000.00 | 24,300.00 (30%) | 56,700.00 | Confirmed; second payment due |
| `BK-2026-004815` | Elite Conferences Ltd. / شركة النخبة للمؤتمرات | Conference | Zamalek Garden / حديقة الزمالك | Fri 19 Mar 2027 | 120 | 45,600.00 | 0.00 | 45,600.00 | In review |
| `BK-2026-004821` | Alexandra Montgomery-Whitfield (long-name test) | Private dinner | — | Sun 14 Mar 2027 | — | 12,450.00 | 12,450.00 | 0.00 | Confirmed |

## BK-2026-004812 in detail

- Gold package: EGP 450 per guest × 180 = **81,000.00**, VAT 14% included (**9,947.37** of the total; shown rounded as 9,947).
- First payment 30% = **24,300.00** (paid). Balance **56,700.00** = two payments of **28,350.00**: the second is due **7 March 2027**, the last before the event.
- Cancellation is free up to 7 days before the event; "today" (4 March) is 10 days before, so cancelling now refunds the **24,300.00** paid.

## Venues

| Venue (EN / AR) | Capacity | From (per guest) | Parking | Cancellation |
| --- | --- | --- | --- | --- |
| Grand Nile Hall / قاعة النيل الكبرى | 100–400 | EGP 280 (Essential; Gold 450, Platinum 720) | 120 cars, free | Free up to 7 days before |
| Zamalek Garden / حديقة الزمالك | up to 220 | EGP 380 | — | — |
| Maadi Terrace / تراس المعادي | up to 150 | EGP 320 | — | — |

## Other fixtures

- Packages are per venue. PricingTable shows Grand Nile Hall's packages (Essential 280, Gold 450, Platinum 720 per guest); each venue's "From" price is its own Essential package.

- Invoices use `INV-2026-0004xx` and belong to the invoices story in DataGrid, not to the bookings above. KPI figures (KpiStat, ChartKit: yearly bookings, monthly revenue) are illustrative aggregates for the whole business, not sums of the three bookings above.
- Support references use `ERR-xxxx-xx`. Times shown "now" use 10:42 AM; "today" is 4 March 2027 in APP and Admin samples.
- Brand: "Brand name" / "اسم العلامة". Logos and testimonials are labelled fictional (DS-39).

Changing a fixture: update this file first, then every card that shows the record, in both languages.
