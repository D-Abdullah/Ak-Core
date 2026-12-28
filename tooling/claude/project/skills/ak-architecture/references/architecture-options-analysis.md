# architecture-options-analysis

1. Write the drivers before the options, or the options choose the drivers.
2. Always put these two on the table: **do nothing**, and **the same shape as today** (a module in the existing API, a table in the existing database, a job in the existing worker).
3. A bigger option must name the limit that the small one cannot meet: a number (requests, rows, seconds, people) and where it was measured, or the requirement that states it. No number: the bigger option waits, and "look again" names that number.
4. For each option: what it costs to build, to run every month, to learn, and to leave.
5. A claim that can be tried in a day is tried in a throwaway copy (a race or load script for a limit, `ak-prototype` for a page), not argued.

The choice goes into a record: [adr-authoring](adr-authoring.md).
