// Runs the shared skill check on ak-slice. The skill speaks of a copied project, so each path of the application it
// names must exist in the skeleton or in the folder tree that the copy gets, and the commands and limits it promises
// must still be there. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-slice/check.mjs
import { existsSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const has = (path) => existsSync(new URL(path, repo));
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

/** Where a path of a copied project is kept here. */
const HOMES = ['tooling/copy/skeleton/', 'tooling/copy/tree/', 'tooling/copy/'];
const HERE = [
  'apps/README.md', 'apps/web', 'libs/domain/ping', 'apps/web/src/app/texts.ts', 'apps/web/src/app/api.ts', 'libs/ui', 'libs/ui-native',
  'scripts/app/page.test.mjs', 'scripts/app/flow-test.sh', 'libs/domain/ping/src/ping.flow.test.ts',
];
// Also: files of a copied project that this repository keeps elsewhere or that the person makes.
for (const path of [...HERE, 'docs/09-design/PAGE-MAP.md', 'docs/02-business/BRS.md', 'scripts/docs/new.mjs', 'design/approved/', 'assets/icons/sprite.svg', 'tooling/code-rules/check.mjs']) MAY_BE_MISSING.add(path);
MAY_BE_MISSING.add('platforms/expo/').add('http://127.0.0.1:47810').add('apps/admin'); // apps/admin comes when it is needed

const problems = (skill) => {
  const found = [];
  for (const path of HERE) if (!HOMES.some((home) => has(`${home}${path}`))) found.push(`not in the skeleton or the tree: ${path}`);
  const compose = read('tooling/copy/skeleton/infra/docker/compose.local.yml');
  if (!compose.includes('47810')) found.push('the port of the page is no longer 47810');
  if (!/^ {2}tools:/m.test(compose)) found.push('the skeleton has no tools service');
  if (!has('tooling/copy/code-rules/check.mjs') || !has('tooling/copy/scripts/docs/new.mjs')) found.push('a script of the copy is gone');
  const steps = /## Steps and time\n([\s\S]*?)\n## /.exec(skill)?.[1] ?? '';
  const rows = steps.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Step'));
  if (/--app web\b/.test(skill)) found.push('the page record is fixed to the web application');
  if (rows.length < 4) found.push('the table of steps and time is missing');
  for (const row of rows) if (!/\| (not measured yet|\d+[^|]*measured[^|]*) \|$/.test(row)) found.push(`a time without a measurement: ${row}`);
  // The last six keep a page that only the owner asked for away from a backend, on every run, and its commands usable.
  for (const word of ['mock.ts', 'platforms/angular', 'component scripts', 'Then stop', 'The backend waits for the requirement', 'a row is not a requirement', 'only with an approved requirement', 'never an invented ID', 'leave `--req` out', 'Chosen: <']) if (!skill.includes(word)) found.push(`the skill no longer says: ${word}`);
  // The order of the project decides when a page may stand on mock data.
  for (const word of ['is in the `AGENTS.md` of the project', 'Where it says data and backend first', "needs the owner's recorded exception", 'pages approved on mock data first', 'waits until the database design is approved']) if (!skill.includes(word)) found.push(`the skill no longer says: ${word}`);
  // A slice runs its related tests; the whole suite belongs to the pull request.
  const test = /## 5\. The happy path test\n[\s\S]*?```bash\n([\s\S]*?)```/.exec(skill)?.[1] ?? '';
  if (/--build tools *$/m.test(test)) found.push('every slice runs the full suite');
  if (!test.includes('vitest run <name>') || !test.includes('flow-test.sh')) found.push('the slice no longer runs its related tests');
  if (!skill.includes('runs once for each pull request, not for each slice')) found.push('the full suite has no place');
  return found;
};

run('ak-slice');
const skill = read('.claude/skills/ak-slice/SKILL.md');
const found = problems(skill);
const broken = {
  'an invented time': skill.replace('| Scope and contract | 2 min, measured once |', '| Scope and contract | 10 minutes |'),
  'no table of steps': skill.replace('## Steps and time', '## Steps'),
  'no mock place': skill.replaceAll('mock.ts', 'data.ts'),
  'scripts not kept': skill.replaceAll('component scripts', 'scripts'),
  'no stop': skill.replace('Then stop', 'Then go on'),
  'a backend without a requirement': skill.replace('**The backend waits for the requirement.**', ''),
  'a row of the map counts as a requirement': skill.replace(': a row is not a requirement', ''),
  'a backend step without its condition': skill.replace('only with an approved requirement, ', ''),
  'an invented requirement ID': skill.replace(', never an invented ID', ''),
  'a requirement ID that is always asked for': skill.replace('leave `--req` out', 'use `--req`'),
  'a staff page recorded under web': skill.replace('--app <web, admin or mobile, as chosen above>', '--app web'),
  'open choices not reported': skill.replace('Chosen: <', 'Notes: <'),
  'the order of the project is not read': skill.replace('is in the `AGENTS.md` of the project', 'is open'),
  'no data before the page': skill.replace('Where it says data and backend first', 'Always'),
  'a mock page without the exception': skill.replace("needs the owner's recorded exception", 'is fine'),
  'no order for mock pages first': skill.replace('pages approved on mock data first', 'pages'),
  'a backend before the database design': skill.replace('waits until the database design is approved', 'starts at once'),
  'the full suite in every slice': skill.replace('bash scripts/app/flow-test.sh\n', 'bash scripts/app/flow-test.sh\ndocker compose run --rm --build tools\n'),
  'no related test': skill.replace('docker compose run --rm --build tools pnpm exec vitest run <name>\n', ''),
  'the full suite has no time': skill.replace('runs once for each pull request, not for each slice', 'runs'),
};
for (const [label, text] of Object.entries(broken)) if (problems(text).length <= found.length) found.push(`a broken skill passed (${label})`);
for (const p of found) console.log(`FAILED ak-slice: ${p}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-slice: the paths are in the skeleton, ${Object.keys(broken).length} broken skills are refused`);
