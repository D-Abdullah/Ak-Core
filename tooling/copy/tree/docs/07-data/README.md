# Data

**Belongs here:** `DATA-MODEL.md`: entities, ownership, rules held by the database, growth, history, migrations, freeze record.

**Does not belong here:** Real customer data of any kind.

**Template:** [data-model.md](../standards/templates/data-model.md)

## Change the database

1. Write the change into `DATA-MODEL.md`.
2. Go to the module that owns the table, in `libs/domain/<module>/src/`. Add the column to its entity, and a new migration class beside it. Never edit a migration that has run. The sample shows both in one file: `libs/domain/ping/src/ping.entity.ts`.
3. Put the class into the `migrations` list of that module. A new module also needs a line in `apps/api/src/database.ts`.
4. Let the guard read it: `docker compose run --rm --build tools node tooling/patterns/migration-guard.mjs`.
5. Apply it on your machine: `docker compose up --build --wait`. It runs the new migrations before the API starts.

The guard refuses what loses data or breaks the release that still runs: removing or renaming a column, changing its type, or a new column with a rule such as `NOT NULL` and no default. A new column without a rule passes, and so does `NOT NULL` with a default that is never NULL (a literal, `now()`). A removal goes in steps. The whole list and the steps: `tooling/patterns/README.md`.

## Money and time

| | Stored | Shown |
|---|---|---|
| Money | A whole number of the smallest unit (`bigint`, for example `price_minor`) with its currency code beside it. Never a fraction | `Intl.NumberFormat` with the language and the currency, after the step below |
| Point in time | `timestamptz` in the database, ISO 8601 in UTC in the API | `Intl.DateTimeFormat` with the language, in the time zone of the organization |

**From stored to shown.** The stored number is not the amount: `12345` is 123.45 US dollars, 12345 yen or 12.345 Kuwaiti dinars. A currency has 0, 2 or 3 decimal places (a few special codes have 4). The sample only stores and sends the whole number (`libs/domain/ping/src/stock/`), and no page shows money yet. When yours does:

```js
// places: the decimals of the currency by ISO 4217, such as USD 2, JPY 0, KWD 3
const money = (minor, currency, places, language) =>
  new Intl.NumberFormat(language, { style: 'currency', currency, minimumFractionDigits: places, maximumFractionDigits: places })
    .format(`${minor}E-${places}`); // exact also for very large amounts: nothing is divided as a fraction
```

`money(12345, 'USD', 2, 'en-GB')` gives `US$123.45`, `money(12345, 'JPY', 0, 'en-GB')` gives `JP¥12,345`, and `money(12345, 'KWD', 3, 'en-GB')` gives `KWD 12.345`. Keep the decimals of each currency of your product in one place, as your payment provider counts them. Do not ask `Intl` for them: for some currencies, such as `HUF` and `IQD`, it shows no decimals although ISO 4217 gives them some.

Never type a date, a number or an amount by hand into a text. Formats for each language: `design/ak-default/foundations/08-locale.md`. Rules for payments: `docs/standards/12-system-patterns.md`, part 4.
