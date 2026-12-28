// Tests of sync.mjs, coverage.mjs and check-all.mjs. They write only in temporary folders.
// Run: node --test tooling/skills/
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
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

const PLAN = '.claude/skills/ak-plan/plan.mjs';
const cli = (root, ...args) => spawnSync(process.execPath, [join(REPO, 'tooling/skills/sync.mjs'), '--root', root, ...args], { encoding: 'utf8' });
const sum = (text) => createHash('sha256').update(text).digest('hex');

test('only .claude plan.mjs of ak-plan is protected: a difference needs an owner patch', () => {
  const root = tree();
  put(root, PLAN, 'protected script\n');
  const report = sync({ root, overwrite: [PLAN] });
  assert.equal(read(root, PLAN), 'protected script\n');
  assert.equal(read(root, '.agents/skills/ak-plan/plan.mjs'), 'new script\n');
  assert.equal(read(root, '.claude/skills/one/SKILL.md'), 'one\n', 'the other files are still written');
  assert.deepEqual(report.patch, [`${PLAN}: differs from its source, needs an owner patch`]);
  for (const args of [[], ['--check']]) {
    const run = cli(root, ...args);
    assert.equal(run.status, 1, run.stdout);
    assert.match(run.stdout, /needs an owner patch/);
  }
});

test('a missing protected plan.mjs needs an owner patch and is not written', () => {
  const root = tree();
  assert.deepEqual(sync({ root }).patch, [`${PLAN}: is missing, needs an owner patch`]);
  assert.ok(!existsSync(join(root, PLAN)));
  put(root, PLAN, 'new script\n');
  assert.deepEqual(sync({ root }).patch, []);
  assert.equal(cli(root, '--check').status, 0);
});

test('check-all sees a protected file that differs from its source', () => {
  const root = temp({ [`${SOURCE}/ak-plan/SKILL.md`]: skill('ak-plan'), [`${SOURCE}/ak-plan/plan.mjs`]: 'new\n', [PLAN]: 'old\n' });
  assert.deepEqual(checkAll({ root })[0].problems, [`${PLAN}: differs from its source, needs an owner patch`]);
  put(root, PLAN, 'new\n');
  assert.deepEqual(checkAll({ root })[0].problems, []);
});

test('the delete loop never removes the protected file', () => {
  const root = tree();
  put(root, PLAN, 'new script\n');
  sync({ root });
  const state = JSON.parse(read(root, STATE));
  state[PLAN] = sum('new script\n');
  put(root, STATE, JSON.stringify(state));
  rmSync(join(root, `${SOURCE}/ak-plan/plan.mjs`));
  sync({ root, overwrite: [PLAN] });
  assert.ok(existsSync(join(root, PLAN)));
});

test('only the own checks, own tests and the sample plan stay with the source', () => {
  const root = tree();
  const kept = ['one/scripts/check.mjs', 'one/scripts/run.test.mjs', 'one/sample-plan.md', 'one/references/check.mjs'];
  const stays = ['one/check.mjs', 'one/more.test.mjs', 'ak-plan/sample-plan.md'];
  for (const file of [...kept, ...stays.slice(1)]) put(root, `${SOURCE}/${file}`, 'x\n');
  sync({ root });
  for (const file of kept) assert.ok(existsSync(join(root, `.agents/skills/${file}`)), file);
  for (const file of stays) assert.ok(!existsSync(join(root, `.agents/skills/${file}`)), file);
});

test('check-all leaves the source-only files out of the live copies that it makes', () => {
  const root = temp({
    [`${SOURCE}/own/SKILL.md`]: skill('own'),
    [`${SOURCE}/own/scripts/check.mjs`]: 'x\n',
    [`${SOURCE}/own/check.mjs`]: "import { existsSync } from 'node:fs';\nconst live = (f) => existsSync(new URL(`../../../../../.claude/skills/own/${f}`, import.meta.url));\nconsole.log(live('scripts/check.mjs') && !live('check.mjs') ? 'OK own: 0 problem(s)' : 'FAIL own: wrong live copy');\n",
  });
  assert.deepEqual(checkAll({ root })[0].problems, []);
});

test('a target is written through a new file and a rename', () => {
  const root = tree();
  sync({ root });
  const before = statSync(join(root, '.claude/skills/one/SKILL.md')).ino;
  put(root, `${SOURCE}/one/SKILL.md`, 'two\n');
  sync({ root });
  assert.notEqual(statSync(join(root, '.claude/skills/one/SKILL.md')).ino, before);
});

test('a run that fails halfway saves what it wrote', { skip: process.getuid?.() === 0 }, () => {
  const root = tree();
  sync({ root });
  put(root, `${SOURCE}/one/SKILL.md`, 'two\n');
  chmodSync(join(root, '.agents/skills/one'), 0o555);
  try {
    assert.throws(() => sync({ root }), /EACCES/);
  } finally {
    chmodSync(join(root, '.agents/skills/one'), 0o755);
  }
  const state = JSON.parse(read(root, STATE));
  assert.equal(state['.claude/skills/one/SKILL.md'], sum('two\n'));
  assert.equal(state['.agents/skills/one/SKILL.md'], sum('one\n'));
  assert.deepEqual(readdirSync(join(root, '.agents/skills/one')).sort(), ['SKILL.md', 'references']);
});

test('a broken state file is named, with the way out', () => {
  for (const text of ['{ not json', 'null', '[]']) {
    const root = tree();
    put(root, STATE, text);
    assert.throws(() => sync({ root }), /tooling\/skills\/sync-state\.json.*git checkout/, text);
  }
});

test('--overwrite with a path that no target uses is an error', () => {
  const root = tree();
  put(root, PLAN, 'new script\n');
  const report = sync({ root, overwrite: ['.claude/skills/one/SKIL.md'] });
  assert.deepEqual(report.refused, ['.claude/skills/one/SKIL.md: --overwrite names no file of a target']);
  assert.equal(cli(root, '--overwrite', 'nothing.md').status, 1);
});

test('in a fresh copy, two equal targets may be renewed and a hand edit may not', () => {
  const root = tree();
  put(root, PLAN, 'new script\n');
  sync({ root });
  put(root, STATE, '{ "baseline": "copy" }\n');
  put(root, `${SOURCE}/one/SKILL.md`, 'two\n');
  put(root, `${SOURCE}/one/references/more.md`, 'newer\n');
  put(root, '.claude/skills/one/references/more.md', 'by hand\n');
  assert.equal(sync({ root, check: true }).drift.length, 2);
  const report = sync({ root });
  assert.equal(read(root, '.claude/skills/one/SKILL.md'), 'two\n');
  assert.equal(read(root, '.agents/skills/one/SKILL.md'), 'two\n');
  assert.equal(read(root, '.claude/skills/one/references/more.md'), 'by hand\n');
  assert.equal(report.refused.length, 2);
  assert.ok(!('baseline' in JSON.parse(read(root, STATE))));
});

const FOUR = [
  '# Part 3 — Workflow', '| 1 | `ak-step` | x |',
  '# Part 4 — Specialist', '| `entry-one` | x | P0 |', '| `parallax-and-scroll-storytelling` | x | P2 |',
  '### Accepted additions (counted beside the 266)', '| `more-one` | K | x | P1 | y |',
].join('\n');
const FOUR_IDS = ['ak-step', 'entry-one', 'parallax-and-scroll-storytelling', 'more-one'];

test('--skill is strict for one finished skill', () => {
  const root = temp({
    'docs/spec/AK-CORE-CATALOG.md': FOUR,
    'tooling/skills/map.json': JSON.stringify({
      skills: Array.from({ length: 47 }, (_, i) => `s${i}`),
      places: FOUR_IDS.map((id, i) => ({ id, skill: `s${i}`, file: 'SKILL.md', heading: id })),
    }),
    [`${SOURCE}/s0/SKILL.md`]: '## ak-step\ntext\n',
  });
  assert.deepEqual(coverage({ root, skill: 's0' }).problems, []);
  assert.deepEqual(coverage({ root, skill: 's1', planned: true }).problems, ['not written: entry-one: s1/SKILL.md, heading "entry-one"', 'no skill: s1']);
  assert.deepEqual(coverage({ root, skill: 'nothing' }).problems, ['no such skill in the map: nothing']);
});

test('a heading with no text under it does not count as written', () => {
  const root = temp({
    'docs/spec/AK-CORE-CATALOG.md': FOUR,
    'tooling/skills/map.json': JSON.stringify({
      skills: Array.from({ length: 47 }, (_, i) => `s${i}`),
      places: FOUR_IDS.map((id) => ({ id, skill: 's0', file: 'SKILL.md', heading: id })),
    }),
    [`${SOURCE}/s0/SKILL.md`]: '## ak-step\n\n## entry-one\n### Detail\ntext\n## more-one\n### Empty\n\n## parallax-and-scroll-storytelling\n',
  });
  assert.deepEqual(coverage({ root, planned: true }).missing.map((m) => m.split(':')[0]), ['ak-step', 'parallax-and-scroll-storytelling', 'more-one']);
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
  assert.equal(report.expected, 249);
  assert.equal(report.placed, 249);
  assert.deepEqual(Object.fromEntries(Object.entries(report.counts).map(([k, c]) => [k, c.placed])), { entry: 201, addition: 7, forward: 5, workflow: 36 });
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
    'tooling/skills/map.json': JSON.stringify({ skills: Array.from({ length: 47 }, (_, i) => `s${i}`), places }),
    [`${SOURCE}/s0/SKILL.md`]: '## Step `ak-step`\ntext\n## entry-one-more\n```\n## more-one\n```\n## parallax-and-scroll-storytelling\ntext\n',
  });
  assert.deepEqual(coverage({ root, planned: true }).problems, []);
  const full = coverage({ root });
  assert.deepEqual(full.missing.map((m) => m.split(':')[0]), ['entry-one', 'more-one']);
  assert.equal(full.problems.filter((p) => p.startsWith('not written')).length, 2);
  assert.equal(full.problems.filter((p) => p.startsWith('no skill')).length, 46);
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
