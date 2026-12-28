// Runs the shared skill check on ak-api, then runs the webhook example with invented data and checks what the skill
// says about the starting application and about its own examples. Planted faults must each be refused.
// Usage: node tooling/claude/project/skills/ak-api/check.mjs
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createServer, request } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';
import { receive, secretKey, sign, signedHeaders, verify } from './references/webhook-signature.ts';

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
for (const word of ['application/problem+json', 'content/openapi/introduction.md', 'content/http/versioning.md', 'content/faq/global-prefix.md', 'lib/read.js', 'tooling/eslint/providers.mjs', 'pnpm-workspace.yaml']) MAY_BE_MISSING.add(word);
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
  'a secret with a wrong base64 form is refused': () => {
    const text = Buffer.alloc(32, 7).toString('base64');
    for (const good of [text, text.replace(/=+$/, '')]) assert.equal(secretKey(`whsec_${good}`).length, 32, good);
    for (const bad of [`${text}A`, `${text}=`, `${Buffer.alloc(24, 7).toString('base64')}A`, `${text.slice(0, -2)}B=`]) {
      assert.throws(() => secretKey(`whsec_${bad}`), /whsec_/, bad);
    }
  },
  'two real headers of one name are refused, two signatures in one header are not': async () => {
    const server = createServer(async (incoming, outgoing) => {
      const parts = [];
      for await (const part of incoming) parts.push(part);
      const result = await receive([secret, other], signedHeaders(incoming.headersDistinct), Buffer.concat(parts), NOW, fits, inbox);
      outgoing.writeHead(result.status).end(result.result);
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const send = (headers) =>
      new Promise((resolve, reject) => {
        const call = request({ host: '127.0.0.1', port: server.address().port, method: 'POST', headers }, async (answered) => {
          let got = '';
          for await (const part of answered) got += part;
          resolve(got);
        });
        call.on('error', reject);
        call.end(body);
      });
    try {
      seen.clear();
      const signed = sign([secret, other], 'msg_h', NOW, body);
      for (const name of Object.keys(signed)) assert.equal(await send({ ...signed, [name]: [signed[name], signed[name]] }), 'headers', name);
      assert.equal(seen.size, 0);
      assert.equal(await send(signed), 'accepted');
    } finally {
      server.close();
    }
  },
};
for (const [name, test] of Object.entries(cases)) {
  try {
    await test();
  } catch (error) {
    found.push(`webhook example, ${name}: ${error.message.split('\n')[0]}`);
  }
}

// What the skill says about the starting application and about its own examples.
const OWN = 'tooling/claude/project/skills/ak-api/references/';
const FILES = {
  http: `${PLATFORM}http.ts`,
  ping: `${SKELETON}libs/contracts/ping/src/index.ts`,
  module: `${SKELETON}libs/domain/ping/src/ping.module.ts`,
  service: `${SKELETON}libs/domain/ping/src/ping.service.ts`,
  problems: `${SKELETON}libs/contracts/platform/src/index.ts`,
  catalogue: `${SKELETON}libs/contracts/platform/src/catalogue.ts`,
  providers: `${SKELETON}tooling/eslint/providers.mjs`,
  api: `${SKELETON}apps/api/package.json`,
  domain: `${SKELETON}libs/domain/ping/package.json`,
  platform: `${SKELETON}libs/kernel/backend/platform/package.json`,
  webhooks: `${OWN}webhooks.md`,
  signature: `${OWN}webhook-signature.ts`,
};
/** The pins that each manifest holds, looked at one by one. */
const PINS = { api: ['zod', '@nestjs/core'], domain: ['@nestjs/core'], platform: ['zod', '@nestjs/core'] };
const VERSIONS = { zod: '4.6.7', '@nestjs/core': '12.7.6' };

function problemsOf(text) {
  const { http, ping, module, webhooks } = text;
  const problems = [];
  const manifests = Object.fromEntries(Object.keys(PINS).map((name) => [name, JSON.parse(text[name])]));
  for (const [name, wanted] of Object.entries(PINS)) {
    for (const dependency of wanted) {
      const pinned = { ...manifests[name].devDependencies, ...manifests[name].dependencies };
      if (pinned[dependency] !== VERSIONS[dependency]) problems.push(`no longer pinned: ${dependency} ${VERSIONS[dependency]} in ${FILES[name]}`);
    }
  }
  const examples = [...webhooks.matchAll(/```ts\n([\s\S]*?)```/g)].map((one) => one[1]);
  const accept = examples.join('\n').match(/transaction\(async \(manager\) => \{\n\s*await tenantRows\(manager, HookRow\)\.insert[^\n]*\n\s*await addToOutbox\(manager, HOOK_RECEIVED[^\n]*\n\s*\}\);/);
  const facts = {
    'the body limit is 16 kB': /^const BODY_LIMIT = '16kb';$/m.test(http),
    'bodies are read as JSON only': /const readBody = express\.json\(\{ limit: BODY_LIMIT \}\);/.test(http) && !/express\.raw/.test(http),
    'the prefix is one text': http.includes("setGlobalPrefix('api/v1'"),
    'the API checks requests': /^\s*app\.useGlobalPipes\(new StandardSchemaValidationPipe\(\{ transform: true \}\)\);$/m.test(http),
    'the API checks no answers': !/StandardSchemaSerializerInterceptor/.test(http + module),
    'the error form has a code': /problemSchema = z\.object\(\{[^}]*^\s*code: z\.string\(\),$/m.test(text.problems),
    'there is no OpenAPI package': !Object.values(manifests).some((one) => JSON.stringify(one).includes('@nestjs/swagger')),
    'lint does not allow the OpenAPI package': !text.providers.includes('@nestjs/swagger'),
    'the ping sample takes no key': !/idempotency/i.test(module),
    'the ping list has a largest size': /find\([^\n]*, LIST_SIZE\)/.test(text.service),
    'the ping list has no cursor': /pingListSchema = z\.object\(\{ items: z\.array\(pingSchema\) \}\);/.test(ping),
    'requests are strict': /createPingSchema = z\.strictObject\(/.test(ping),
    'lint allows node:crypto outside adapters': text.providers.includes("'node:crypto'"),
    'the refusal code of a provider message exists': text.catalogue.includes('PROVIDER_MESSAGE_REFUSED'),
    'signatures are compared in constant time': text.signature.includes('timingSafeEqual(candidate, expected)'),
    'an example reads input with a schema, except the raw webhook': examples.every((code) => code.includes('receive(') || !/@(Body|Query)\((?!\{ schema)/.test(code)),
    'the controller reads each header once': webhooks.includes('signedHeaders(request.headersDistinct)'),
    'a done message is not applied again': /if \(row\.doneAt\) return;/.test(webhooks),
    'the ID and its event are one commit': accept !== null,
  };
  for (const [fact, holds] of Object.entries(facts)) if (!holds) problems.push(`no longer true: ${fact}`);
  return { problems, count: Object.keys(facts).length };
}

/** Each of these, planted in a copy of the texts, is refused. */
const DAMAGE = [
  ['http', '  app.useGlobalPipes(', '  // app.useGlobalPipes('],
  ['problems', '  code: z.string(),\n  traceId: traceIdSchema,', '  traceId: traceIdSchema,'],
  ['signature', 'timingSafeEqual(candidate, expected)', 'candidate.equals(expected)'],
  ['webhooks', '    if (row.doneAt) return;\n', ''],
  ['webhooks', 'await addToOutbox(manager, HOOK_RECEIVED', 'await addToOutbox(this.dataSource.manager, HOOK_RECEIVED'],
  // The raw body is allowed only where `receive` checks it.
  ['webhooks', 'const answer = await receive(', 'const answer = await handle('],
  ['api', '"@nestjs/core": "12.7.6"', '"@nestjs/core": "12.7.7"'],
];

const text = Object.fromEntries(Object.entries(FILES).map(([name, path]) => [name, read(path)]));
const { problems, count } = problemsOf(text);
found.push(...problems);
for (const [name, from, to] of DAMAGE) {
  if (!text[name].includes(from)) found.push(`a fault cannot be planted: ${from}`);
  else if (problemsOf({ ...text, [name]: text[name].replace(from, () => to) }).problems.length <= problems.length) found.push(`a planted fault passed: ${name} with ${to}`);
}

for (const problem of found) console.log(`FAILED ak-api: ${problem}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-api: ${Object.keys(cases).length} cases of the webhook example pass, ${count} facts hold, planted faults are refused`);
