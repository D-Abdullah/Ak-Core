// Tests of sync.mjs, coverage.mjs and check-all.mjs. They write only in temporary folders.
// Run: node --test tooling/skills/
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAll } from './check-all.mjs';
import { catalogIds, coverage } from './coverage.mjs';
import { STATE, sync } from './sync.mjs';
import './check-own.test.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SOURCE = 'tooling/claude/project/skills';
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function temp(files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'skills-test-'));
  made.push(root);
  for (const [path, text] of Object.entries(files)) put(root, path, text);
  return root;
}
function put(root, path, text) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}
const read = (root, path) => readFileSync(join(root, path), 'utf8');
const tree = () => temp({
  [`${SOURCE}/one/SKILL.md`]: 'one\n',
  [`${SOURCE}/one/references/more.md`]: 'more\n',
  [`${SOURCE}/one/check.mjs`]: 'check\n',
  [`${SOURCE}/ak-plan/SKILL.md`]: 'plan\n',
  [`${SOURCE}/ak-plan/plan.mjs`]: 'new script\n',
});

test('sync writes both agents as real files and leaves the checks in the source', () => {
  const root = tree();
  chmodSync(join(root, `${SOURCE}/one/references/more.md`), 0o755);
  const report = sync({ root });
  assert.equal(report.refused.length, 0);
  for (const agent of ['.claude', '.agents']) {
    assert.equal(read(root, `${agent}/skills/one/SKILL.md`), 'one\n');
    assert.ok(lstatSync(join(root, `${agent}/skills/one/SKILL.md`)).isFile());
    assert.equal(statSync(join(root, `${agent}/skills/one/references/more.md`)).mode & 0o111, 0o111);
    assert.ok(!existsSync(join(root, `${agent}/skills/one/check.mjs`)));
  }
  assert.deepEqual(sync({ root, check: true }).drift, []);
});

test('sync never writes plan.mjs of ak-plan', () => {
  const root = tree();
  put(root, '.claude/skills/ak-plan/plan.mjs', 'protected script\n');
  const report = sync({ root, overwrite: ['.claude/skills/ak-plan/plan.mjs'] });
  assert.equal(read(root, '.claude/skills/ak-plan/plan.mjs'), 'protected script\n');
  assert.ok(!existsSync(join(root, '.agents/skills/ak-plan/plan.mjs')));
  assert.ok(report.notes.some((n) => n.startsWith('protected, left alone: .claude/skills/ak-plan/plan.mjs')));
});

test('--check reports drift and writes nothing', () => {
  const root = tree();
  const first = sync({ root, check: true });
  assert.ok(first.drift.length > 0);
  assert.ok(!existsSync(join(root, '.claude')) && !existsSync(join(root, STATE)));
  sync({ root });
  const state = read(root, STATE);
  put(root, `${SOURCE}/one/SKILL.md`, 'two\n');
  assert.deepEqual(sync({ root, check: true }).drift.sort(), ['differs from its source: .agents/skills/one/SKILL.md', 'differs from its source: .claude/skills/one/SKILL.md']);
  assert.equal(read(root, '.claude/skills/one/SKILL.md'), 'one\n');
  assert.equal(read(root, STATE), state);
});

test('a target that was changed by hand is refused until it is named', () => {
  const root = tree();
  sync({ root });
  put(root, '.claude/skills/one/SKILL.md', 'by hand\n');
  put(root, `${SOURCE}/one/SKILL.md`, 'two\n');
  for (const round of [1, 2]) {
    const report = sync({ root });
    assert.equal(report.refused.length, 1, `round ${round}`);
    assert.equal(read(root, '.claude/skills/one/SKILL.md'), 'by hand\n');
  }
  assert.equal(read(root, '.agents/skills/one/SKILL.md'), 'two\n');
  sync({ root, overwrite: ['.claude/skills/one/SKILL.md'] });
  assert.equal(read(root, '.claude/skills/one/SKILL.md'), 'two\n');
});

test('a different target without a record is refused', () => {
  const root = tree();
  put(root, '.claude/skills/one/SKILL.md', 'older\n');
  assert.equal(sync({ root }).refused.length, 1);
  assert.equal(read(root, '.claude/skills/one/SKILL.md'), 'older\n');
});

test('only a known and unchanged file is deleted', () => {
  const root = tree();
  sync({ root });
  put(root, '.claude/skills/one/own.md', 'mine\n');
  put(root, '.claude/skills/other/SKILL.md', 'mine\n');
  put(root, '.agents/skills/one/references/more.md', 'by hand\n');
  rmSync(join(root, `${SOURCE}/one/references/more.md`));
  const report = sync({ root });
  assert.deepEqual(report.deleted, ['.claude/skills/one/references/more.md']);
  assert.equal(read(root, '.agents/skills/one/references/more.md'), 'by hand\n');
  assert.equal(read(root, '.claude/skills/one/own.md'), 'mine\n');
  assert.equal(read(root, '.claude/skills/other/SKILL.md'), 'mine\n');
});

test('a state file cannot make sync delete outside the targets', () => {
  const root = tree();
  put(root, 'keep.md', '');
  put(root, STATE, JSON.stringify({ 'keep.md': 'x', '.claude/skills/../../keep.md': 'x' }));
  sync({ root, overwrite: ['keep.md', '.claude/skills/../../keep.md'] });
  assert.ok(existsSync(join(root, 'keep.md')));
});

test('sync writes through no link', () => {
  const root = tree();
  const outside = temp();
  mkdirSync(join(root, '.claude/skills'), { recursive: true });
  symlinkSync(outside, join(root, '.claude/skills/one'));
  const report = sync({ root });
  assert.ok(report.refused.some((r) => r.includes('is a link')));
  assert.ok(!existsSync(join(outside, 'SKILL.md')));
});

test('sync stops on a folder without skills and on a link in the source', () => {
  assert.throws(() => sync({ root: temp() }), /no skill found/);
  const root = tree();
  symlinkSync(join(root, `${SOURCE}/one/SKILL.md`), join(root, `${SOURCE}/one/link.md`));
  assert.throws(() => sync({ root }), /holds a link/);
});

const MAP = JSON.parse(readFileSync(join(REPO, 'tooling/skills/map.json'), 'utf8'));
const mapWith = (change) => {
  const map = structuredClone(MAP);
  change(map);
  const root = temp({ 'map.json': JSON.stringify(map) });
  return coverage({ map: join(root, 'map.json'), planned: true }).problems;
};

test('every expected ID of the catalog is placed once', () => {
  const report = coverage({ planned: true });
  assert.deepEqual(report.problems, []);
  assert.equal(report.expected, 245);
  assert.equal(report.placed, 245);
  assert.deepEqual(Object.fromEntries(Object.entries(report.counts).map(([k, c]) => [k, c.placed])), { entry: 201, addition: 7, forward: 1, workflow: 36 });
});

test('a removed ID makes coverage fail', () => {
  assert.deepEqual(mapWith((m) => { m.places = m.places.filter((p) => p.id !== 'multi-tenant-isolation'); }), ['not placed: multi-tenant-isolation']);
});

test('a doubled ID, an unknown ID, an unknown skill and a step without its ID fail', () => {
  assert.deepEqual(mapWith((m) => m.places.push({ ...m.places[0] })), [`placed twice: ${MAP.places[0].id}`]);
  assert.ok(mapWith((m) => m.places.push({ id: 'made-up', skill: 'ak', file: 'SKILL.md', heading: 'made-up' })).includes('not in the catalog: made-up'));
  assert.ok(mapWith((m) => { m.places[0].skill = 'ak-nothing'; }).some((p) => p.includes('unknown skill')));
  assert.ok(mapWith((m) => { m.places.find((p) => p.id === 'ak-intake').heading = 'Intake'; }).some((p) => p.includes('must hold the ID')));
});

test('without --planned an unwritten place fails, and a heading in a code block does not count', () => {
  const catalog = [
    '# Part 3 — Workflow', '| 1 | `ak-step` | x |',
    '# Part 4 — Specialist', '| `entry-one` | x | P0 |', '| `parallax-and-scroll-storytelling` | x | P2 |',
    '### Accepted additions (counted beside the 266)', '| `more-one` | K | x | P1 | y |', '| `later-one` | K | x | P2 | y |',
  ].join('\n');
  assert.deepEqual([...catalogIds(catalog).ids.keys()], ['ak-step', 'entry-one', 'parallax-and-scroll-storytelling', 'more-one']);
  const places = [...catalogIds(catalog).ids.keys()].map((id) => ({ id, skill: 's0', file: 'SKILL.md', heading: id }));
  const root = temp({
    'docs/spec/AK-CORE-CATALOG.md': catalog,
    'tooling/skills/map.json': JSON.stringify({ skills: Array.from({ length: 46 }, (_, i) => `s${i}`), places }),
    [`${SOURCE}/s0/SKILL.md`]: '## Step `ak-step`\n## entry-one-more\n```\n## more-one\n```\n## parallax-and-scroll-storytelling\n',
  });
  assert.deepEqual(coverage({ root, planned: true }).problems, []);
  const full = coverage({ root });
  assert.deepEqual(full.missing.map((m) => m.split(':')[0]), ['entry-one', 'more-one']);
  assert.equal(full.problems.filter((p) => p.startsWith('not written')).length, 2);
  assert.equal(full.problems.filter((p) => p.startsWith('no skill')).length, 45);
});

const skill = (name, extra = '') => `---\nname: ${name}\ndescription: Use for x. Not for y. Arabic requests count.\n---\n\n${extra}\n`;

test('check-all checks the sources before the copies exist, and finds a fault', () => {
  const root = temp({
    [`${SOURCE}/good/SKILL.md`]: skill('good', 'See `.claude/skills/good/more.md` and `.claude/skills/bad/SKILL.md`.'),
    [`${SOURCE}/good/more.md`]: 'more\n',
    [`${SOURCE}/bad/SKILL.md`]: skill('bad', 'See `tooling/nothing/here.sh`.'),
  });
  const results = Object.fromEntries(checkAll({ root }).map((r) => [r.name, r.problems]));
  assert.deepEqual(results.good, []);
  assert.deepEqual(results.bad, ['names a missing path: tooling/nothing/here.sh']);
  assert.ok(!existsSync(join(root, '.claude')));
  assert.ok(existsSync(join(root, `${SOURCE}/good/more.md`)));
});
