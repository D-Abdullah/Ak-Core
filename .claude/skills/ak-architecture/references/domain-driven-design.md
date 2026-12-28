# domain-driven-design

Use it to cut modules and name things, not to add classes.

1. **Words first.** One word for one thing, in Arabic and in English, in the glossary of `docs/02-business/BRS.md`. The code uses the English word. One word with two meanings is a sign of two contexts.
2. **One context, one folder** in `libs/domain`. Each table has one owner module. Another module asks its public entry or reacts to its event; it never queries the table and never imports the entity.
3. **What must be true together is changed in one transaction of one module**, and held by the database where it can (`ak-database`).
4. Between modules, pass IDs, not copies of records.
5. A simple list and form needs no aggregates, value objects or factories. A rule with states or money earns a class of its own with a test.
