// Runs the shared skill check on ak-security, then what only this skill needs:
//  1. every reference is linked, and every path that the skill or a reference names is in what a copy gets;
//  2. what the skill says about the starting application still holds;
//  3. the code examples are taken out of the references as they stand and run against the hard cases, so an
//     example that no longer holds fails here and not in a project. No call leaves this machine.
// Usage: node tooling/claude/project/skills/ak-security/check.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, request as plainRequest, validateHeaderValue } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const has = (path) => existsSync(new URL(path, repo));
const SKELETON = 'tooling/copy/skeleton/';
const PLATFORM = `${SKELETON}libs/kernel/backend/platform/src/`;
const SKILL = 'tooling/claude/project/skills/ak-security/';

/** A path of a copied project, and where this repository keeps it. */
const HERE = {
  'apps/README.md': `${SKELETON}apps/README.md`,
  'apps/web': `${SKELETON}apps/web`,
  'apps/web/src/index.html': `${SKELETON}apps/web/src/index.html`,
  'apps/api/src/main.ts': `${SKELETON}apps/api/src/main.ts`,
  'apps/': `${SKELETON}apps/`,
  'libs/domain': `${SKELETON}libs/domain`,
  'libs/kernel': `${SKELETON}libs/kernel`,
  'infra/caddy/Caddyfile.local': `${SKELETON}infra/caddy/Caddyfile.local`,
  'infra/docker/compose.local.yml': `${SKELETON}infra/docker/compose.local.yml`,
  'infra/docker/Dockerfile': `${SKELETON}infra/docker/Dockerfile`,
  'scripts/app/keep-source-maps.mjs': `${SKELETON}scripts/app/keep-source-maps.mjs`,
  '@app/platform': `${PLATFORM}index.ts`,
  'docs/11-security/': 'tooling/copy/tree/docs/11-security/',
  'docs/15-plan/DECISIONS.md': 'tooling/copy/tree/docs/15-plan/DECISIONS.md',
};
/** Words in backticks that hold a slash and are no path: addresses that a test uses, and a folder name in a module. */
const NOT_PATHS = ['adapters/', 'https://[::1]/'];
for (const word of [...Object.keys(HERE), ...NOT_PATHS]) MAY_BE_MISSING.add(word);

run('ak-security');

const found = [];
const skill = read(`${SKILL}SKILL.md`);
const references = readdirSync(new URL(`${SKILL}references/`, repo)).sort();
const texts = Object.fromEntries(references.map((name) => [name, read(`${SKILL}references/${name}`)]));

for (const name of references) if (!skill.includes(`(references/${name})`)) found.push(`SKILL.md does not link ${name}`);
for (const [, name] of skill.matchAll(/\(references\/([^)]+)\)/g)) if (!texts[name]) found.push(`SKILL.md links a missing file: ${name}`);
if (references.length !== 9) found.push(`${references.length} reference files, not nine`);

for (const home of Object.values(HERE)) if (!has(home)) found.push(`not in what a copy gets: ${home}`);
for (const [name, text] of Object.entries(texts)) {
  const prose = text.replace(/^```[^]*?^```/gm, '');
  for (const [, code] of prose.matchAll(/`([^`\n]+)`/g)) {
    for (const word of code.split(/\s+/)) {
      if (!word.includes('/') || /[<>*$]|:\/\/|\.\./.test(word) || word.startsWith('/')) continue;
      if (!MAY_BE_MISSING.has(word) && !has(word)) found.push(`${name} names a missing path: ${word}`);
    }
  }
}

// What the skill states about the starting application.
const compose = read(`${SKELETON}infra/docker/compose.local.yml`);
const caddy = read(`${SKELETON}infra/caddy/Caddyfile.local`);
const http = read(`${PLATFORM}http.ts`);
const jobs = read(`${PLATFORM}jobs.ts`);
const manifests = ['', 'apps/api/', 'apps/worker/', 'apps/web/', 'libs/kernel/backend/platform/', 'libs/domain/ping/']
  .map((folder) => read(`${SKELETON}${folder}package.json`)).join();
const workspace = read(`${SKELETON}pnpm-workspace.yaml`);
const facts = {
  'the body limit is 16 kB': /^const BODY_LIMIT = '16kb';$/m.test(http),
  'only a JSON body is read': /express\.json\(\{ limit: BODY_LIMIT \}\)/.test(http) && !/urlencoded|express\.(text|raw)\(/.test(http),
  'the global pipe checks a declared schema': http.includes('new StandardSchemaValidationPipe({ transform: true })'),
  'no sign-in': http.includes('useClass: SingleTenantResolver') || read(`${PLATFORM}platform.module.ts`).includes('useClass: SingleTenantResolver'),
  'no package for files with forms, request limits or CORS': !/"(multer|busboy|@nestjs\/throttler|express-rate-limit|helmet)"/.test(manifests) && !/enableCors/.test(read(`${SKELETON}apps/api/src/main.ts`)),
  'three safety headers, no content policy, no HSTS':
    ['X-Content-Type-Options nosniff', 'Referrer-Policy no-referrer', 'X-Frame-Options DENY'].every((line) => caddy.includes(line))
    && !/Content-Security-Policy|Strict-Transport-Security/.test(caddy),
  'only the page is published, on this machine': (compose.match(/^ {4}ports:/gm) ?? []).length === 1 && compose.includes('"127.0.0.1:${WEB_PORT:-47810}:8080"'),
  'Valkey has no password': !/requirepass|VALKEY_PASSWORD/.test(compose),
  'PostgreSQL logs no values': compose.includes('log_parameter_max_length=0'),
  'finished jobs stay an hour, failed ones seven days': /KEEP_DONE_SECONDS = 3600;/.test(jobs) && /KEEP_FAILED_SECONDS = 7 \* 24 \* 3600;/.test(jobs),
  'the log address is /api/v1/client-logs': read(`${SKELETON}libs/contracts/platform/src/client-log.ts`).includes("CLIENT_LOG_PATH = '/api/v1/client-logs'"),
  'the request log writes the path': http.includes('path: request.path'),
  'Nest reads no body by itself': read(`${SKELETON}apps/api/src/main.ts`).includes('bodyParser: false'),
  'no proxy is trusted': !http.includes('trust proxy'),
  'both sample modules are mounted': read(`${SKELETON}apps/api/src/api.module.ts`).includes('PingApiModule, StockApiModule'),
  'sourceOf is in the client log handler': read(`${PLATFORM}client-logs.ts`).includes('function sourceOf'),
  'the stock sample has the address holds': read(`${SKELETON}libs/domain/ping/src/stock/stock.module.ts`).includes("@Post('holds')"),
  'the page is prerendered': read(`${SKELETON}apps/web/src/main.server.ts`).includes('RenderMode.Prerender'),
  'the theme script is inline': read(`${SKELETON}apps/web/src/index.html`).includes('<script>'),
  'hydration is on': read(`${SKELETON}apps/web/src/app/app.config.ts`).includes('provideClientHydration()'),
  'install scripts are all refused': /^allowBuilds:\n(?: {2}'?[@\w/-]+'?: false\n)+/m.test(workspace) && !/: true/.test(workspace),
  'the copy has the secret scan': read('tooling/copy/manifest.json').includes('"tooling/validators/scan-secrets.mjs"'),
};
for (const [fact, holds] of Object.entries(facts)) if (!holds) found.push(`no longer true: ${fact}`);

for (const [name, words] of [['privacy-data-minimization.md', 'to be confirmed by a professional'], ['compliance-mapping-evidence.md', 'to be confirmed by a professional']]) {
  if (!texts[name]?.includes(words)) found.push(`${name} no longer says: ${words}`);
}

// The command that lists the ways in must run as written and find what the starting application has.
const listing = /```bash\n(grep -rnE [^\n]+)\n```/.exec(skill)?.[1];
if (!listing) found.push('the command that lists the ways in is gone');
else {
  const out = execFileSync('bash', ['-c', listing], { cwd: fileURLToPath(new URL(SKELETON, repo)), encoding: 'utf8' });
  for (const part of ["@Controller('pings')", "@Post('holds')", 'app.use(CLIENT_LOG_PATH', 'registry.register(']) {
    if (!out.includes(part)) found.push(`the listing command does not find ${part}`);
  }
}

// The code examples, as they stand in the references.
const examples = {};
for (const text of Object.values(texts)) {
  for (const [, path, body] of text.matchAll(/^```ts\n\/\/ libs\/domain\/<module>\/src\/([\w/.-]+)\.ts\n([^]*?)^```/gm)) examples[path] = body;
}
const scratch = mkdtempSync(join(tmpdir(), 'ak-security-'));
let count = 0;
const load = async (source) => {
  const file = join(scratch, `example-${count++}.mts`);
  writeFileSync(file, source);
  return import(pathToFileURL(file).href);
};
// Arabic test input, as escapes: the words for an example, a first name, "secret code" and "lease contract".
const EXAMPLE = '\u0645\u062b\u0627\u0644';
const PERSON = '\u0644\u064a\u0644\u0649';
const SECRET_WORDS = '\u0631\u0645\u0632 \u0633\u0631\u064a';
const CONTRACT = '\u0639\u0642\u062f';
const LEASE = `${CONTRACT} \u0627\u0644\u0625\u064a\u062c\u0627\u0631`;
/** Changes a text of an example for a trial on this machine, and fails when the text is not there. */
const stand = (source, from, to) => {
  assert.ok(source.includes(from), `the example no longer holds: ${from}`);
  return source.replace(from, to);
};

async function outbound(source) {
  const { checkTyped, deliver, isPublicAddress, publicOnly } = await load(source);
  const refusedForms = ['', 'mark', 'http://a.example/', 'https://127.1/', 'https://2130706433/', 'https://0x7f.1./', 'https://[::1]/',
    'https://[::ffff:10.0.0.1]/', 'https://a@b.example/', 'https://:p@b.example/', 'https://a.example:8443/', 'file:///etc/hosts'];
  for (const typed of refusedForms) assert.equal(checkTyped(typed), null, `checkTyped let through ${typed}`);
  for (const typed of ['https://a.example/x?y=1', 'https://a.example:443/', `https://${EXAMPLE}.example/`]) assert.ok(checkTyped(typed), `checkTyped refused ${typed}`);
  const inside = ['0.0.0.0', '10.1.2.3', '100.64.0.1', '127.0.0.1', '169.254.169.254', '172.18.0.2', '192.168.1.1', '224.0.0.1', '255.255.255.255',
    '::', '::1', 'fd00::1', 'fe80::1', 'fe80::1%eth0', 'ff02::1', '::ffff:127.0.0.1', '::ffff:8.8.8.8', '64:ff9b::a00:1', '2002:7f00:1::', '2001::1', '2001:db8::1', 'localhost', ''];
  for (const address of inside) assert.equal(isPublicAddress(address), false, `isPublicAddress let through "${address}"`);
  for (const address of ['8.8.8.8', '1.1.1.1', '172.32.0.1', '2606:4700::1111', '2a00:1450::1']) assert.equal(isPublicAddress(address), true, address);
  for (const all of [true, false]) {
    const error = await new Promise((done) => publicOnly('localhost', { all }, done));
    assert.equal(error?.message, 'ADDRESS_REFUSED', `the lookup let localhost through (all: ${all})`);
  }
  assert.equal(await deliver('https://localhost/', '{}'), false);

  // The same code over plain HTTP and any port, so that a server of this test can answer.
  const local = stand(stand(stand(source, "from 'node:https'", "from 'node:http'"), "url.protocol === 'https:'", "url.protocol === 'http:'"), '&& !url.port ', '');
  const open = stand(stand(local, 'isPublicAddress(one.address)', "(one.address === '127.0.0.1' || one.address === '::1' || isPublicAddress(one.address))"),
    'const TIMEOUT_MS = 4000;', 'const TIMEOUT_MS = 500;');
  const hits = [];
  const server = createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => (body += chunk));
    request.on('end', () => {
      hits.push({ url: request.url, body, type: request.headers['content-type'], mark: request.headers['x-mark'] });
      if (request.url === '/silent') return;
      if (request.url === '/moved') return void response.writeHead(302, { location: '/after' }).end();
      if (request.url === '/endless') return void response.writeHead(200).write('a');
      response.writeHead(request.url === '/broken' ? 500 : 204).end();
    });
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const at = (path, host = 'localhost') => `http://${host}:${server.address().port}${path}`;
  try {
    // With the real address check, nothing arrives.
    assert.equal(await (await load(local)).deliver(at('/'), '{}'), false);
    assert.equal(hits.length, 0, 'a call reached a local server');
    const trial = await load(open);
    const sent = JSON.stringify({ name: PERSON });
    assert.equal(await trial.deliver(at('/ok'), sent, { 'x-mark': 'PROBE-7f3' }), true, 'a 204 did not count');
    assert.deepEqual(hits.at(-1), { url: '/ok', body: sent, type: 'application/json', mark: 'PROBE-7f3' });
    assert.equal(await trial.deliver(at('/broken'), '{}'), false);
    assert.equal(await trial.deliver(at('/moved'), '{}'), false);
    assert.equal(hits.filter((hit) => hit.url === '/after').length, 0, 'a redirect was followed');
    assert.equal(await trial.deliver(at('/endless'), '{}'), true, 'an answer without an end held the call');
    const started = Date.now();
    assert.equal(await trial.deliver(at('/silent'), '{}'), false);
    assert.ok(Date.now() - started < 3000, 'the time limit did not end the call');
    // The limit also ends a call whose name lookup never answers.
    const stuck = await load(stand(open, 'lookup: publicOnly,', 'lookup: () => {},'));
    const late = new Promise((done) => setTimeout(done, 3000, 'still waiting').unref());
    assert.equal(await Promise.race([stuck.deliver(at('/ok'), '{}'), late]), false, 'a lookup without an answer held the call');
    assert.equal(await trial.deliver(at('/ok'), '{}', { 'x-mark': 'two\r\nlines' }), false, 'a bad header must give false, not a throw');
    // Two calls at once each get their own answer.
    assert.deepEqual(await Promise.all([trial.deliver(at('/ok'), '{}'), trial.deliver(at('/broken'), '{}')]), [true, false]);
    // What the text says about a written address: Node does not ask `lookup` for one.
    let asked = 0;
    await new Promise((done, fail) => {
      const lookup = () => void (asked += 1);
      plainRequest(at('/ok', '127.0.0.1'), { lookup, agent: false }, (answer) => { answer.resume(); done(); }).on('error', fail).end();
    });
    assert.equal(asked, 0, 'Node now calls lookup for a written address: the text is out of date');
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

async function sealed(source) {
  const { keysFrom, seal, open } = await load(source);
  const [one, two] = [randomBytes(32).toString('base64'), randomBytes(32).toString('base64')];
  const old = keysFrom(`k1:${one}`);
  const now = keysFrom(`k2:${two}, k1:${one}`);
  for (const secret of ['', 'token', `${SECRET_WORDS} \u{1F511}`, 'x'.repeat(10_000)]) assert.equal(open(old, 't1', 'r1', seal(old, 't1', 'r1', secret)), secret);
  const stored = seal(old, 't1', 'r1', 'token');
  assert.notEqual(seal(old, 't1', 'r1', 'token'), stored, 'two seals of one secret are equal');
  assert.equal(open(now, 't1', 'r1', stored), 'token', 'an old key no longer opens');
  assert.ok(seal(now, 't1', 'r1', 'token').startsWith('k2.'));
  assert.throws(() => open(old, 't2', 'r1', stored), 'another tenant opened it');
  assert.throws(() => open(old, 't1', 'r2', stored), 'another record opened it');
  assert.throws(() => open(old, 't1","r1', '', stored));
  assert.throws(() => open(old, 't1', 'r1', seal(now, 't1', 'r1', 'token')), 'an unknown key was accepted');
  const [id, iv, tag, body] = stored.split('.');
  const flip = (part) => (part.startsWith('A') ? 'B' : 'A') + part.slice(1);
  const cut = Buffer.from(tag, 'base64url').subarray(0, 4).toString('base64url');
  for (const changed of [[id, flip(iv), tag, body], [id, iv, flip(tag), body], [id, iv, tag, flip(body)], [id, iv, cut, body],
    [id, iv, '', body], [id, iv, tag], [id, iv, tag, body, 'more'], ['', iv, tag, body]]) {
    assert.throws(() => open(old, 't1', 'r1', changed.join('.')), `a changed value opened: ${changed.length} parts`);
  }
  assert.throws(() => open(old, 't1', 'r1', ''));
  const short = randomBytes(16).toString('base64');
  for (const setting of ['', `k1:${short}`, `k1:${one},k1:${two}`, `k1:${one},`, `:${one}`, `k.1:${one}`, `k1:${one}:x`, one]) {
    assert.throws(() => keysFrom(setting), (error) => !error.message.includes(one) && !error.message.includes(short), 'a wrong setting was accepted or quoted');
  }
}

async function files(source) {
  const { typeOf, objectKey, downloadHeaders } = await load(source);
  assert.equal(typeOf(Buffer.from('%PDF-1.7')), 'application/pdf');
  assert.equal(typeOf(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), 'image/png');
  assert.equal(typeOf(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg');
  for (const bytes of ['', '%PDF', '<html>', '<svg xmlns="x">', ' %PDF-']) assert.equal(typeOf(Buffer.from(bytes)), undefined, bytes);
  assert.ok(objectKey('t1').startsWith('t1/'));
  assert.notEqual(objectKey('t1'), objectKey('t1'));
  const names = ['report.pdf', `${LEASE}.pdf`,'a"b\\c.pdf', 'a\r\nSet-Cookie: x=1.pdf', 'mark\u202Efdp.exe', 'half \ud800.pdf', '', "it's (1)*.pdf"];
  for (const name of names) {
    const headers = downloadHeaders(name, 'application/pdf');
    for (const [header, value] of Object.entries(headers)) validateHeaderValue(header, value);
    const disposition = headers['content-disposition'];
    assert.match(disposition, /^attachment; filename="[^"\\\r\n]+"; filename\*=UTF-8''[A-Za-z0-9%_.!~-]+$/, name);
    assert.ok(!/%E2%80%AE|%0D|%0A/.test(disposition), `a turning mark or a line end stayed: ${name}`);
  }
  assert.ok(downloadHeaders(`${CONTRACT}.pdf`, 'application/pdf')['content-disposition'].includes(encodeURIComponent(`${CONTRACT}.pdf`)));
  assert.throws(() => validateHeaderValue('content-disposition', `attachment; filename="${CONTRACT}.pdf"`), 'the text says that raw Arabic throws');
}

const trials = { 'adapters/outbound': outbound, sealed, files };
try {
  if (Object.keys(examples).sort().join() !== Object.keys(trials).sort().join()) {
    found.push(`the examples are ${Object.keys(examples).sort().join() || 'none'}, the trials expect ${Object.keys(trials).sort().join()}`);
  }
  for (const [name, trial] of Object.entries(trials)) {
    if (!examples[name]) continue;
    try {
      await trial(examples[name]);
    } catch (error) {
      found.push(`example ${name}: ${error.message.split('\n')[0]}`);
    }
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

for (const problem of found) console.log(`FAILED ak-security: ${problem}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-security: ${Object.keys(facts).length} facts of the skeleton hold, ${Object.keys(trials).length} examples ran`);
