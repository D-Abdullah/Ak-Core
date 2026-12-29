# test-strategy-design

A strategy here is one short page in `docs/12-quality/`: the risks of the product, the test that catches each one, and what stays untested on purpose. It is not a pyramid with percentages.

## How to write it

1. List what would hurt: another tenant's data shown, money taken twice, a job lost, a page that cannot be used in Arabic, data destroyed by a migration. Take them from the requirements and from past faults.
2. For each, the cheapest row of the table in `SKILL.md` that catches it.
3. Money, permissions, tenants, deletion and migrations get the refusal tested too: the wrong role, the other tenant, the second call, the broken input. A happy path alone proves nothing about them.
4. Write what is **not** tested and why. An honest gap is worth more than a number of coverage.

## What the skeleton gives, and what it does not

| There | Not there |
|---|---|
| Vitest 5.1.2 for `libs/` and `apps/api` | A test runner for Angular components |
| `node --test` with Playwright 1.66.1 for the page, Chromium only | Firefox and WebKit, `@playwright/test` |
| Database, queue, tenant wall, outage and migration tests of the sample | A coverage tool, a workflow that starts the application |
| Race and load scripts in `tooling/patterns/` | Stored pictures |

Where a row of the right column is needed, propose it to the owner with its cost. Do not add it on the way.

## Shape of the work

Many small tests for rules, a database test for each thing a module promises, a few page tests for the journeys that earn money or cannot be undone, one flow that goes all the way. A journey that is already proven at a lower level is not proven again through the browser.
