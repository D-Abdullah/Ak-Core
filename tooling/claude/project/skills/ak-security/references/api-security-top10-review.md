# api-security-top10-review

Go through the addresses one by one, from the list of section 2 of the skill, and ask all ten questions of each. An address that was not asked is "not checked". The names are those of the OWASP API Security Top 10, edition 2023; the questions are ours.

| Risk | Ask in this project | Proof |
|---|---|---|
| API1 object level authorization | Does the query hold the tenant and, where a record has an owner, the person? (`ak-access-tenancy`, section 4) | The ID of another tenant's record gives `NOT_FOUND` |
| API2 authentication | Is there a sign-in at all? A copy starts without one | A call without a session is answered |
| API3 property level authorization | Does the answer carry a column that the reader may not see? Is a whole row returned, or spread into an update? | Compare the answer with the contract; send an extra field (`status`, `tenantId`, `price`) and read the row |
| API4 resource consumption | What limits how often, how many rows, how large, how long? Only the log address limits how often | A list asked with a huge count; the call one over the limit |
| API5 function level authorization | Which addresses are for staff only, and what refuses the others? A hidden menu is nothing | Call it as a visitor and as the lowest role |
| API6 sensitive business flows | What may a script do a thousand times: hold all stock, send invitations, try codes? The sample address `holds` of the stock module takes stock for any caller | Ten holds in a test, then look at what is left |
| API7 server side request forgery | Does the program call an address, or a part of one, that somebody typed? See below | The refusals listed below |
| API8 misconfiguration | Headers, errors, open ports, default passwords `local-only` and `local-app-only` outside a developer machine | `curl -sI http://127.0.0.1:47810/`; read `infra/docker/compose.local.yml` |
| API9 inventory | What is mounted outside the controllers (`app.use`, `main.ts`), and which sample or test addresses would ship? | The list of section 2 against the documented addresses |
| API10 consumption of other APIs | Is the answer of a provider checked against a schema, with a time limit, before it is stored or shown? Is its message in our logs or pages? | A stand-in adapter that answers nonsense, very late, or with a redirect |

Three things of this stack that the table hides:

- **Input.** The global pipe checks only a parameter that declares a schema: `@Body({ schema })`, `@Query({ schema })`, `@Param('id', { schema })`. `z.object` drops unknown fields; `z.strictObject`, which the request bodies of the samples use, refuses them with 400; without a schema they all arrive, whatever the TypeScript type says. A pipe of its own (`ParseUUIDPipe`) checks too. A header is checked by hand, as the stock sample does with `idempotency-key`.
- **Forms of other sites.** `configureHttp` reads only a body that says it is JSON, so a form post of another site arrives empty. An action that needs no body still runs. Once there is a cookie, every change needs the two checks of `ak-access-tenancy` against other sites.
- **A limit per address.** Behind Caddy, `request.ip` is the address of Caddy. Copy `sourceOf` of the client log handler in `@app/platform`. Its counters live in one process; a limit that must hold counts in Valkey.

## Limits on an address that somebody typed

A webhook, a "test the connection" button, an import from a link, a picture by address. Where only a few known services are possible, keep a fixed list and let nobody type an address. Otherwise all of these hold:

| Limit | Rule |
|---|---|
| Form | `https`, a name and not a number, port 443, no user or password inside |
| Where it leads | Every address of the name is public, checked at the moment of the connection, for each call. A check when it is saved proves nothing: the name can point elsewhere a minute later |
| Redirects | Not followed |
| Time | One limit for the whole call, here 4 seconds, that ends it whatever the other side does |
| Answer | Never read back to the person, never stored. The same message for "refused" and "unreachable", or the form becomes a way to look around inside |
| How often | A limit per tenant for the test button and for deliveries; retries through the job queue, which ends |
| Secrets | A change of the address asks for the stored key again. Otherwise whoever may edit the address receives the key |

The code lives in the module's folder `adapters/`: lint refuses `node:https`, `node:dns` and `node:net` elsewhere. The services use an abstract class of the module, `Outbound`, in a file outside `adapters/`, that offers both the check at saving and the delivery, and `*.module.ts` binds it: `providers: [{ provide: Outbound, useValue: { accepts: checkTyped, deliver } }]`. A TypeScript `interface` cannot stand there: nothing of it is left at run time.

```ts
// libs/domain/<module>/src/adapters/outbound.ts
import { lookup } from 'node:dns';
import { request } from 'node:https';
import { BlockList, isIP } from 'node:net';
import type { LookupFunction } from 'node:net';

const TIMEOUT_MS = 4000;

// Ranges that are not hosts on the public internet (IANA special-purpose registries).
const special = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3],
] as const) special.addSubnet(net, bits, 'ipv4');
for (const [net, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) special.addSubnet(net, bits, 'ipv6');
// Of version 6 only global unicast is let through, which also shuts the forms that carry a version 4 address.
const globalV6 = new BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');

/** True for a written address outside the special ranges above, which does not prove a public host; false for a name. */
export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !special.check(address, 'ipv4');
  if (family === 6) return globalV6.check(address, 'ipv6') && !special.check(address, 'ipv6');
  return false;
}

/** The address if it has an allowed form. Use it when it is saved, and again before each call. */
export function checkTyped(typed: string): URL | null {
  if (!URL.canParse(typed)) return null;
  const url = new URL(typed);
  // Node does not call `lookup` for a written address, so none is accepted. Version 6 stands in brackets.
  const written = url.hostname.startsWith('[') || isIP(url.hostname) !== 0;
  return url.protocol === 'https:' && !url.username && !url.password && !url.port && !written ? url : null;
}

/** Looks the name up and hands over public addresses only, so the connection goes to what was checked. */
export const publicOnly: LookupFunction = (hostname, options, done) => {
  lookup(hostname, { ...options, all: true }, (error, found) => {
    const first = found?.[0];
    if (error || !first || !found.every((one) => isPublicAddress(one.address))) {
      return done(error ?? new Error('ADDRESS_REFUSED'), '', 4);
    }
    // Node asks for all addresses when it chooses between version 4 and 6, and for one otherwise.
    if (options.all) done(null, found);
    else done(null, first.address, first.family);
  });
};

/** Sends one call. True when the receiver answered with 2xx. It never throws, redirects or reads the answer. */
export function deliver(typed: string, body: string, headers: Record<string, string> = {}): Promise<boolean> {
  const url = checkTyped(typed);
  if (!url) return Promise.resolve(false);
  return new Promise((resolve) => {
    // The one limit of the whole call. It ends the call in every case, also when Node reports nothing.
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    signal.addEventListener('abort', () => resolve(false));
    try {
      const call = request(
        url,
        {
          method: 'POST',
          headers: { ...headers, 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(body)) },
          lookup: publicOnly,
          // A kept connection would be used again without a new look. A new agent also ignores proxy settings.
          agent: false,
          signal,
        },
        (answer) => {
          const status = answer.statusCode ?? 0;
          resolve(status >= 200 && status < 300);
          answer.destroy();
        },
      );
      call.on('error', () => resolve(false));
      // An answer `101 Switching Protocols` closes the connection without an error.
      call.on('close', () => resolve(false));
      call.end(body);
    } catch {
      resolve(false);
    }
  });
}
```

What this does not do:

- Where every call must leave through a proxy, this agent goes past it. The check then belongs in the proxy, which looks the name up itself.
- It does not limit how often: that is the caller's job (table above).
- A host provider can have an inside service on an address that looks public. Ask which, and add it to `special`.
- It is one layer. A deployed setup also forbids the worker to reach inside ranges at the network level; the local stack does not.

Its test, without any call to a foreign system: `checkTyped` refuses `http://a.example/`, `https://127.1/`, `https://2130706433/`, `https://[::ffff:10.0.0.1]/`, `https://a@b.example/` and `https://a.example:8443/`; `publicOnly` asked for `localhost` gives the error `ADDRESS_REFUSED`; `isPublicAddress` answers false for `10.1.2.3`, `169.254.169.254`, `::1`, `fd00::1` and `::ffff:127.0.0.1`. That `deliver` answers false proves nothing by itself: it also does when nobody listens.

Sources, read on 2026-12-28: OWASP API Security Top 10, 2023, <https://github.com/OWASP/API-Security/tree/master/editions/2023/en>; OWASP Server Side Request Forgery Prevention Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html>; Node.js 24.23.0, `net.BlockList`, the `lookup` and `agent` options of `http.request`, <https://nodejs.org/docs/v24.23.0/api/net.html> and <https://nodejs.org/docs/v24.23.0/api/http.html>.
