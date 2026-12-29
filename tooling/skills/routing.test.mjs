// Tests of routing.mjs, and the table that a copied project gets against what a copy holds. Imported by skills.test.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { heldBy, routingFaults } from './routing.mjs';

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
  'no limits': [table.replace('The limits stay', 'No limits'), held, /limits under the table are gone/],
  'no table': [table.replace('## Tool routing', '## Tools'), held, /no section "Tool routing"/],
};
for (const [label, [text, holds, fault]] of Object.entries(cases)) {
  test(`the check refuses ${label}`, () => {
    assert.ok(text !== table || holds !== held, 'the fault was not put in');
    assert.match(routingFaults(text, holds).join('\n'), fault);
  });
}
