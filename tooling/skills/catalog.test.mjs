// Tests of catalog.mjs. They write only in temporary folders.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { CATALOG, render, verdictOf } from './catalog.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SCRIPT = join(REPO, 'tooling/skills/catalog.mjs');
const text = readFileSync(join(REPO, CATALOG), 'utf8');
const SOURCES = ['VERSION', '.claude/settings.json', 'tooling/skills/map.json', 'tooling/claude/project/skills',
  'tooling/evals/routing', 'tooling/tools/README.md', 'docs/spec/tool-inspection-2026-12.md'];
const RUN = 'tooling/evals/routing/measured.json';
const TOOLS = 'tooling/tools/README.md';

/** A copy of the sources of the catalog, to change one of them. */
function copy(t) {
  const root = mkdtempSync(join(tmpdir(), 'ak-catalog-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const path of SOURCES) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    cpSync(join(REPO, path), join(root, path), { recursive: true });
  }
  return root;
}

/** Changes one source of a copy, and fails when the change found nothing to change. */
function change(root, path, edit) {
  const before = readFileSync(join(root, path), 'utf8');
  const after = edit(before);
  assert.notEqual(after, before, `${path}: the change of the test found nothing`);
  writeFileSync(join(root, path), after);
}
const run = (edit) => (json) => { const data = JSON.parse(json); edit(data); return JSON.stringify(data); };
const swap = (from, to) => (s) => s.replace(from, to);

test('the catalog says what exists', () => {
  const problems = [];
  assert.ok(render(text, REPO, problems) === text, 'run node tooling/skills/catalog.mjs');
  assert.deepEqual(problems, []);
});

test('a second run changes nothing', () => {
  const once = render(text.replace('| VERIFIED |', '| PLANNED |'));
  assert.equal(render(once), once);
  assert.equal(once, text);
});

test('every source of the catalog changes what it says', async (t) => {
  const cases = [
    ['VERSION', () => '9.9.9\n'],
    ['.claude/settings.json', run((s) => { s.skillOverrides['ak-debug'] = 'name-only'; delete s.skillOverrides['ak-seo']; })],
    ['tooling/skills/map.json', run((m) => { m.places = m.places.filter((p) => p.id !== 'systematic-debugging'); })],
    ['tooling/claude/project/skills/ak-debug/SKILL.md', swap('---\n', '---\ndisable-model-invocation: true\n')],
    [RUN, run((r) => { r.measured = '2030-01-01'; })],
    ['tooling/evals/routing/requests.json', run((list) => { for (const r of list) r.want = r.want.filter((n) => n !== 'ak-debug'); })],
    [TOOLS, swap('| 8.30.1 |', '| 8.99.9 |')],
    ['docs/spec/tool-inspection-2026-12.md', swap('| 2.98.0 | GPL-2.0 (COPYING) | TRIAL |', '| 2.98.0 | GPL-2.0 (COPYING) | RESTRICTED |')],
  ];
  for (const [path, edit] of cases) {
    await t.test(path, (s) => {
      const root = copy(s);
      change(root, path, edit);
      assert.notEqual(render(text, root), text);
    });
  }
});

test('a skill that is gone is no longer VERIFIED', (t) => {
  const root = copy(t);
  rmSync(join(root, 'tooling/claude/project/skills/ak-debug/SKILL.md'));
  const problems = [];
  const out = render(text, root, problems);
  assert.notEqual(out, text);
  assert.match(out, /^\| `ak-debug` \| PLANNED \| — \|/m);
  assert.match(out, /^\| `systematic-debugging` \|.*\| PLANNED \| `ak-debug\/SKILL\.md` \|$/m);
  assert.ok(problems.includes('missing: ak-debug/SKILL.md'), problems.join('\n'));
  assert.match(out, /^46 skills exist .*, and 1 are missing\./m);
  assert.match(out, /[1-9]\d* point at a file that is missing\.$/m);
});

test('a mapped file that is gone is a problem, and its entries are not counted as written', (t) => {
  const root = copy(t);
  rmSync(join(root, 'tooling/claude/project/skills/ak-angular/references/angular-architecture.md'));
  const problems = [];
  const out = render(text, root, problems);
  assert.ok(problems.some((p) => p.startsWith('missing: ak-angular/references/angular-architecture.md')), problems.join('\n'));
  assert.match(out, /^\| `angular-architecture` \|.*\| PLANNED \|/m);
  assert.match(out, /[1-9]\d* point at a file that is missing\.$/m);
});

test('a missing mapped file fails the run, writes nothing, and a link to the script works too', (t) => {
  const root = copy(t);
  mkdirSync(join(root, dirname(CATALOG)), { recursive: true });
  writeFileSync(join(root, CATALOG), text);
  const link = join(root, 'linked-catalog.mjs');
  symlinkSync(SCRIPT, link);
  const start = (script, ...args) => spawnSync(process.execPath, [script, '--root', root, ...args], { encoding: 'utf8' });
  for (const script of [SCRIPT, link]) {
    const good = start(script, '--check');
    assert.equal(good.status, 0, good.stdout + good.stderr);
    assert.match(good.stdout, /^OK catalog: nothing to change/);
  }
  rmSync(join(root, 'tooling/claude/project/skills/ak-angular/references/angular-architecture.md'));
  for (const args of [[], ['--check']]) {
    const bad = start(link, ...args);
    assert.equal(bad.status, 1, bad.stdout + bad.stderr);
    assert.match(bad.stdout, /FAIL missing: ak-angular\/references\/angular-architecture\.md/);
    assert.equal(readFileSync(join(root, CATALOG), 'utf8'), text);
  }
});

test('without a measurement nothing is VERIFIED', (t) => {
  const root = copy(t);
  rmSync(join(root, RUN));
  assert.match(render(text, root), /: 0 `VERIFIED`, 47 `IMPLEMENTED`/);
});

test('a wanted skill that no passed session opened is not VERIFIED', async (t) => {
  const cases = {
    'no session opened it': (r) => { for (const q of r.requests) for (const m of ['opus', 'sonnet']) q[m].opened = q[m].opened.filter((n) => n !== 'ak-debug'); },
    'only one model opened it': (r) => { for (const q of r.requests) q.sonnet.opened = q.sonnet.opened.filter((n) => n !== 'ak-debug'); },
    'it was opened in failed requests only': (r) => { for (const q of r.requests) for (const m of ['opus', 'sonnet']) if (q[m].opened.includes('ak-debug')) q[m].passed = false; },
  };
  for (const [name, edit] of Object.entries(cases)) {
    await t.test(name, (s) => {
      const root = copy(s);
      change(root, RUN, run(edit));
      assert.match(render(text, root), /^\| `ak-debug` \| IMPLEMENTED \|/m);
    });
  }
});

test('the verdict of a tool comes from the tool list', (t) => {
  const root = copy(t);
  change(root, TOOLS, (s) => s.split('\n').map((line) => (line.startsWith('| [gitleaks]') ? line.replace('| pinned |', '| **refused**: it says too much |') : line)).join('\n'));
  assert.match(render(text, root), /^\| `gitleaks` \|.*\| REJECTED: refused, it says too much \|/m);
  assert.deepEqual(verdictOf('a', 'pinned'), { status: 'TRIAL' });
  assert.deepEqual(verdictOf('a', 'pinned for images; refused for the lock file (`pnpm sbom`)'), { status: 'TRIAL' });
  assert.deepEqual(verdictOf('a', '**refused** for now: no fault found'), { status: 'DEFERRED: refused for now, no fault found' });
});

test('a tool row that is unknown or contradicts itself stops the run', async (t) => {
  const gitleaks = (edit) => (s) => s.split('\n').map((line) => (line.startsWith('| [gitleaks]') ? edit(line) : line)).join('\n');
  const cases = {
    'an unknown verdict': [gitleaks((l) => l.replace('| pinned |', '| maybe |')), /verdict of "gitleaks" cannot be read/],
    'pinned and refused at once': [gitleaks((l) => l.replace('| pinned |', '| pinned, refused: no |')), /cannot be read/],
    'refused and pinned at once': [gitleaks((l) => l.replace('| pinned |', '| **refused**: pinned elsewhere |')), /cannot be read/],
    'two rows for one tool': [gitleaks((l) => `${l}\n${l.replace('| pinned |', '| **refused**: no |')}`), /two rows for "gitleaks"/],
    'a tool that the catalog does not know': [gitleaks((l) => l.replace('[gitleaks]', '[gitleeks]')), /knows no tool "gitleeks"/],
    'a tool that is gone': [gitleaks(() => ''), /no row for "gitleaks"/],
  };
  for (const [name, [edit, want]] of Object.entries(cases)) {
    await t.test(name, (s) => {
      const root = copy(s);
      change(root, TOOLS, edit);
      assert.throws(() => render(text, root), want);
    });
  }
});

test('a skill that only the owner starts is IMPLEMENTED', () => {
  assert.match(text, /^\| `ak-sync` \| IMPLEMENTED \| only when the owner types it \|/m);
});

test('the three skills with an effect outside are of the owner alone, and no row lets an agent merge', () => {
  for (const name of ['ak-release-staging', 'ak-release-production', 'ak-sync']) {
    assert.match(text, new RegExp(`^\\| \`${name}\` \\| IMPLEMENTED \\| only when the owner types it \\|`, 'm'));
  }
  assert.match(text, /^\| 24 \| `ak-release-staging` \| STAGING \| \*\*owner only\*\*/m);
  assert.doesNotMatch(text, /orchestrator\/owner|Orchestrator's workflow or the owner|merge via/i);
});

test('a skill with a file condition is shown as such', () => {
  for (const name of ['ak-angular', 'ak-backend']) {
    assert.match(text, new RegExp(`^\\| \`${name}\` \\| VERIFIED \\| [^|]*only after Claude has read a matching file \\(\`paths\`\\) \\|`, 'm'));
  }
});

test('no tool row says APPROVED: the owner approved none', () => {
  const tools = text.slice(text.indexOf('# Part 6'), text.indexOf('# Part 11'));
  assert.doesNotMatch(tools, /\| APPROVED \|/);
});

test('the counts of the catalog', () => {
  assert.match(text, /^The catalog holds \*\*273\*\* specialist entries: P0 76, P1 132, P2 and P3 65 /m);
});
