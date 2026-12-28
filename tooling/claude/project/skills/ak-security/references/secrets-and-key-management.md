# secrets-and-key-management

## Where secrets are in a copy

- Settings come from the environment. Compose also reads a `.env` file beside `compose.yaml`; Git and the images leave it out, and no agent opens it.
- The defaults `local-only` and `local-app-only` are for a developer machine only. Outside it a secret has no default: `${NAME:?NAME is not set}` (`ak-devops`, environment-configuration).
- A change of `POSTGRES_PASSWORD` does nothing to a database that exists already: the image sets it only on an empty data folder. The password of the application is set again at each run of `migrate`. Both are in `apps/README.md`.
- The switches and settings of `@app/platform` hold no secret. Secrets of the pipeline are repository secrets that the owner sets.
- `redact` in the log is a net under the rule "do not log it", not the rule.

## Look for them

```bash
node tooling/validators/scan-secrets.mjs
node tooling/validators/scan-secrets.mjs --commits refs/remotes/origin/main
```

The first reads tracked and new files, the second also each commit of the branch: a secret that a later commit removed is still published by a push. It knows known token formats only, not a password in a sentence, and it does not read ignored files. The whole history: gitleaks (`ak-devops`, container-supply-chain). Report path, line and type, never the value. Only a made-up test value goes into the allow list of the scan, with its reason.

## One leaked

1. **Tell the owner and change it first.** Whoever holds the old one must be locked out: revoke it at the service, make a new one, restart what uses it. Removing it from a file or from history does not do this.
2. Look in the log of that service for use since it was exposed.
3. Then take it out of the files. Rewriting published history is the owner's act, never an agent's.
4. Write down what, when, where it was seen and what was done, without the value. Personal data behind it: `privacy-data-minimization`.

## Lifecycle

A person makes a real key and puts it into the secret store; an agent never makes, reads or prints one. Keep one list in `docs/11-security/`: name of each secret, what it opens, who owns it, where it lives, how it is changed, when last. Each environment has its own values. A key that was never changed in a trial will not change in an emergency.

## A key of a customer that we must keep

A token for another system has to be read again, so it is encrypted, not hashed (a password of a person is hashed: `ak-access-tenancy`). The value is bound to its tenant and record, so that a row copied to another tenant cannot be opened.

```ts
// libs/domain/<module>/src/sealed.ts
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/** Keys of 32 bytes by name. `current` seals; the others only open what they sealed. */
export interface Keys {
  current: string;
  byId: ReadonlyMap<string, Buffer>;
}

/** Reads `name:base64,name:base64`, the current one first. An error never names a value. */
export function keysFrom(setting: string): Keys {
  const pairs = setting.split(',').map((pair) => pair.trim().split(':'));
  const byId = new Map(pairs.map(([id = '', key = '']) => [id, Buffer.from(key, 'base64')]));
  const wrong = pairs.some(([id = '', , rest]) => !/^[a-z0-9_-]{1,20}$/.test(id) || rest !== undefined || byId.get(id)?.length !== 32);
  if (wrong || byId.size !== pairs.length) throw new Error('Wrong key setting: name:base64 of 32 bytes, each name once');
  return { current: pairs[0]![0]!, byId };
}

const boundTo = (tenantId: string, recordId: string) => Buffer.from(JSON.stringify([tenantId, recordId]));

export function seal(keys: Keys, tenantId: string, recordId: string, secret: string): string {
  const key = keys.byId.get(keys.current);
  if (!key) throw new Error('The current key is missing');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv, { authTagLength: 16 });
  cipher.setAAD(boundTo(tenantId, recordId));
  const sealed = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  return [keys.current, ...[iv, cipher.getAuthTag(), sealed].map((part) => part.toString('base64url'))].join('.');
}

/** Throws for another tenant or record, a changed value and an unknown key. */
export function open(keys: Keys, tenantId: string, recordId: string, stored: string): string {
  const [id = '', iv, tag, sealed, rest] = stored.split('.');
  const key = keys.byId.get(id);
  if (!key || iv === undefined || tag === undefined || sealed === undefined || rest !== undefined) {
    throw new Error('Not a sealed value of a known key');
  }
  // Without the length, a cut tag of a few bytes would be accepted and could be guessed.
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64url'), { authTagLength: 16 });
  decipher.setAAD(boundTo(tenantId, recordId));
  decipher.setAuthTag(Buffer.from(tag, 'base64url'));
  return Buffer.concat([decipher.update(Buffer.from(sealed, 'base64url')), decipher.final()]).toString('utf8');
}
```

- The setting of the keys follows the four places of `ak-devops` and has no default. A test makes its own key with `randomBytes(32)`.
- Change of key: add the new one in front, deploy, seal the stored values again in a job, then remove the old one. A row sealed with a removed key is lost.
- The page shows the last four characters at most. The value goes into no log, job payload or address.
- This protects a stolen copy of the database. It does not protect against somebody who runs code in the API or the worker, which hold the keys.

Sources, read on 2026-12-28: OWASP Secrets Management Cheat Sheet and Key Management Cheat Sheet, no version, <https://cheatsheetseries.owasp.org/>; Node.js 24.23.0, `crypto.createCipheriv`, `crypto.createDecipheriv` with `authTagLength`, <https://nodejs.org/docs/v24.23.0/api/crypto.html>; the PostgreSQL image, <https://github.com/docker-library/docs/blob/master/postgres/content.md>.
