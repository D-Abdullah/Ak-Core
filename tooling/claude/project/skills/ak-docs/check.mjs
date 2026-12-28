// Runs the shared skill check on ak-docs. The skill speaks of a copied project, so a path it names either is in such a
// copy, kept here under another name, or is a file that the project makes later.
// Usage: node tooling/claude/project/skills/ak-docs/check.mjs
import { existsSync } from 'node:fs';
import { MAY_BE_MISSING, run } from '../ak/check.mjs';

const repo = new URL('../../../../../', import.meta.url);

/** A path of a copied project, and where it is kept here. */
const HERE = {
  'scripts/docs/check.mjs': 'tooling/copy/scripts/docs/check.mjs',
  'scripts/docs/new.mjs': 'tooling/copy/scripts/docs/new.mjs',
  'scripts/docs/kinds.json': 'tooling/copy/scripts/docs/kinds.json',
  'scripts/': 'tooling/copy/scripts',
  'libs/contracts/': 'tooling/copy/skeleton/libs/contracts',
  'libs/domain/README.md': 'tooling/copy/tree/libs/domain/README.md',
  'apps/README.md': 'tooling/copy/skeleton/apps/README.md',
  'infra/docker/compose.local.yml': 'tooling/copy/skeleton/infra/docker/compose.local.yml',
  'infra/docker/Dockerfile': 'tooling/copy/skeleton/infra/docker/Dockerfile',
  'docs/standards/templates/': 'tooling/copy/tree/docs/standards/templates',
  'docs/00-ak-core/': 'tooling/copy/tree/docs/00-ak-core',
  'docs/06-architecture/adr/': 'tooling/copy/tree/docs/06-architecture/adr',
  'docs/15-plan/DECISIONS.md': 'tooling/copy/tree/docs/15-plan/DECISIONS.md',
  'docs/README.md': 'tooling/copy/tree/docs/README.md',
};
// Also: files that the copy tool, the project or a build makes.
for (const path of [
  ...Object.keys(HERE), 'docs/01-client/received/', 'docs/13-operations/LESSONS.md', 'docs/08-api/API.md',
  'docs/07-data/DATA-MODEL.md', 'docs/02-business/', 'docs/04-requirements/', 'docs/05-technical/',
  'docs/06-architecture/', 'docs/13-operations/', 'ai/CHANGES-FROM-AK-CORE.md', 'docs/00-ak-core/LICENSE-AK-Core.txt',
  'docs/13-operations/problems/', 'apps/web/dist/staging/', 'apps/web/dist/web/browser',
]) MAY_BE_MISSING.add(path);

run('ak-docs');

const found = Object.values(HERE).filter((path) => !existsSync(new URL(path, repo)));
for (const path of found) console.log(`FAILED ak-docs: gone: ${path}`);
if (found.length) process.exitCode = 1;
