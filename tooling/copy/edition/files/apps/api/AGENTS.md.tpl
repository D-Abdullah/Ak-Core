# Backend, worker and shared libraries

Applies to `apps/api`, `apps/worker` and `libs/`. Project rules: [AGENTS.md](../../AGENTS.md).

- The backend follows the approved pages. No backend code before the owner has approved the database design.
- One feature goes the whole way: tables, rules, API, tests, connected to its page, behind its switch.
- The API contract is written first, and pages use mock data made from it. A change of the contract is written there before the code.
- Every request checks on the server who asks and what they may do. Tenant data never crosses tenants.
- A migration can be undone, or says how to recover. Never run one against a database that is not local; CI does that.
- Logs carry no secrets and no personal data.
- Sign-in, permissions, money, secrets, migrations and deletion are high risk: two reviewers.
