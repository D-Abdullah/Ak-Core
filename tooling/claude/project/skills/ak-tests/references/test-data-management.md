# test-data-management

## Where the data comes from

| Data | Rule |
|---|---|
| Test database `app_test` | Emptied by every `startTestSystem` or `freshDatabase`. It refuses a name without `_test` at the end. Never point `TEST_DATABASE_URL` at data that anybody needs |
| Local database `app` | Holds the sample rows (`ping.sample.ts`) and whatever `flow-test.sh` and you added. A test must not depend on it |
| Real data of customers or staff | Never copied into a test, a fixture or a screenshot. Invented names and numbers only. A sanitised copy of real data needs a yes of the owner and is still treated as personal data |

## Making tests independent

- A new tenant for every test (`tenantIdSchema.parse(randomUUIDv7())`), so that no test sees the rows of another one. The order of files and tests can change.
- IDs that a test compares are fixed values, not `new Date()` or random ones; where the code makes them, compare the shape.
- Each test makes what it needs, in the test or in a helper of the testkit. No row that "another test left".
- Module state lives longer than a test: a "warn once" flag, a cache, a changed switch. Put it back in `afterEach`.

## Values that must be among the data

Arabic text with Arabic digits, mixed Arabic and English (`طلب رقم ١٢ (test)`), the longest allowed text, zero and one row and many rows, two tenants, the same key twice, a time on both sides of midnight in the time zone of the business.
