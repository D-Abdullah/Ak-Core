// Checks ak-release-production: the settings that leave the start to the owner (both agents), the sentences and their
// order in the text (the owner runs each command, checks passed, one candidate, the question and the yes before the
// steps, outcomes), and the facts of a copied project that they stand on. It releases nothing and reaches no server.
// Shared parts: ../ak-release/check.mjs.
// Usage: node tooling/skills/check-all.mjs ak-release-production
import { behind, declare, facts, inCopy, inOrder, missingSentences, ownerBroken, ownerProblems, swap, verdict, without } from '../ak-release/check.mjs';

const NAMED = ['apps/api/src/migrate.ts', 'libs/domain/ping/src/stock/stock.module.ts', 'scripts/app/flow-test.sh'];
const ASK = 'Ask: "Release <version> (commit <hash>) to <target>?"';
const STEP = 'wait for a yes; show the command with the target in it; the owner runs it; check the result';
const SENTENCES = [
  '**You change nothing on production**', 'the owner runs it, you check what came back', 'A new copy has **none**', 'the template was never tried on a hosted database',
  'the target (project, name, address, a read-only command that shows project, environment and version)',
  'Nothing was released: this project has no production setup yet', 'Write no server, script or command in its place',
  'every check in it **passed on `<commit>`**, with its number of tests. One that failed, is missing, was skipped or ran no test: stop.',
  'git diff --no-renames --name-only <commit> HEAD', 'shows only `docs/14-releases/` and `docs/15-plan/`, and `git status --porcelain` is empty',
  'The steps build from `<commit>`, not from HEAD', 'The version is a tag that the owner made (you make none)', 'git rev-parse "refs/tags/<tag>^{commit}"',
  'the newest record `released` to production', 'Any difference: stop.', 'A backup of production made for this release and restored once',
  ASK, 'did not run on staging', "The owner's answer must name **the version and the target**",
  'a yes for staging, for an earlier commit, or from before something changed is not it: ask again',
  'Only from that answer write `- release approved: <version> commit <hash> to <target> · by: owner · date: YYYY-MM-DD`', 'A new candidate voids it',
  'and commit it: uncommitted, a second start takes it for a new candidate',
  'Nothing runs there and no record is `released`: a first release, say so in the question, and ask the owner whether really nothing runs there; "cannot be seen" is not "nothing runs". After a `stopped` record, the reading of part 5 replaces this comparison.',
  STEP, 'The yes of part 3 covers no step, and one yes covers one step', 'Failed, unclear or not run: no next step',
  'write what runs now, which migrations are in, which step failed and what was not tried', '**Started a second time:** read again, ask again',
  'proves nothing here', '**done and checked, `FAILED`, `PARTIAL`, `UNKNOWN` or `NOT RUN`**', 'only when every step is done and checked',
];
const ORDER = [
  '## 2. Check before you ask', 'passed on `<commit>`', 'The read-only command', '## 3. The yes that names version and target', ASK,
  "The owner's answer must name", 'Only from that answer write', '## 4. Each step', STEP,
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
  ...inOrder(files.skill, ORDER),
  ...behind(files.skill, 'Only from that answer write', ['## 4. Each step', STEP]),
];

declare([...NAMED, 'docs/13-operations/', 'docs/14-releases/', 'docs/15-plan/', 'docs/15-plan/DECISIONS.md']);
verdict('ak-release-production', problems, {
  ...ownerBroken,
  ...Object.fromEntries(SENTENCES.map((s) => [`without "${s}"`, without(s)])),
  'a difference goes on': without('Any difference: stop.'),
  'the agent runs the step': swap('the owner runs it; check the result', 'run it; check the result'),
  'the agent runs production': swap('the owner runs it, you check what came back', 'you run it and check what came back'),
  'no question': without(ASK),
  'no wait for the yes': without('wait for a yes; '),
  'the agent writes the yes': swap('Only from that answer write', 'Write it yourself, or ask; then write'),
  'a running version that is not seen': swap('"cannot be seen" is not "nothing runs"', 'cannot be seen: take the newest record'),
  'the steps before the yes': swap('## 2. Check before you ask', `## 4. Each step\n\n${STEP}.\n\n## 2. Check before you ask`),
  'the question behind the steps': (f) => ({ ...f, skill: `${f.skill.replace(ASK, 'Go on')}\n${ASK}\n` }),
});
