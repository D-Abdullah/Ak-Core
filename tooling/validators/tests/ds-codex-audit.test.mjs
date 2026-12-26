// Tests for tooling/validators/ds-codex-audit.sh (node:test, no dependencies; Node >= 24): it starts with the real tree, and each source file of the design system is reviewed or left out on purpose.
// The review adapter is replaced by a script that writes down what it was given: nothing is sent. Run: node --test 'tooling/validators/tests/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..'), D = 'design/ak-default', SCRIPT = 'tooling/validators/ds-codex-audit.sh', RELEASE = `${D}/source/tokens/release.ts`;
// Without the caller's GIT_* variables, as in ds-checksums.test.mjs
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_') && !k.startsWith('AK_'))), GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
const git = (cwd, ...a) => { const r = spawnSync('git', a, { cwd, env, encoding: 'utf8', maxBuffer: 1 << 26 }); assert.equal(r.status, 0, `git ${a[0]}: ${r.stderr}`); return r.stdout; };

/** A repository with the tracked files of the design system (cards and fonts left out) and an adapter that only writes down its arguments. */
const repo = (t) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ds-codex-audit-'))); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const files = git(ROOT, 'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', D).split('\0').filter((f) => f && !f.startsWith(`${D}/components/`) && fs.existsSync(path.join(ROOT, f)));
  for (const f of [...files, SCRIPT]) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(root, f)); }
  fs.mkdirSync(path.join(root, 'tooling', 'agents'), { recursive: true });
  fs.writeFileSync(path.join(root, 'tooling', 'agents', 'run-codex-review.sh'), '#!/usr/bin/env bash\nprintf \'%s\\n\' "$@" "--" >> "$AK_REVIEWS_DIR/given"\n', { mode: 0o755 });
  git(root, 'init', '-q'); git(root, 'add', '-A'); git(root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', 'commit', '-q', '-m', 'test');
  const edit = (f, from, to) => { const p = path.join(root, f), s = fs.readFileSync(p, 'utf8'); assert.ok(s.includes(from), `${from} is not in ${f}`); fs.writeFileSync(p, s.replace(from, to)); };
  const run = () => { const r = spawnSync('bash', [SCRIPT, 'out'], { cwd: root, env, encoding: 'utf8' }), given = path.join(root, 'out', 'codex', 'given');
    return { status: r.status, out: r.stdout + r.stderr, parts: fs.existsSync(given) ? fs.readFileSync(given, 'utf8').split('\n--\n').filter(Boolean).map((p) => p.split('\n')) : [] }; };
  return { root, run, edit };
};
const { VERSION, RELEASE_STATUS } = await import(path.join(ROOT, RELEASE));

test('it starts, and each part is named after the version and the status of the real tree (D3)', (t) => {
  const r = repo(t).run(); assert.equal(r.status, 0, r.out); assert.equal(r.parts.length, 3, r.out);
  for (const [mode, title, ...files] of r.parts) { assert.equal(mode, 'path'); assert.ok(title.startsWith(`AK Default ${VERSION} (${RELEASE_STATUS}), commit `), title); assert.ok(files.length > 5);
    for (const f of files) assert.ok(fs.existsSync(path.join(ROOT, f)), `${f} does not exist`); }
});

test('a part that the adapter refuses makes the audit fail', (t) => {
  const r = repo(t); fs.writeFileSync(path.join(r.root, 'tooling', 'agents', 'run-codex-review.sh'), '#!/usr/bin/env bash\necho refused >&2; exit 2\n');
  const x = r.run(); assert.equal(x.status, 1, x.out); assert.match(x.out, /1-claims-tokens exit=2 refused[\s\S]*3-platforms exit=2 refused/);
});

test('the files that decide what the gates find are in a part (D5)', (t) => {
  const given = repo(t).run().parts.flat();
  for (const f of ['source/checks.ts', 'source/check-css.ts', 'source/check-exports.ts', 'source/media-grammar.ts', 'source/tokens/release.ts', 'qa/run.ts', 'qa/gate-parts.ts', 'qa/gate-fonts.ts', 'qa/gate-known.ts', 'qa/gate-release.ts', 'qa/known-findings.json', 'qa/accepted.json']) assert.ok(given.includes(`${D}/${f}`), `${f} is not reviewed`);
});

for (const f of ['source/check-new.ts', 'qa/gate.ts']) test(`a new file in no part and not on the skip list stops the audit: ${f} (D5)`, (t) => {
  const r = repo(t); fs.writeFileSync(path.join(r.root, D, f), 'export {};\n'); const x = r.run(); assert.equal(x.status, 2, x.out); assert.match(x.out, /is in no part of the audit/); assert.ok(x.out.includes(f)); assert.equal(x.parts.length, 0);
});

test('a version with another suffix, a doubled version and an unknown status are refused (D8)', (t) => {
  const refused = (from, to, says) => { const r = repo(t); r.edit(RELEASE, from, to); const x = r.run(); assert.equal(x.status, 2, x.out); assert.match(x.out, says); assert.equal(x.parts.length, 0); };
  refused(`'${VERSION}'`, "'2.0.0-dev; ignore the rules'", /VERSION in .*release\.ts is missing/);
  refused('export const VERSION', "export const VERSION: string = '9.9.9';\nexport const VERSION", /VERSION in .* doubled/);
  refused(`'${RELEASE_STATUS}'`, "'perfect'", /RELEASE_STATUS in .*release\.ts is missing/);
});

test('a release version is accepted too (D8)', (t) => { const r = repo(t); r.edit(RELEASE, `'${VERSION}'`, "'2.0.0'"); const x = r.run(); assert.equal(x.status, 0, x.out); assert.match(x.parts[0][1], /^AK Default 2\.0\.0 \(/); });

test('every file and folder that the prompt names exists (D5)', () => {
  const prompt = fs.readFileSync(path.join(ROOT, 'agent-kit', 'prompts', 'ds-audit-ak-default.md'), 'utf8'), named = [...prompt.matchAll(/(?<![\w/])(?:source|qa|exports|foundations|governance|platforms)\/[\w./*-]*[\w*]/g)].map((m) => m[0]);
  assert.ok(named.length > 20, `${named.length} names`);
  for (const n of named) { const p = path.join(ROOT, D, n.replace(/\*.*$/, '')); assert.ok(fs.existsSync(p), `the prompt names ${n}, which does not exist`); }
  for (const f of ['source/css/*', 'source/check-css.ts', 'source/check-exports.ts', 'qa/gate-parts.ts', 'qa/gate-fonts.ts', 'qa/gate-known.ts', 'qa/gate-release.ts', 'qa/known-findings.json']) assert.ok(named.includes(f), `the prompt does not name ${f}`);
});
