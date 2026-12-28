// Runs the shared skill check on ak-architecture. The skill speaks of a copied project, so each path of the project
// that SKILL.md or a reference names must exist in what the copy gets, and the facts it states about borders, jobs and
// the module script must still hold. The shared rules are in ../ak/check.mjs.
// Usage: node tooling/claude/project/skills/ak-architecture/check.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);
const has = (path) => existsSync(new URL(path, repo));
const read = (path) => readFileSync(new URL(path, repo), 'utf8');

const SKELETON = 'tooling/copy/skeleton';
const TREE = 'tooling/copy/tree';
const from = (root, paths) => paths.map((path) => [path, `${root}/${path}`]);

/** A path of a copied project, and where this repository keeps it. */
const HERE = Object.fromEntries([
  ...from(SKELETON, [
    'eslint.config.mjs', 'compose.yaml', 'pnpm-workspace.yaml', 'tsconfig.json', 'libs/domain/ping',
    'libs/domain/ping/src/stock/payment-provider.ts', 'libs/contracts/ping', 'libs/contracts/ping/src/index.ts',
    'libs/kernel/backend/platform', 'libs/kernel/backend/platform/src/index.ts', 'apps/api', 'apps/worker',
    'apps/worker/src/main.ts', 'scripts/app/border-test.mjs', 'tooling/eslint/module-borders.mjs',
    'tooling/eslint/providers.mjs', 'libs/domain/', 'apps/api/src', 'apps/worker/src', 'libs/kernel', 'libs/contracts',
  ]),
  ...from(TREE, [
    'libs/domain', 'libs/ui', 'libs/api-client', 'libs/ui-native', 'libs/', 'docs/04-requirements/',
    'docs/06-architecture/adr/README.md',
  ]),
  ...from('.', [
    'docs/standards/05-trd.md', 'docs/standards/06-adr.md', 'docs/standards/07-system-design.md',
    'docs/standards/08-architecture.md', 'docs/standards/12-system-patterns.md',
  ]),
  ['docs/standards/templates/adr.md', `${TREE}/docs/standards/templates/adr.md`],
  ['scripts/docs/new.mjs', 'tooling/copy/scripts/docs/new.mjs'],
  ['scripts/docs/check.mjs', 'tooling/copy/scripts/docs/check.mjs'],
]);
/** Documents that a project writes itself; the module script and its layer folders; names that are not paths. */
const LATER = ['docs/02-business/BRS.md', 'docs/05-technical/TRD.md', 'docs/06-architecture/ARCHITECTURE.md'];
const NOT_PATHS = [
  '@app/ping', '@app/notes', '@app/contracts-notes', '/nrwl/nx', 'adapters/', 'src/', 'src/index.ts', 'domain/',
  'application/', 'infrastructure/', 'interface/', 'tests/', 'libs/contracts/notes/package.json',
];
for (const path of [...Object.keys(HERE), ...LATER, ...NOT_PATHS]) MAY_BE_MISSING.add(path);

run('ak-architecture');

const skill = 'tooling/claude/project/skills/ak-architecture';
const found = Object.values(HERE).filter((home) => !has(home)).map((home) => `not in what a copy gets: ${home}`);
const references = readdirSync(new URL(`${skill}/references/`, repo)).map((name) => `${skill}/references/${name}`);
for (const file of references) {
  for (const [, code] of read(file).matchAll(/`([^`\n]+)`/g)) {
    for (const word of code.split(/\s+/)) {
      if (word.includes('/') && !/[<>*"'(]/.test(word) && !word.startsWith('/') && !MAY_BE_MISSING.has(word)) {
        found.push(`${file} names a path that no copy has: ${word}`);
      }
    }
  }
}
const kinds = JSON.parse(read('tooling/copy/scripts/docs/kinds.json')).kinds;
for (const [kind, path] of [['trd', LATER[1]], ['architecture', LATER[2]]]) {
  if (kinds[kind]?.path !== path) found.push(`new.mjs no longer writes ${kind} to ${path}`);
}
if (!kinds.module.extra.some((extra) => extra.path.includes('/tests/'))) {
  found.push('the module script no longer writes tests/: the warning in modular-monolith-design is out of date');
}
const FACTS = [
  [`${SKELETON}/eslint.config.mjs`, "{ sourceTag: 'type:domain', onlyDependOnLibsWithTags: ['type:domain',"],
  [`${SKELETON}/eslint.config.mjs`, '// By where the code runs:'],
  [`${SKELETON}/eslint.config.mjs`, 'noInlineConfig: true'],
  [`${SKELETON}/pnpm-workspace.yaml`, '  - apps/*\n  - libs/contracts/*\n  - libs/domain/*\n  - libs/kernel/backend/*\n'],
  [`${SKELETON}/libs/kernel/backend/platform/src/jobs.ts`, 'Two handlers for'],
  [`${SKELETON}/scripts/app/border-test.mjs`, 'const planted = ['],
  [`${SKELETON}/libs/contracts/ping/package.json`, '"zod": "4.6.7"'],
];
for (const [file, text] of FACTS) if (!read(file).includes(text)) found.push(`${file} no longer holds: ${text.trim()}`);

for (const problem of found) console.log(`FAILED ak-architecture: ${problem}`);
if (found.length) process.exitCode = 1;
else console.log(`OK ak-architecture: ${Object.keys(HERE).length} paths are in what a copy gets`);
