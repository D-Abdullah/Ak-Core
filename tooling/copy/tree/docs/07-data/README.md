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

The guard refuses what loses data or breaks the release that still runs: removing or renaming a column, changing its type, or a new column with a rule such as `NOT NULL`. A new column without a rule passes. A removal goes in steps. The whole list and the steps: `tooling/patterns/README.md`.

## Money and time

| | Stored | Shown |
|---|---|---|
| Money | A whole number of the smallest unit (`bigint`, for example `price_minor`) with its currency code beside it. Never a fraction | `Intl.NumberFormat` with the language and the currency |
| Point in time | `timestamptz` in the database, ISO 8601 in UTC in the API | `Intl.DateTimeFormat` with the language, in the time zone of the organization |

Never type a date, a number or an amount by hand into a text. Formats for each language: `design/ak-default/foundations/08-locale.md`. Rules for payments: `docs/standards/12-system-patterns.md`, part 4.
