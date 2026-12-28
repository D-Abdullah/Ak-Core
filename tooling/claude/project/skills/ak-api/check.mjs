// Runs the shared skill check on ak-api, then runs the webhook example with invented data and checks what the skill
// says about the starting application.
// Usage: node tooling/claude/project/skills/ak-api/check.mjs
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';
import { receive, secretKey, sign, verify } from './references/webhook-signature.ts';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const SKELETON = 'tooling/copy/skeleton/';
const TREE = 'tooling/copy/tree/';
const PLATFORM = `${SKELETON}libs/kernel/backend/platform/src/`;
const found = [];

// Paths of a copied project that this repository keeps elsewhere.
const HERE = {
  'libs/contracts/ping': `${SKELETON}libs/contracts/ping`,
  'libs/contracts/platform': `${SKELETON}libs/contracts/platform`,
  'libs/kernel/backend/platform/src/http.ts': `${PLATFORM}http.ts`,
  'apps/web/src/app/api.ts': `${SKELETON}apps/web/src/app/api.ts`,
  'docs/08-api/API.md': `${TREE}docs/08-api`,
  'docs/08-api/openapi.yaml': `${TREE}docs/08-api`,
  'docs/08-api/postman/': `${TREE}docs/08-api/postman`,
  'docs/standards/templates/api.md': `${TREE}docs/standards/templates/api.md`,
  // Files of the skill itself, and the folder of adapters of a module.
  'references/versions-and-openapi.md': 'tooling/claude/project/skills/ak-api/references/versions-and-openapi.md',
  'references/webhooks.md': 'tooling/claude/project/skills/ak-api/references/webhooks.md',
  'references/webhook-signature.ts': 'tooling/claude/project/skills/ak-api/references/webhook-signature.ts',
  'adapters/': `${SKELETON}libs/domain/ping/src/stock/adapters`,
};
for (const [path, here] of Object.entries(HERE)) {
  MAY_BE_MISSING.add(path);
  if (!existsSync(new URL(here, repo))) found.push(`gone: ${here}`);
}
for (const word of ['application/problem+json', 'content/openapi/introduction.md', 'content/http/versioning.md', 'content/faq/global-prefix.md', 'lib/read.js']) MAY_BE_MISSING.add(word);
run('ak-api');

// The webhook example, as a project would copy it.
const secret = `whsec_${Buffer.alloc(32, 7).toString('base64')}`;
const other = `whsec_${Buffer.alloc(32, 9).toString('base64')}`;
const NOW = 1_800_000_000;
const body = Buffer.from(JSON.stringify({ orderId: 'o-1', note: '\u0637\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a' }));
const signedAt = (time, id = 'msg_1', secrets = [secret], bytes = body) => {
  const headers = sign(secrets, id, time, bytes);
  return { id: headers['webhook-id'], timestamp: headers['webhook-timestamp'], signature: headers['webhook-signature'] };
};
const seen = new Map();
const inbox = {
  async accept(id, text) {
    if (seen.has(id)) return 'repeated';
    seen.set(id, text);
    return 'accepted';
  },
};
const down = { accept: async () => Promise.reject(new Error('database down')) };
const fits = (value) => typeof value?.orderId === 'string';
const answer = async (headers, bytes = body, store = inbox, secrets = [secret]) => (await receive(secrets, headers, bytes, NOW, fits, store)).result;

const cases = {
  'the signature is that of the specification': () => {
    const expected = createHmac('sha256', Buffer.alloc(32, 7)).update(Buffer.concat([Buffer.from(`msg_1.${NOW}.`), body])).digest('base64');
    assert.equal(signedAt(NOW).signature, `v1,${expected}`);
  },
  'a wrong signature is refused and not remembered': async () => {
    assert.equal(await answer(signedAt(NOW, 'msg_1', [other])), 'signature');
    for (const signature of ['', 'v1,', 'v1,AAAA', 'v2,AAAA', 'rubbish']) assert.equal(await answer({ ...signedAt(NOW), signature }), 'signature', signature);
    assert.equal(seen.size, 0);
  },
  'an old or early message is refused': async () => {
    assert.equal(await answer(signedAt(NOW - 301)), 'too_old');
    assert.equal(await answer(signedAt(NOW + 301)), 'too_new');
    assert.equal(verify([secret], signedAt(NOW - 300), body, NOW).ok, true);
  },
  'a new time on an old signature is refused': async () => {
    assert.equal(await answer({ ...signedAt(NOW - 1000), timestamp: String(NOW) }), 'signature');
  },
  'a changed body is refused': async () => {
    const changed = Buffer.from(body.toString().replace('o-1', 'o-2'));
    assert.equal(await answer(signedAt(NOW), changed), 'signature');
    assert.equal(await answer(signedAt(NOW), Buffer.concat([body, Buffer.from(' ')])), 'signature');
    assert.equal(await answer({ ...signedAt(NOW), id: 'msg_2' }), 'signature');
  },
  'missing or repeated headers are refused': async () => {
    for (const name of ['id', 'timestamp', 'signature']) {
      assert.equal(await answer({ ...signedAt(NOW), [name]: undefined }), 'headers', name);
      assert.equal(await answer({ ...signedAt(NOW), [name]: ['a', 'b'] }), 'headers', name);
    }
    assert.equal(await answer({ ...signedAt(NOW), id: `msg_1.${NOW}` }), 'headers');
    assert.equal(await answer({ ...signedAt(NOW), timestamp: `${NOW}.5` }), 'headers');
  },
  'the same message twice takes effect once, also at the same moment': async () => {
    seen.clear();
    const both = await Promise.all([answer(signedAt(NOW)), answer(signedAt(NOW))]);
    assert.deepEqual(both.sort(), ['accepted', 'repeated']);
    assert.equal(await answer(signedAt(NOW + 60)), 'repeated');
    assert.equal(seen.get('msg_1'), body.toString());
  },
  'a failed store is an error, so the sender tries again': async () => {
    await assert.rejects(answer(signedAt(NOW, 'msg_9'), body, down), /database down/);
    assert.equal(await answer(signedAt(NOW, 'msg_9')), 'accepted');
  },
  'two secrets work while one is replaced': async () => {
    assert.equal(verify([other], signedAt(NOW, 'msg_1', [secret, other]), body, NOW).ok, true);
    assert.equal(verify([secret, other], signedAt(NOW, 'msg_1', [other]), body, NOW).ok, true);
  },
  'a signed body of the wrong form is not remembered': async () => {
    for (const bytes of [Buffer.alloc(0), Buffer.from('not json'), Buffer.from('{"x":1}'), Buffer.from('null'), Buffer.from([0x22, 0xff, 0x22])]) {
      assert.equal(await answer(signedAt(NOW, 'msg_bad', [secret], bytes), bytes), 'wrong_form');
    }
    assert.equal(seen.has('msg_bad'), false);
  },
  'no body is refused, a parsed body is our fault': async () => {
    assert.equal((await receive([secret], signedAt(NOW), undefined, NOW, fits, inbox)).result, 'no_body');
    await assert.rejects(receive([secret], signedAt(NOW), JSON.parse(body.toString()), NOW, fits, inbox), /raw body/);
  },
  'no secret or a bad one never passes': () => {
    assert.throws(() => verify([], signedAt(NOW), body, NOW), /No secret/);
    for (const bad of ['', 'whsec_', 'whsec_abc', 'plain-text-secret', `whsec_${'!'.repeat(40)}`]) assert.throws(() => secretKey(bad), /whsec_/, bad);
    assert.throws(() => sign([], 'msg_1', NOW, body));
  },
};
for (const [name, test] of Object.entries(cases)) {
  try {
    await test();
  } catch (error) {
    found.push(`webhook example, ${name}: ${error.message.split('\n')[0]}`);
  }
}

const http = read(`${PLATFORM}http.ts`);
const ping = read(`${SKELETON}libs/contracts/ping/src/index.ts`);
const module = read(`${SKELETON}libs/domain/ping/src/ping.module.ts`);
const manifests = ['apps/api', 'libs/domain/ping', 'libs/kernel/backend/platform'].map((folder) => read(`${SKELETON}${folder}/package.json`)).join();
const facts = {
  'the body limit is 16 kB': /^const BODY_LIMIT = '16kb';$/m.test(http),
  'bodies are read as JSON only': /const readBody = express\.json\(\{ limit: BODY_LIMIT \}\);/.test(http) && !/express\.raw/.test(http),
  'the prefix is one text': http.includes("setGlobalPrefix('api/v1'"),
  'the API checks requests and no answers': http.includes('StandardSchemaValidationPipe') && !/StandardSchemaSerializerInterceptor/.test(http + module),
  'there is no OpenAPI package': !/@nestjs\/swagger/.test(manifests),
  'the ping sample takes no key': !/idempotency/i.test(module),
  'the ping list has no page': /pingListSchema = z\.object\(\{ items: z\.array\(pingSchema\) \}\);/.test(ping),
  'requests are strict': /createPingSchema = z\.strictObject\(/.test(ping),
  'Zod is 4.6.7 and Nest 12.7.6': manifests.includes('"zod": "4.6.7"') && manifests.includes('"@nestjs/core": "12.7.6"'),
  'lint allows node:crypto outside adapters': read(`${SKELETON}tooling/eslint/providers.mjs`).includes("'node:crypto'"),
  'the refusal code of a provider message exists': read(`${SKELETON}libs/contracts/platform/src/catalogue.ts`).includes('PROVIDER_MESSAGE_REFUSED'),
};
for (const [fact, holds] of Object.entries(facts)) if (!holds) found.push(`no longer true: ${fact}`);

for (const problem of found) console.log(`FAILED ak-api: ${problem}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-api: ${Object.keys(cases).length} cases of the webhook example pass, ${Object.keys(facts).length} facts of the skeleton hold`);
