# dependency-management

This is what waits for what. Packages that the code needs are a change of `package.json` (`ak-devops`, `ak-security`).

- Inside the plan: the `needs:` line of a task. `node scripts/plan/check.mjs` refuses a circle. The longest chain of needs sets the earliest end: start its first task first, and split it where a contract agreed early lets two sides run.
- Outside the plan (content, a domain, a payment provider's account, a legal answer): a task with the role `outside`, so that it shows as blocking.
- What only the owner can do also stands in `STATUS.md`, table "Waiting for the owner".
- A blocked task gets `status: blocked` and one line: blocked by what, since when, who can move it. Then take work that does not need it.
