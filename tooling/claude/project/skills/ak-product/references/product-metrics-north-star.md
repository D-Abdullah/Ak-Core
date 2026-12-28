# product-metrics-north-star

One main measure that rises only when users get what they came for, and one `KPI-NN` or more per goal. Each has baseline, target, date, owner and method (BRS check BR1, `docs/standards/02-brs.md`).

Write the calculation so that two people get the same number:

| Line | Example |
|---|---|
| What is counted | Bookings that were attended |
| Divided by | Bookings whose time passed in the period |
| Left out | Test and staff accounts, bookings cancelled in time |
| Period and zone | Calendar week, Sunday to Saturday, the business's time zone |
| Nothing to divide by | The week shows "no data", not 0% |
| Per company | One value for each tenant; a total only for those allowed to see all |

- No baseline yet: an open question with who counts it and until when. Never a guessed number.
- Each measure that software takes needs an event that records it: an `FR` row in the SRS (check SR11).
- Counts of sign-ups, visits or downloads alone say nothing about the goal. An event holds no personal data that the measure does not need.
