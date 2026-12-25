# Backend, worker and shared libraries

Applies to `apps/api`, `apps/worker` and `libs/`. Project rules: [AGENTS.md](../../AGENTS.md).

- Order for each feature: approved page with mock data, then the contract of the feature from that page, then its backend.
- No feature code before the owner has approved the database design. The skeleton that is there from the first day is not a feature.
- One feature goes the whole way: tables, rules, API, tests, connected to its page. A setting turns it on and can turn it off again.
- A change of the contract is written in the contract before the code.
- Every request checks on the server who asks and what they may do. Tenant data never crosses tenants.
- A migration can be undone, or says how to recover. Never run one against a database that is not local; CI does that.
- Logs carry no secrets and no personal data.
- Sign-in, permissions, money, secrets, migrations and deletion are high risk: two reviewers.
