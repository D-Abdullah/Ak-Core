/**
 * The cleaner of free text, by kinds of input in Arabic and English: what must go, what must stay readable,
 * and that no input makes it slow. It does not show that a plain name is found: that cannot be known.
 */
import assert from 'node:assert/strict';
import { test } from 'vitest';
import { redact } from '@app/contracts-platform';

const HEX = '4bf92f3577b34da6a3ce929d0e0e4736';
const UUID = '01900000-0000-7000-8000-000000000001';
// Values are put together here, so that the secret scanner of the repository does not take them for a leak.
const S = ['hunter2', 'Xy9'].join('-');
const is = (name: string, value = S, sign = '=') => [name, value].join(sign);

/** Each text holds the mark after it, and the mark must be gone. */
const GONE: [kind: string, text: string, mark: string][] = [
  ['name with a prefix', is('access_token'), S],
  ['name with a prefix', is('refresh_token', S, ': '), S],
  ['name with a prefix', is('client_secret'), S],
  ['name with a prefix', is('DATABASE_PASSWORD'), S],
  ['name with a suffix', is('password_new'), S],
  ['name in camel case', is('accessToken'), S],
  ['name in camel case', is('userPassword', S, ': '), S],
  ['name in camel case', is('apiKeyValue'), S],
  ['name in camel case', is('sessionId'), S],
  ['header', is('X-Api-Key', S, ': '), S],
  ['header with several values', is('Set-Cookie', `a=1; sid=${S}`, ': '), S],
  ['header with a scheme', is('Authorization', `Bearer ${S}`, ': '), S],
  ['header with a scheme', is('authorization', `Digest user=1, response=${S}`, ': '), S],
  ['value shaped like an ID', is('token', HEX), HEX],
  ['value shaped like an ID', is('password', UUID), UUID],
  ['value shaped like an ID', `Bearer ${HEX}`, HEX],
  ['quoted JSON', `{"password":"${S} and more"}`, S],
  ['quoted JSON', `{"password":"a \\" ${S}"}`, S],
  ['quoted JSON', `{"accessToken" : "${HEX}"}`, HEX],
  ['quoted JSON, cut', `{"password":"some words ${S}`, S],
  ['JSON inside JSON', `"{\\"password\\":\\"${S}\\"}"`, S],
  ['JSON inside JSON', '"{\\"customer\\":\\"Jane Roe\\"}"', 'Jane'],
  ['JSON with a name', '{"customer":"Jane Roe"}', 'Jane'],
  ['JSON with an Arabic name', '{"customer":"سارة علي"}', 'سارة'],
  ['printed object', `{ password: '${S}' }`, S],
  ['printed list', `{ tokens: [ 'a1', '${S}' ] }`, S],
  ['printed map', `Map { 'password' => '${S}' }`, S],
  ['percent-encoded', `password%3D${S}`, S],
  ['percent-encoded', `%22token%22%3A%22${S}%22`, S],
  ['percent-encoded address', 'customers/jane%40example.com', 'jane'],
  ['percent-encoded twice', 'customers/jane%2540example.com', 'jane'],
  ['percent-encoded with a broken part', 'customers/%FFjane%40example.com', 'jane'],
  ['percent-encoded query', `/a%3Fq%3D${S}`, S],
  ['percent-encoded Arabic', `${encodeURIComponent('كلمة المرور: ')}${S}`, S],
  ['escaped letters', 'jane\\u0040example.com', 'jane'],
  ['several lines', `password:\n  ${S}\nnext`, S],
  ['several lines', `Key (note)=(first\n${S}) already exists`, S],
  ['value with brackets', `Key (name)=(Jane (Mrs) ${S}) already exists`, S],
  ['private key', ['-----BEGIN RSA PRIVATE', `KEY-----\nMIIabc\n${S}\n-----END RSA PRIVATE`, 'KEY-----'].join(' '), S],
  ['private key, cut', ['-----BEGIN PRIVATE', `KEY-----\nMIIabc\n${S}`].join(' '), S],
  ['key of a provider', `charge with ${['sk', 'live', 'abcdefghij0123456789'].join('_')} failed`, 'abcdefghij'],
  ['signed token', `got ${['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiIxIn0', 'c2lnbmF0dXJl'].join('.')}`, 'c2lnbmF0dXJl'],
  ['signed token, cut', `got ${['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiIxIn0'].join('.')}`, 'eyJzdWIi'],
  ['address with a password', `redis://:${S}@queue:6379`, S],
  ['address with a password', ['postgres://app', `${S}/x@db/app`].join(':'), S],
  ['address with a password', ['postgres://app', `a@${S}@db/app`].join(':'), S],
  ['query', `/search?name=${S}&x=1`, S],
  ['Arabic word', `كلمة المرور: ${S}`, S],
  ['Arabic word', `كلمة السر = ${S}`, S],
  ['Arabic word', `كلمه مرورك: ${S}`, S],
  ['Arabic word', 'الرقم السري: سر123', 'سر123'],
  ['Arabic word', 'رمز التحقق: ٤٥٦٧', '٤٥٦٧'],
  ['Arabic word', `الرمز السري: ${S}`, S],
  ['one-time code', 'verification code: 4567', '4567'],
  ['one-time code', is('otp', '4567'), '4567'],
  ['secret of several words', 'password: my secret phrase', 'phrase'],
  ['secret of several words', 'login failed, password: my, secret; phrase', 'phrase'],
  ['secret of several words', is('password', 'my secret phrase'), 'phrase'],
  ['secret of several words', 'passphrase: correct horse battery staple', 'staple'],
  ['secret of several words', 'client_secret: my own phrase', 'phrase'],
  ['secret of several words', 'dbPass: my own phrase', 'phrase'],
  ['secret of several words', "{ password: my own phrase, user: 'x' }", 'phrase'],
  ['secret of several words', 'recovery token: apple river stone', 'stone'],
  ['secret of several words', 'password%3A%20my%20own%20phrase', 'phrase'],
  ['secret of several words', 'كلمة المرور: قطة تحب البحر', 'البحر'],
  ['secret of several words', 'باسورد: قطة تحب البحر', 'البحر'],
  ['snippet of a JSON error', 'Unexpected token J, "Jane Roe 12" is not valid JSON', 'Jane'],
  ['snippet of a JSON error', `Unexpected token 'J', "Jane Roe 12" is not valid JSON`, 'Roe'],
  ['snippet of a JSON error', `Unexpected token 'J', ..."e": "x", Jane Roe }"... is not valid JSON`, 'Jane'],
  ['snippet of a JSON error', `Unexpected token ',', "{"a":,\nJane Roe" is not valid JSON`, 'Jane'],
  ['snippet of a JSON error', `Unexpected token 'س', "سارة علي" is not valid JSON`, 'سارة'],
  ['snippet of a JSON error', '"Jane Roe" is not valid JSON', 'Jane'],
  ['snippet of a JSON error, cut', `Unexpected token 'J', "Jane Ro`, 'Jane'],
  ['session', is('session'), S],
  ['session', is('user_session'), S],
  ['session', is('session.sig'), S],
  ['session', is('connect.sid'), S],
  ['session', is('connect.sid', `s%3A${S}.c2ln`), S],
  ['session', is('sid', S, ': '), S],
  ['session', is('PHPSESSID'), S],
  ['short session name', is('sess'), S],
  ['short session name', is('SESS', S, ': '), S],
  ['short session name', is('user_sess'), S],
  ['short session name', is('userSess'), S],
  ['short session name', is('sess.sig'), S],
  ['short session name', is('sess', S, ':'), S],
  ['short session name', `sess%3D${S}`, S],
  ['looks like a stack line', `password: at ${S}:1`, S],
  ['looks like a stack line', is('password', `at ${S}:1`), S],
  ['looks like a stack line', `password:\n  at ${S}:1`, S],
  ['looks like a stack line', `password: at ${S}:12:5`, S],
  ['looks like a stack line', `dbPass: at ${S}:1`, S],
  // A line can end where the value of its last name has not yet come.
  ['value on the next line', `sess: abc, password:\n  ${S}`, S],
  ['value on the next line', `token: abc, password:\n  ${S}`, S],
  ['value on the next line', `token: abc, password:\r\n  ${S}`, S],
  ['value on the next line', `sess: abc, password =\n  ${S}`, S],
  ['value on the next line', `sess: abc, password =>\n  ${S}`, S],
  ['value on the next line', `sess: abc, password:\n\n  ${S}`, S],
  ['value on the next line', `sess=abc password:\n  ${S}`, S],
  ['value on the next line', `sess=abc, password:\n  ${S}`, S],
  ['value on the next line', `password: at x:1, token:\n  ${S}`, S],
  ['value on the next line', `sess: a, password:\n  token:\n  ${S}`, S],
  ['value on the next line', `cookie: a=1, password:\n  ${S}`, S],
  ['value on the next line', `dbPass: abc, apiKey:\n  ${S}`, S],
  ['value on the next line', `كلمة المرور: abc، توكن:\n  ${S}`, S],
  ['value on the next line', `Unexpected token J, "Jane password:\n  ${S}`, S],
  // The words of a position on a line of their own, but with more behind them, are a value.
  ['looks like a stack line', `password:\n  at ${S}:1:2 and more`, S],
  ['short session name', is('sess_key'), S],
  ['short session name', is('sess_data'), S],
  ['short session name', is('sess2'), S],
  ['short session name', is('userSess.sig'), S],
  ['short session name', is('USERSESS'), S],
  ['short session name', is('sess[id]'), S],
  ['encoded question mark', `/pings%3Ftoken=${S}`, S],
  ['encoded question mark', `/pings%253Ftoken=${S}`, S],
  ['encoded question mark', `/pings%3ftoken%3d${S}`, S],
  ['encoded question mark', `/pings%3Fsess=${S}`, S],
  ['e-mail', 'no user jane.roe+x@mail.example.com', 'jane'],
  ['e-mail', 'لا يوجد مستخدم user@مثال.مصر', 'مثال'],
  ['e-mail', 'سارة@مثال.مصر غير موجود', 'سارة'],
  ['e-mail', 'jane@example.xn--wgbh1c', 'jane'],
  ['phone', 'call +49 (0) 170-123 4567', '4567'],
  ['phone', 'اتصل على ٠١٠٠١٢٣٤٥٦٧', '٤٥٦٧'],
  ['phone', 'رقم٠١٠٠ ١٢٣ ٤٥٦٧', '٤٥٦٧'],
  ['phone', 'شماره ۰۹۱۲۳۴۵۶۷۸۹', '۶۷۸۹'],
  ['phone with direction marks', 'call \u202a+20 100 123 4567\u202c', '4567'],
  ['phone in a path', '/customers/01001234567/orders', '4567'],
  ['phone joined to a word', 'customer_01001234567', '4567'],
  ['card', 'card 4111 1111 1111 1111', '1111'],
  ['card in Arabic digits', 'بطاقة ٤١١١-١١١١-١١١١-١١١١', '١١١١'],
  ['bank account', 'pay DE89370400440532013000 now', '532013'],
  ['bank account', 'pay DE89 3704 0044 0532 0130 00 now', '0532'],
  ['bank account', 'حوّل إلى EG380019000500000000263180002', '263180'],
  ['bank account', 'pay de89370400440532013000', '532013'],
];

/** These come out exactly as they went in: they are what the reader searches for. */
const STAYS = [
  HEX,
  UUID,
  `row ${UUID} of trace ${HEX}`,
  `Key (id)=(${UUID}) is not present`,
  `invalid input: "${UUID}"`,
  '/api/v1/pings',
  `/api/v1/pings/${UUID}/items`,
  '/api/v1/%D8%B7%D9%84%D8%A8/%zz',
  'connect ECONNREFUSED db:5432',
  'job ping.requested, attempt 3 of 5, 1500 ms',
  "Cannot read properties of null (reading 'toISOString')",
  '    at PingService.create (/repo/libs/domain/ping/dist/ping.service.js:30:15)',
  'at file:///repo/node_modules/.pnpm/rxjs@7.8.2/dist/index.js:1:2',
  'at http://web:4000/node_modules/.pnpm/rxjs@7.8.2/dist/index.js:1:2',
  'at TokenStore.read (token-store.js:10:200)',
  'at Session.read (session.js:10:200)',
  'terminating connection due to idle-in-transaction session timeout',
  'password authentication failed for user "app"',
  'null value in column "password" of relation "users" violates not-null constraint',
  "Expected property name or '}' in JSON at position 1 (line 1 column 2)",
  'Unexpected end of JSON input',
  '"undefined" is not valid JSON',
  '"[object Object]" is not valid JSON',
  'error code: CLIENT_API_FAILED',
  'at 2026-12-25T10:00:00.000Z',
  'الطلب لم يكتمل: الخدمة غير متاحة',
  'رمز الخطأ: INTERNAL_ERROR',
  'assess=high, sessions=5',
  'session timeout=30',
  'ASSESS=1, possess: yes, obsess=no, reassess=now',
  'at sess.js:10:200',
  'at Sess.read (sess-store.js:10:200)',
];

test('secrets and personal data are removed, in Arabic and English', () => {
  const left = GONE.filter(([, text, mark]) => redact(text).includes(mark));
  assert.deepEqual(
    left.map(([kind, text]) => `${kind}: ${text} -> ${redact(text)}`),
    [],
  );
});

test('IDs, routes, positions and plain sentences stay readable', () => {
  assert.deepEqual(
    STAYS.map((text) => redact(text)),
    STAYS,
  );
});

test('what stands around a secret stays readable', () => {
  const text = redact(`login of ${UUID} failed: ${is('access_token')}, job 7`);
  assert.ok(text.includes(UUID) && text.includes('failed') && text.includes('job 7'), text);
});

test('the lines after a secret of several words, and other settings beside it, stay readable', () => {
  const frame = '    at App.send (/repo/dist/app.js:10:200)';
  assert.equal(redact(`Error: password: my own phrase\n${frame}`), `Error: password: [secret]\n${frame}`);
  assert.equal(redact(`Error: invalid password:\n${frame}`), `Error: invalid password:\n${frame}`);
  assert.equal(redact(`SyntaxError: Unexpected token 'J', "Jane Roe" is not valid JSON\n${frame}`), `SyntaxError: Unexpected token 'J', "…" is not valid JSON\n${frame}`);
  assert.equal(redact(`${is('password', 'my own phrase')} host=db port=5432`), `${is('password', '[secret]')} host=db port=5432`);
  // The name of an error is not the name of a secret: no more than one word of its message is lost.
  assert.ok(redact('JsonWebTokenError: invalid signature').endsWith(' signature'));
  // The other forms of a stack position that Node writes on a line of its own.
  for (const next of ['at /repo/dist/app.js:10:200', 'at async App.send (/repo/dist/app.js:10:200)', 'at App.send (/repo/dist/app.js:10:200) {']) {
    const text = `Error: invalid password:\r\n    ${next}\r\n  code: 1`;
    assert.equal(redact(text), text);
  }
  // A secret whose line ends in another name takes that line and the next, and stops before a stack.
  assert.equal(redact(`Error: password: my phrase, token:\n${frame}`), `Error: password: [secret]\n${frame}`);
  assert.equal(redact(`Error: password: my phrase, token:\n  abc\n${frame}`), `Error: password: [secret]\n${frame}`);
});

test('a text that is cut does not end in half of a secret', () => {
  // The cut falls on every place of the address and of the phone number once.
  for (let lead = 1170; lead <= 1200; lead += 1) {
    const before = 'a-b '.repeat(400).slice(0, lead);
    for (const secret of ['jane.roe@example.com', '01001234567']) {
      const text = redact(`${before} ${secret} and more`, 600);
      assert.ok(!/jane|0100123/.test(text), text.slice(-60));
      const direct = redact(`${before.slice(0, lead - 600)} ${secret} and more`, 600);
      assert.ok(!/jane|0100123/.test(direct), direct.slice(-60));
    }
  }
});

test('no input makes it slow', () => {
  const pieces = [
    'a', '1', ' ', '@', 'a@', 'a.', '=(', '((', '?', '?a=', '://', '://a:', 'token', 'token-', 'password:', '"', ':"',
    '\\"', '\\', '%', '%4', '%25', '%FF', 'eyJ', 'eyJa.', 'AA11', 'AA11 ', '1 ', '1-', '٠', 'كلمة ', 'رمز ', '\n',
    ['-----BEGIN PRIVATE', 'KEY-----'].join(' '), '\\u0040', '[', "'",
    'password: a', 'password=a ', 'password=a b=', 'password:\n at ', 'dbPass: a ', 'TokenError: a ', 'Unexpected token J, "', 'Unexpected token ',
    '" is not valid JSON', 'session=', 'session', 'connect.sid=', 'sid: ', 'a ',
    'password:\n', ':\n', 'a: \n \n', '=\n', 'sess_', 'sess[', 'sess2', 'cookie: a:\n',
  ];
  const slow: string[] = [];
  for (const first of pieces) {
    for (const second of ['', ...pieces]) {
      const text = (first + second).repeat(8000).slice(0, 8000);
      const started = performance.now();
      redact(text, 4000);
      const ms = performance.now() - started;
      if (ms > 250) slow.push(`${JSON.stringify(first + second)} ${Math.round(ms)} ms`);
    }
  }
  assert.deepEqual(slow, []);
});
