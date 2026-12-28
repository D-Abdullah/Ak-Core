// check-all runs the own check of a skill on the sources. Imported by skills.test.mjs.
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkAll } from './check-all.mjs';

const SOURCE = 'tooling/claude/project/skills';
const root = mkdtempSync(join(tmpdir(), 'skills-own-'));
after(() => rmSync(root, { recursive: true, force: true }));

test('check-all runs the own check of a skill on the sources', () => {
  const put = (path, text) => {
    mkdirSync(dirname(join(root, SOURCE, path)), { recursive: true });
    writeFileSync(join(root, SOURCE, path), text);
  };
  const skill = (name) => `---\nname: ${name}\ndescription: Use for x. Not for y. Arabic requests count.\n---\n`;
  for (const name of ['own', 'silent', 'broken']) put(`${name}/SKILL.md`, skill(name));
  put('own/check.mjs', "import { readFileSync } from 'node:fs';\nconst live = readFileSync(new URL('../../../../../.claude/skills/own/SKILL.md', import.meta.url), 'utf8');\nconsole.log(live.includes('name: own') ? 'OK own: 0 problem(s)' : 'FAILED own: bad copy');\n");
  put('silent/check.mjs', "console.log('nothing');\n");
  put('broken/check.mjs', "console.log('FAIL broken: a fault');\nprocess.exitCode = 1;\n");

  const results = Object.fromEntries(checkAll({ root }).map((r) => [r.name, r.problems]));
  assert.deepEqual(results, { broken: ['a fault'], own: [], silent: ['check.mjs does not run the shared rules'] });
});
