// Tests of routing.mjs, and the table that a copied project gets against what a copy holds. Imported by skills.test.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIMITS, heldBy, routingFaults } from './routing.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (path) => readFileSync(join(REPO, path), 'utf8');
const TEMPLATE = 'tooling/copy/edition/files/CLAUDE.md.tpl';
const SKILLS = 'tooling/claude/project/skills';

/** What a copy holds, read from the sources, so that a new skill counts before its copies are made. check-copy.mjs asks the same of a real copy. */
function copied() {
  const edition = JSON.parse(read('tooling/copy/edition/map.json')).files;
  const agents = new Set([...readdirSync(join(REPO, '.claude/agents')).map((f) => `.claude/agents/${f}`),
    ...edition.map((e) => e.target).filter((t) => t.startsWith('.claude/agents/'))]);
  const skills = readdirSync(join(REPO, SKILLS)).filter((n) => existsSync(join(REPO, SKILLS, n, 'SKILL.md')));
  return heldBy([...agents, '.mcp.json', ...skills.map((n) => `.claude/skills/${n}/SKILL.md`)],
    (path) => read(path.replace(/^\.claude\/skills\//, `${SKILLS}/`)));
}
const held = copied();
const table = read(TEMPLATE);

test('the table of a copied project has one row for everything that a copy holds', () => {
  assert.equal(held.skills.length, 47);
  assert.equal(held.skills.filter((s) => s.ownerOnly).length, 3);
  assert.deepEqual(routingFaults(table, held), []);
});

test('AGENTS.md of a copied project leads every agent to the table', () => {
  assert.match(read('tooling/copy/edition/files/AGENTS.md.tpl'), /"Tool routing" in \[CLAUDE\.md\]\(CLAUDE\.md#tool-routing\)/);
});

const row = (name) => table.split('\n').find((l) => l.endsWith(`| \`${name}\` |`));
// Words of the need that only this skill serves: two rows that changed their skills would lead every request astray.
const NEEDS = {
  'ak': 'Where things stand',
  'ak-plan': 'A plan before',
  'ak-run-waves': 'several tasks',
  'ak-context': 'conversation is full',
  'ak-product': 'first talk with a client',
  'ak-requirements': 'What the product must do',
  'ak-research': 'competitor',
  'change-request': 'already approved',
  'ak-default-documents': 'specification or other project document',
  'ak-docs': 'out of date',
  'ak-page-map': 'Which pages',
  'ak-art-direction': 'should look before',
  'ak-prototype': 'click through',
  'ak-default-design-system': 'Colours',
  'ak-slice': 'one real page',
  'ak-angular': 'Code of the web pages',
  'ak-copy-ar-en': 'words on a page',
  'ak-luxury-finish': 'more expensive',
  'ak-scroll-world': 'a film',
  'ak-motion-3d': '3D',
  'ak-seo': 'Google',
  'ak-web-performance': 'slow to load',
  'ak-accessibility': 'screen reader',
  'ak-apps': 'phone or the desktop',
  'ak-architecture': 'technical choice',
  'ak-api': 'webhooks',
  'ak-backend': 'part of the server',
  'ak-database': 'stored',
  'ak-access-tenancy': 'Signing in',
  'ak-product-modules': 'Admin pages',
  'ak-ai-engineering': 'prompt',
  'ak-devops': 'local setup',
  'ak-debug': 'nobody knows why',
  'ak-tests': 'Which tests',
  'ak-security': 'attacks',
  'ak-agent-safety': 'an agent do this alone',
  'evidence-capture': 'Proof before',
  'ak-review': 'second look at finished work',
  'codex-review': 'names Codex for the second look',
  'codex-task': 'names Codex to write',
  'independent-ds-qa': 'full check of the design system',
  'ak-operations': 'running site is down',
  'ak-recovery': 'Backups',
  'ak-release': 'release ready',
};
test('each row leads to the skill of its need', () => {
  assert.deepEqual(Object.keys(NEEDS).sort(), held.skills.filter((s) => !s.ownerOnly).map((s) => s.name).sort());
  for (const [name, words] of Object.entries(NEEDS)) assert.ok(row(name)?.includes(words), `the row of ${name} does not say: ${words}`);
});

test('the limits under the table do not say more or less than AGENTS.md of a copied project', () => {
  assert.match(read('tooling/copy/edition/files/AGENTS.md.tpl'), /no merge, tag or release by an agent/);
  assert.match(LIMITS, /What agents never do \(merge, tag, release, publish\) stays so, also after a yes\.$/);
});

const cases = {
  'a new skill without a row': [table, { ...held, skills: [...held.skills, { name: 'ak-new' }] }, /has no row: ak-new/],
  'a new subagent without a row': [table, { ...held, agents: [...held.agents, 'new-agent'] }, /has no row: new-agent/],
  'a new connected tool without a row': [table, { ...held, servers: [...held.servers, 'mail'] }, /has no row: mail/],
  'a row that is taken out': [table.replace(`${row('ak-seo')}\n`, ''), held, /has no row: ak-seo/],
  'two rows for one skill': [table.replace(row('ak-seo'), `${row('ak-seo')}\n| Search | \`ak-seo\` |`), held, /has 2 rows: ak-seo/],
  'a skill that is gone': [table, { ...held, skills: held.skills.filter((s) => s.name !== 'ak-seo') }, /not here: ak-seo/],
  'a subagent that a copy does not get': [table, { ...held, agents: held.agents.filter((a) => a !== 'independent-reviewer') }, /not here: independent-reviewer/],
  'a name with a mistake': [table.replace('| `ak-seo` |', '| `ak-soe` |'), held, /not here: ak-soe/],
  'an owner skill as an open one': [table.replace('`/ak-sync`', '`ak-sync`'), held, /not here: ak-sync/],
  'an owner row that does not say so': [table.replace('Only the owner starts these', 'Start these'), held, /only the owner starts it: \/ak-sync/],
  'a skill by path without its hint': [table.replaceAll('Read a file of that kind first', 'Go on'), held, /after a file of its kind was read.*ak-angular/],
  'two skills in one row': [table.replace('| `ak-seo` |', '| `ak-seo`, `ak-tests` |'), held, /shares its row: ak-seo/],
  'a subagent called a skill': [table.replace('`independent-reviewer` (subagent)', '`independent-reviewer`'), held, /is not written as `independent-reviewer` \(subagent\)/],
  'a need that is too long': [table.replace('Being found by Google', 'Being found by Google '.repeat(12)), held, /letters, at most/],
  'no rule above the table': [table.replace('Never ask the owner which skill or tool to use. ', ''), held, /no longer says: Never ask the owner/],
  'no word to open before searching': [table.replace('Open them before you search or ask', 'Open them'), held, /no longer says: Open them before you search or ask/],
  'no limits': [table.replace('The limits stay', 'No limits'), held, /text under the table is not exactly/],
  'limits that lose one': [table.replace('sending messages to people, ', ''), held, /text under the table is not exactly/],
  'limits with an exception in them': [table.replace('need a yes of the owner. What', 'need a yes of the owner, but not when a row fits. What'), held, /text under the table is not exactly/],
  'limits with an exception behind them': [table.replace('also after a yes.', 'also after a yes. In a hurry they do not count.'), held, /text under the table is not exactly/],
  'an empty file': ['', held, /no section "Tool routing"/],
  'a connected tool with the name of a command': [table, { ...held, servers: [...held.servers, 'gh'] }, /two different things have this name.*gh/],
  'a subagent with the name of a skill': [table, { ...held, agents: [...held.agents, 'ak-seo'] }, /two different things have this name.*ak-seo/],
  'no table': [table.replace('## Tool routing', '## Tools'), held, /no section "Tool routing"/],
};
for (const [label, [text, holds, fault]] of Object.entries(cases)) {
  test(`the check refuses ${label}`, () => {
    assert.ok(text !== table || holds !== held, 'the fault was not put in');
    assert.match(routingFaults(text, holds).join('\n'), fault);
  });
}

// This repository has the same table, and one subagent more that its setup installs on the computer.
const own = read('CLAUDE.md');
const rowsOf = (text) => text.slice(text.indexOf('## Tool routing')).split('\n').filter((l) => l.startsWith('| '));

test('CLAUDE.md of this repository has one row for everything, with the words that a copy gets', () => {
  assert.deepEqual(routingFaults(own, { ...held, agents: [...held.agents, 'spec-reader'] }), []);
  assert.deepEqual(rowsOf(own).filter((l) => !l.includes('`spec-reader`')), rowsOf(table));
  assert.match(read('AGENTS.md'), /does not load `CLAUDE\.md` by itself: read the table "Tool routing" in \[CLAUDE\.md\]\(CLAUDE\.md#tool-routing\)/);
});

test('the limits under the table and AGENTS.md of this repository say the same', () => {
  assert.ok(own.trimEnd().includes(LIMITS));
  assert.match(read('AGENTS.md'), /agents do not merge, push to `main`, force-push, tag, release, publish, delete data or approve a gate/);
});

test('the settings allow without a question only what they allowed when this was reviewed', () => {
  assert.deepEqual(JSON.parse(read('.claude/settings.json')).permissions.allow, ['Bash(.claude/hooks/tests/test-hooks.sh)', 'Bash(node tooling/validators/*)']);
});

test('the settings list by name only the skills that the standard names, and each of them is there', () => {
  const settings = JSON.parse(read('.claude/settings.json')).skillOverrides;
  const standard = JSON.parse(/## 7\. The settings text[\s\S]*?```json\n([\s\S]*?)```/.exec(read('docs/standards/skills-loading.md'))[1]).skillOverrides;
  assert.deepEqual(settings, standard);
  assert.ok(Object.values(settings).every((v) => v === 'name-only'));
  const open = held.skills.filter((s) => !s.ownerOnly && !s.byPath).map((s) => s.name);
  assert.deepEqual(Object.keys(settings).filter((n) => !open.includes(n)), []);
});
