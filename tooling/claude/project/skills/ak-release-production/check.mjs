// Checks ak-release-production: only the owner starts it (both agents), the agent changes nothing on production,
// the yes names version and target, and what the skill calls unfinished in the starting application is still there.
// Shared parts: ../ak-release/check.mjs.
// Usage: node tooling/skills/check-all.mjs ak-release-production
import { declare, facts, inCopy, missingSentences, ownerBroken, ownerProblems, verdict, without } from '../ak-release/check.mjs';

const NAMED = ['apps/api/src/migrate.ts', 'libs/domain/ping/src/stock/stock.module.ts', 'scripts/app/flow-test.sh'];
const SENTENCES = [
  '**You change nothing on production**', 'the owner runs it, you check what came back', 'A new copy has **none**', 'the template was never tried on a hosted database',
  'Nothing was released: this project has no production setup yet', 'Write no server, script or command in its place',
  "The owner's answer must name **the version and the target**", 'a yes for staging, for an earlier commit, or from before something changed is not it: ask again',
  'The version is a tag that the owner made (you make none)', 'git rev-parse "refs/tags/<tag>^{commit}"', 'did not run on staging', '**on this commit**',
  'restored once', '## 2. Check before you ask', 'wait for a yes', 'The yes of part 3 covers no step, and one yes covers one step',
  'Failed, unclear or not run: no next step', '**Started a second time:** read again, ask again', 'proves nothing here', '`NOT RUN` and why',
];
const FACTS = [
  ['tooling/copy/edition/files/AGENTS.md.tpl', 'no agent changes production', 'the project forbids an agent to change production'],
  ['tooling/copy/skeleton/apps/README.md', 'every request is served', 'the starting application has no sign-in'],
  ['tooling/copy/skeleton/libs/domain/ping/src/stock/stock.module.ts', 'useClass: FakePaymentProvider', 'the fake payment provider is wired in'],
  ['tooling/copy/skeleton/apps/api/src/migrate.ts', 'await seedPings(dataSource)', 'migrate adds sample rows'],
  ['tooling/copy/skeleton/infra/docker/compose.local.yml', ':-local-only}', 'the database has a default password'],
  ['tooling/copy/skeleton/infra/docker/compose.local.yml', ':-local-app-only}', 'the application user has a default password'],
  ['tooling/copy/skeleton/infra/docker/Dockerfile', 'They are for development', 'the images are for development'],
  ['tooling/claude/project/skills/ak-recovery/SKILL.md', 'They speak to the `postgres` service of the local stack only', 'the backup scripts reach the local stack only'],
];

const problems = (files) => [
  ...ownerProblems('ak-release-production', files),
  ...NAMED.filter((p) => !inCopy(p)).map((p) => `not in the skeleton: ${p}`),
  ...facts(FACTS),
  ...missingSentences(files.skill, SENTENCES),
];

declare([...NAMED, 'docs/13-operations/', 'docs/14-releases/', 'docs/15-plan/DECISIONS.md']);
verdict('ak-release-production', problems, { ...ownerBroken, ...Object.fromEntries(SENTENCES.map((s) => [`without "${s}"`, without(s)])) });
