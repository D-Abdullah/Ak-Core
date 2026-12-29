# nestjs-validation-and-errors

## Input

The global `StandardSchemaValidationPipe` checks a parameter **only when its decorator carries a schema**: `@Body({ schema })`, `@Query({ schema })`. A type annotation alone checks nothing.

A body schema in a contract package, for text that people type in any language:

```ts
export const createNoteSchema = z.strictObject({
  // NFC first, so that one word is stored in one form and the limits count what is stored.
  text: z
    .string()
    .normalize('NFC')
    .trim()
    .min(1)
    .max(500)
    .refine((text) => !text.includes('\u0000')),
});
```

- `strictObject`: an unknown field is refused, so `tenantId` or `role` sent by a caller never reaches the code.
- Zod 4.6 counts `min` and `max` in code points, as `char_length` in PostgreSQL does. Write the same limit as a `CHECK` in the migration.
- PostgreSQL text cannot hold the character NUL: without the `refine` it becomes a 500.
- Every list and every number from outside has a highest value. A query value is text: use `z.coerce` with `.int().min().max()`.
- Data from a queue, a file or another service is input too: parse it with a schema.

## Errors

Every error leaves as `application/problem+json` with `type`, `title`, `status`, `code`, `traceId`. No text of your own and no internal detail goes to the caller.

| Case | Throw |
|---|---|
| Not there, or of another tenant | `new NotFoundException()` |
| A rule says no | `new Refused('SOLD_OUT')`; the status is 409 unless you give one |
| A bug or a store that is down | nothing: let it pass, the filter answers 500 or 503 and logs it |

A new code is added in `libs/contracts/platform/src/catalogue.ts` (meaning, likely cause, first step) **and**, if an answer carries it, in `ERROR_TITLES` of `libs/contracts/platform/src/index.ts`. Its form for clients: `ak-api`.

Do not catch an error to log it and go on: the caller then hears success. Catch what you can answer, such as a named database rule with `violatedConstraint(error)`, outside the transaction that it broke, and throw the rest again.

`log.info({ businessId }, 'note.created')`: only the fields of `LOG_FIELDS`; never the text that a person typed. `warn` and `error` need a `code`.

Sources: <https://docs.nestjs.com/application/validation> and <https://zod.dev/api> (through Context7, read 2026-12-28).
