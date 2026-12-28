# Webhooks: receive and send

`webhook-signature.ts` beside this file is the code to copy into the module that owns the messages: `sign`, `verify`, `signedHeaders` and `receive`. It needs `node:crypto` only. The controller, inbox and job below use the platform of the project. Tried on the starting application on 2026-12-29: type check, lint, the calls over HTTP and the database tests. The snippets leave out what the code rules also ask: a comment at the top of each file, `/** ... */` on each export and entity field, and a README in each new library (`ak-backend`). Write the tests of the last section for your own module.

## Receive

The order, which `receive` keeps: size limit, signature over the raw bytes, time, form, then remember and answer. No call to another system before the answer.

### 1. Keep the raw bytes

`configureHttp` reads every body as JSON, so a signature over the parsed object never matches. **Stop for the owner** first: a change in `libs/kernel/`. After the yes, change `requestContext` in `libs/kernel/backend/platform/src/http.ts` so that the signed addresses, and only they, get bytes (a change in a copied part: note it, `ak-docs`):

```ts
const readRaw = express.raw({ type: () => true, limit: BODY_LIMIT });
const SIGNED_PATHS = new Set(['/api/v1/hooks/shop']);
// inside the middleware, in place of the call of readBody:
const read = request.method === 'POST' && SIGNED_PATHS.has(request.path.toLowerCase().replace(/\/$/, '')) ? readRaw : readBody;
read(request, response, (error?: unknown) => runInContext(context, () => next(error)));
```

Every signed address is one entry of `SIGNED_PATHS`; a new version of an address is a new entry. The router also takes a slash at the end and capital letters, so the list is matched without them. `BODY_LIMIT` is 16 kB. A sender with larger messages gets 413 and keeps trying: read their largest size first, and raise it for this path only.

### 2. Controller

```ts
@Controller('hooks/shop')
export class ShopHookController {
  constructor(
    private readonly inbox: ShopInbox,
    private readonly keys: ShopSecrets, // the project writes it: the secrets of this connection
  ) {}

  @Post()
  @HttpCode(200)
  async hook(@Body() body: unknown, @Req() request: { headersDistinct: Record<string, string[] | undefined> }): Promise<void> {
    const signed = signedHeaders(request.headersDistinct); // `headers` would join two of one name into one text
    const fits = (value: unknown) => shopEventSchema.safeParse(value).success;
    const answer = await receive(await this.keys.current(), signed, body, Date.now() / 1000, fits, this.inbox);
    if (answer.status === 200) return;
    log.warn({ code: 'PROVIDER_MESSAGE_REFUSED', status: answer.status, detail: answer.result }, 'hook.refused');
    throw new Refused('REQUEST_INVALID', answer.status);
  }
}
```

`shopEventSchema` is in the contracts library of the module. The secret and the signature are never logged.

### 3. Inbox and job

A table with the primary key `(tenant_id, provider, event_id)` named `pk_hook_inbox`, the body as `text` (not `jsonb`, which refuses an escaped NUL character that JSON allows), `done_at` and `failed_at`. Its migration and rights: `ak-database`.

```ts
// ShopInbox
async accept(eventId: string, body: string): Promise<'accepted' | 'repeated'> {
  try {
    await this.dataSource.transaction(async (manager) => {
      await tenantRows(manager, HookRow).insert({ provider: 'shop', eventId, body, doneAt: null, failedAt: null });
      await addToOutbox(manager, HOOK_RECEIVED, { eventId });
    });
    return 'accepted';
  } catch (error) {
    if (violatedConstraint(error) === 'pk_hook_inbox') return 'repeated';
    throw error;
  }
}

// The handler that the worker registers for HOOK_RECEIVED
run: ({ eventId }) =>
  this.dataSource.transaction(async (manager) => {
    const row = await tenantRows(manager, HookRow).one({ provider: 'shop', eventId }, true);
    if (!row) throw new Error('The stored message is missing');
    if (row.doneAt) return;
    await this.apply(manager, shopEventSchema.parse(JSON.parse(row.body))); // database writes only, same manager
    await tenantRows(manager, HookRow).update({ provider: 'shop', eventId }, { body: '', doneAt: new Date(), failedAt: null });
  }),
giveUp: async ({ eventId }) => {
  // It can also come for a job whose work is committed: only an open row is marked.
  await tenantRows(this.dataSource.manager, HookRow).update({ provider: 'shop', eventId, doneAt: IsNull() }, { failedAt: new Date() });
},
```

- The ID and its outbox event are one commit: a message is never stored without its work. The effect and `done_at` are one commit: two runs of the job give one effect. Two copies at the same moment: one commits, the other gets `repeated`.
- An effect that is a few database writes and calls nobody may happen inside `accept`'s transaction instead, without a job. The stock sample does this (`PaymentService.message`).
- An effect that calls another system does not fit in one transaction: store it as pending with our own ID first, as `ak-product-modules` says under "A send to the other system".
- The body is emptied in the update that sets `done_at`: the ID stays, the content goes. A given up row keeps its body, because running it again needs it: until it has run or somebody drops it, at most 30 days (our choice, agree it with the owner). Whoever runs the service looks at the rows with `failed_at`; the project builds the list and the removal.
- **A given up job is lost work unless someone looks:** the sender already has its 200. `RETRY` ends after minutes. Show rows with `failed_at` or old rows without `done_at`, and a command that publishes their event again.
- Messages arrive out of order. Apply by the state of our record, or ask the sender for the current one; never "last message wins".
- **Tenant:** never a field of the body. It is the tenant of the connection whose secret verified the message; with one account at the sender for the whole installation, the tenant of our own stored record that the message refers to. The sample has one tenant. With more, the connection is found from an ID in the address before any tenant is known: that read across the wall is designed with `ak-access-tenancy`, and the work then runs in `runInContext` with that tenant.
- Remembered IDs are kept longer than the sender's whole retry and replay time, not only the five minutes of the time check: a retry carries a new time with the same ID.
- An ID that the sender does not sign proves nothing. For such a provider, take the ID from inside the signed body.
- A provider that signs no time leaves the stored ID as the only guard against a copy sent again: keep those IDs for good, and write it down for the owner.

## Send

- One message ID for each delivery, the same for every retry. `sign` again for each attempt. Send the exact bytes that were signed.
- Send from a job, never inside the request. The call lives in a file under `adapters/` (lint refuses it elsewhere), with a time limit. Only 2xx is success; a redirect is not followed.
- The job retries of the platform end after minutes. Delivery over days needs a delivery table with the next try and a scheduled job, which the project adds. After the last try, tell the receiver by another way and switch the address off.
- A secret for each receiver: `whsec_` and 32 random bytes in base64, shown once. To replace it, sign with the old and the new one for a stated time. Where it is stored: `ak-product-modules`, integration-catalog-credential-lifecycle.
- A receiver's address is typed by a stranger: HTTPS only, and no address inside our own network, checked at send time (`ak-security`).

## Tests to write (`ak-tests`)

Wrong signature, old time, the same message twice and both at once, a changed body, a body that is not JSON, Arabic text in the body, a job that runs twice, a job that gives up, and another tenant.

Source, read 2026-12-28: <https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md> (version 1.0.0). The five minutes are our choice; the specification names no number. Body readers: <https://github.com/expressjs/body-parser> 2.4.0, `lib/read.js` (a body that was read is not read again).
