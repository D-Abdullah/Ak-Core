// Tests of the report commands on an invented project in a temporary folder. The scripts run from this folder
// with --root, and the review packs are built by the real review tool, so they stay in step with its format.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COPY = path.resolve(HERE, '../..');
const REVIEW = path.resolve(COPY, '../review/review.mjs');
const made = [];
after(() => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });

const temp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'report-test-')); made.push(d); return d; };
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (root, rel, text) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), text); };
const edit = (root, rel, from, to) => { const t = read(root, rel); assert.ok(t.includes(from), `${rel} lacks ${from}`); write(root, rel, t.replace(from, () => to)); };
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
const node = (root, script, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: root, env, encoding: 'utf8' });
const run = (root, script, ...args) => node(root, path.join(HERE, script), ...args, '--root', root);
const ok = (root, script, ...args) => { const r = run(root, script, ...args); assert.equal(r.status, 0, `${script} ${args.join(' ')}: ${r.stderr}${r.stdout}`); return r.stdout; };
const no = (root, why, script, ...args) => { const r = run(root, script, ...args); assert.equal(r.status, 1, `${script} ${args.join(' ')} gave ${r.status}: ${r.stderr}${r.stdout}`); assert.match(r.stderr + r.stdout, why); return r.stderr + r.stdout; };
const git = (root, ...args) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: root, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
const commit = (root, message) => { git(root, 'add', '-A'); git(root, 'commit', '-q', '--allow-empty', '-m', message); return git(root, 'rev-parse', 'HEAD'); };

/** A hash of every file, so that "nothing was written" can be shown. */
function hashes(root) {
  const walk = (rel) => fs.readdirSync(path.join(root, rel), { withFileTypes: true }).filter((e) => e.name !== '.git').flatMap((e) => (e.isDirectory()
    ? walk(`${rel}${e.name}/`) : [`${rel}${e.name} ${createHash('sha256').update(fs.readFileSync(path.join(root, rel, e.name))).digest('hex')}`]));
  return walk('').sort();
}
const unchanged = (root, work) => { const before = hashes(root); const out = work(); assert.deepEqual(hashes(root), before); return out; };

const F1 = 'docs/15-plan/features/F001-reserve-a-tool';
const F2 = 'docs/15-plan/features/F002-get-a-reminder';
const TASKS = ['R1-first-release/P01-shelf/T001-store-reservations.md', 'R1-first-release/P01-shelf/T002-reservation-api.md', 'R1-first-release/P01-shelf/T003-shelf-page.md', 'R2-second-release/P02-reminders/T004-send-reminders.md'].map((t) => `docs/15-plan/${t}`);
const CLIENT = `
## For the client

link: https://test.example.org/shelf
picture: shelf.png

### ar
name: حجز أداة
sentence: يمكن للعضو الآن حجز أداة من الرف.
need: أرسلوا لنا قائمة الأدوات.
1. افتح صفحة الرف.
2. اضغط على "احجز".

### en
name: Reserve a tool
sentence: A member can now reserve a tool from the shelf.
need: Send us the list of tools.
1. Open the shelf page.
2. Press "Reserve".
`;
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

let base;
/** A planned, approved and built project with Git; no task is done. */
function project({ client = true } = {}) {
  if (!base) {
    base = temp();
    const placed = node(base, path.join(COPY, 'scripts/docs/place-tree.mjs'), '--from', path.join(COPY, 'tree'), '--root', base);
    assert.equal(placed.status, 0, placed.stderr);
    for (const dir of ['docs', 'plan']) fs.cpSync(path.join(COPY, 'scripts', dir), path.join(base, 'scripts', dir), { recursive: true, filter: (f) => !f.endsWith('.test.mjs') });
    const draft = read(COPY, 'plan/samples/two-rounds.md').replace('libs/data/reservations.sql', 'libs/data/reservations.ts');
    write(base, '.scratch/draft.md', draft);
    write(base, '.gitignore', '.scratch/\n');
    const sum = createHash('sha256').update(draft).digest('hex').slice(0, 12);
    edit(base, 'docs/15-plan/DECISIONS.md', '## Approvals\n', `## Approvals\n\n- approved: draft draft ${sum} · by: owner · date: 2027-02-10\n`);
    for (const script of [['scripts/plan/from-draft.mjs', '.scratch/draft.md'], ['scripts/plan/build.mjs']]) {
      const r = node(base, ...script);
      assert.equal(r.status, 0, r.stderr + r.stdout);
    }
    edit(base, 'docs/15-plan/MASTER-PLAN.md', 'roles:', 'languages: ar, en\nroles:');
    fs.appendFileSync(path.join(base, `${F1}/README.md`), CLIENT);
    fs.writeFileSync(path.join(base, `${F1}/shelf.png`), PNG);
    git(base, 'init', '-q');
    commit(base, 'docs: plan');
  }
  const root = temp();
  fs.cpSync(base, root, { recursive: true });
  if (!client) { edit(root, 'docs/15-plan/MASTER-PLAN.md', 'languages: ar, en\n', 'client: none\n'); commit(root, 'docs: no client'); }
  return root;
}

/** The code of the first feature is written, its tasks are done and all of it is committed. */
function built(options) {
  const root = project(options);
  const start = git(root, 'rev-parse', 'HEAD');
  for (const file of ['libs/data/reservations.ts', 'apps/api/reserve.ts', 'apps/web/shelf.ts']) write(root, file, `export const done = '${file}';\n`);
  for (const task of TASKS.slice(0, 3)) { edit(root, task, '- status: planned', '- status: done'); edit(root, task, '## Result', '## Result\n\nBuilt and checked.'); }
  commit(root, 'feat: reserve a tool');
  return { root, start };
}

/** A review of everything since `start`, built by the real review tool; `result` is what the reviewer says. */
function review(root, start, { result = 'pass', severity } = {}) {
  const sections = ['Request', 'Done when', 'Applies', 'How to run', 'Test users and sample data', 'Known gaps'].map((s) => `## ${s}\nnone for this invented test`);
  write(root, '.scratch/request.md', `${sections.join('\n\n')}\n\n## Pictures\nnot needed: an invented test\n`);
  const dir = temp();
  for (const args of [['check', '--name', 'ok', '--', process.execPath, '-e', '0'], ['pack', '--base', start, '--request', '.scratch/request.md', '--out', dir]]) {
    const r = node(root, REVIEW, ...args);
    assert.equal(r.status, 0, r.stderr + r.stdout);
  }
  const info = JSON.parse(read(dir, 'pack.json'));
  const findings = severity ? [{ id: 'F1', severity, file: null, line: null, title: 'A fault', case: 'It fails', evidence: 'Seen', recommendation: 'Fix it', testToProve: null, confidence: 'confirmed' }] : [];
  return (info.lane === 'high' ? ['A', 'B'] : ['one']).map((who) => {
    write(dir, `${who}.json`, JSON.stringify({ pack: info.id, head: info.head, reviewer: who, result, summary: 'Read.', findings,
      coverage: Array.from({ length: 10 }, (_, i) => ({ standard: i + 1, state: 'checked', note: 'read the code' })), seeIt: ['Open the page'], ownerDecisions: [] }));
    return path.join(dir, `${who}.json`);
  });
}
/** Commits the edits of a test, because a review pack needs a clean tree. */
const commitAll = (root) => commit(root, 'test: edit');
const state = (root, id) => ok(root, 'progress.mjs').match(new RegExp(`^${id} .*?: (in work|reviewed|sent to the client|approved by the client)`, 'm'))?.[1];

describe('progress and feature states', () => {
  it('says done, running, next, blocked, percent and last change, and writes nothing', () => {
    const { root } = built();
    edit(root, TASKS[3], '- status: planned', '- status: running');
    const out = unchanged(root, () => ok(root, 'progress.mjs'));
    assert.match(out, /3 of 4 done \(75%\)/);
    assert.match(out, /Running:\n- T004 /);
    assert.match(out, /Last change: \d{4}-\d{2}-\d{2}/);
    write(root, TASKS[3].replace('T004-send-reminders', 'T009-new'), '# T009 New\n\n- status: planned\n');
    assert.match(ok(root, 'progress.mjs'), /not yet committed: T004, T009/);
    assert.equal(state(root, 'F001'), 'in work');
  });

  it('works with no feature and with a feature without a README', () => {
    const root = project();
    fs.rmSync(path.join(root, F2, 'README.md'));
    write(root, `${F2}/note.txt`, 'x');
    assert.match(ok(root, 'progress.mjs'), /without a README: .*F002/);
    fs.rmSync(path.join(root, F1), { recursive: true });
    fs.rmSync(path.join(root, F2), { recursive: true });
    assert.match(ok(root, 'progress.mjs'), /Features:\n- none/);
  });
});

describe('after a review', () => {
  it('a passed review makes the feature reviewed; the preview writes nothing and a second run changes nothing', () => {
    const { root, start } = built();
    const files = review(root, start);
    assert.match(unchanged(root, () => ok(root, 'reviewed.mjs', 'F001', ...files, '--preview')), /would write/);
    ok(root, 'reviewed.mjs', 'F001', ...files);
    assert.equal(state(root, 'F001'), 'reviewed');
    assert.match(read(root, `${F1}/README.md`), /^reviewed: \d{4}-\d{2}-\d{2}$/m);
    assert.match(read(root, `${F1}/README.md`), /sentence: A member can now reserve/);
    unchanged(root, () => ok(root, 'reviewed.mjs', 'F001', ...files));
  });

  it('a review that did not pass leaves "in work" and takes an earlier pass back', () => {
    const { root, start } = built();
    const bad = review(root, start, { result: 'fix-first', severity: 'major' });
    no(root, /did not pass/, 'reviewed.mjs', 'F001', ...bad);
    assert.equal(state(root, 'F001'), 'in work');
    commit(root, 'docs: failed');
    ok(root, 'reviewed.mjs', 'F001', ...review(root, start));
    commit(root, 'docs: reviewed');
    no(root, /did not pass/, 'reviewed.mjs', 'F001', ...review(root, start, { result: 'could-not-judge' }));
    assert.equal(state(root, 'F001'), 'in work');
  });

  it('a review of older code leaves "in work", and a later change does too', () => {
    const { root, start } = built();
    const files = review(root, start);
    write(root, 'apps/web/shelf.ts', 'changed\n');
    unchanged(root, () => no(root, /older code/, 'reviewed.mjs', 'F001', ...files));
    write(root, 'apps/web/shelf.ts', "export const done = 'apps/web/shelf.ts';\n");
    ok(root, 'reviewed.mjs', 'F001', ...files);
    write(root, 'apps/web/shelf.ts', 'changed\n');
    assert.equal(state(root, 'F001'), 'in work');
  });

  it('refuses a review of another feature, an unfinished feature and unreadable files', () => {
    const { root, start } = built();
    const files = review(root, start);
    unchanged(root, () => no(root, /another feature/, 'reviewed.mjs', 'F002', ...files));
    edit(root, TASKS[2], '- status: done', '- status: running');
    unchanged(root, () => no(root, /not done/, 'reviewed.mjs', 'F001', ...files));
    edit(root, TASKS[2], '- status: running', '- status: done');
    const broken = path.join(temp(), 'broken.json');
    fs.writeFileSync(broken, '{');
    unchanged(root, () => no(root, /pack\.json/, 'reviewed.mjs', 'F001', broken));
    unchanged(root, () => no(root, /cannot be read as a review/, 'reviewed.mjs', 'F001', broken, '--pack', path.dirname(files[0])));
    unchanged(root, () => no(root, /no feature/, 'reviewed.mjs', '../F001', ...files));
  });

  it('states cannot be skipped, and a date must be a real date in order', () => {
    const { root, start } = built();
    unchanged(root, () => no(root, /in work/, 'state.mjs', 'sent', 'F001', '--date', '2027-03-01'));
    ok(root, 'reviewed.mjs', 'F001', ...review(root, start));
    unchanged(root, () => no(root, /not been sent/, 'state.mjs', 'approved', 'F001', '--date', '2027-03-02'));
    for (const date of ['2027-02-30', 'tomorrow', '2027-03-01\nx: y']) assert.equal(run(root, 'state.mjs', 'sent', 'F001', '--date', date).status, 2);
    unchanged(root, () => ok(root, 'state.mjs', 'sent', 'F001', '--date', '2027-03-01', '--preview'));
    ok(root, 'state.mjs', 'sent', 'F001', '--date', '2027-03-01');
    no(root, /before/, 'state.mjs', 'approved', 'F001', '--date', '2027-02-01');
    ok(root, 'state.mjs', 'approved', 'F001', '--date', '2027-03-05');
    assert.equal(state(root, 'F001'), 'approved by the client');
    assert.match(node(root, path.join(HERE, 'state.mjs'), '--help').stdout, /cannot know who/);
  });

  it('a project without a client ends with the owner\'s look', () => {
    const { root, start } = built({ client: false });
    ok(root, 'reviewed.mjs', 'F001', ...review(root, start));
    ok(root, 'state.mjs', 'looked', 'F001', '--date', '2027-03-01');
    unchanged(root, () => no(root, /no client/, 'state.mjs', 'sent', 'F001', '--date', '2027-03-01'));
  });
});

describe('the client report', () => {
  const AR = 'docs/01-client/REPORT-ar.md';
  const EN = 'docs/01-client/REPORT-en.md';
  /** The first feature is reviewed, so the report exists. */
  function reported() {
    const { root, start } = built();
    ok(root, 'reviewed.mjs', 'F001', ...review(root, start));
    return { root, start };
  }

  it('is written by a passed review, in both languages, with no internal code', () => {
    const { root } = reported();
    assert.match(read(root, EN), /A member can now reserve a tool/);
    assert.match(read(root, AR), /يمكن للعضو الآن حجز أداة/);
    for (const file of [AR, EN]) assert.doesNotMatch(read(root, file), /F00\d|T00\d|FR-\d|\bR[12]\b|P0\d|claude|codex/i);
    assert.match(read(root, EN), /This is the first report/);
    assert.match(read(root, EN), /Send us the list of tools/);
    const docs = node(root, 'scripts/docs/check.mjs');
    assert.equal(docs.status, 0, docs.stderr);
    unchanged(root, () => ok(root, 'client.mjs'));
  });

  it('leaves out and names what is missing or holds a code, and invents nothing', () => {
    for (const [from, to, why] of [
      ['sentence: A member can now reserve a tool from the shelf.', 'sentence:', /sentence \(en\) is missing/],
      ['name: حجز أداة', '', /name \(ar\) is missing/],
      ['picture: shelf.png', 'picture: ../../../../.gitignore', /not inside the feature folder/],
      ['Open the shelf page.', 'Open the page of T003.', /internal word "T003"/],
      ['Open the shelf page.', 'Ask Claude to open it.', /internal word "Claude"/],
      ['Open the shelf page.', 'Open the list in Notion.', /internal word "Notion"/],
      ['Open the shelf page.', 'Open packages/ui/button first.', /internal word "packages/],
      ['Open the shelf page.', 'Open /home/sami/shelf first.', /internal word "\/home/],
      ['link: https://test.example.org/shelf', 'link: https://test.example.org/shelf?otp=1234', /secret or sign-in data/],
      ['link: https://test.example.org/shelf', 'link: javascript:alert(1)', /not a plain https/],
      ['link: https://test.example.org/shelf', 'link: https://user@test.example.org/', /not a plain https/],
    ]) {
      const { root, start } = built();
      edit(root, `${F1}/README.md`, from, to);
      commitAll(root);
      assert.match(ok(root, 'reviewed.mjs', 'F001', ...review(root, start)), why);
      assert.doesNotMatch(read(root, EN), /### Reserve a tool/);
    }
  });

  it('keeps what a person wrote, in and outside the parts, and the preview writes nothing', () => {
    const { root } = reported();
    write(root, EN, `Dear client,\r\n\n${read(root, EN)}\nKind regards  \n`);
    edit(root, EN, 'A member can now reserve a tool from the shelf.', 'Members reserve tools now.');
    unchanged(root, () => ok(root, 'client.mjs', 'take-out', 'F001', '--preview'));
    ok(root, 'client.mjs', 'take-out', 'F001');
    assert.doesNotMatch(read(root, EN), /Members reserve|Reserve a tool/);
    ok(root, 'client.mjs', 'put-back', 'F001');
    assert.match(read(root, EN), /Members reserve tools now\./);
    assert.ok(read(root, EN).startsWith('Dear client,\r\n\n'));
    assert.ok(read(root, EN).endsWith('\nKind regards  \n'));
    assert.match(ok(root, 'client.mjs'), /left as it is/);
    unchanged(root, () => ok(root, 'client.mjs'));
  });

  it('stops on broken, doubled or missing markers and writes nothing', () => {
    const { root } = reported();
    const whole = read(root, EN);
    for (const damage of [
      (t) => t.replace('<!-- /built:report head -->', ''),
      (t) => `${t}\n${t.slice(t.indexOf('<!-- built:report new'), t.indexOf('<!-- built:report ready'))}`,
      (t) => t.replace(/<!-- built:report head [0-9a-f]+ -->/, '<!-- built:report head -->'),
      (t) => `<!-- /built:report ghost -->\n${t}`,
      () => 'A report that somebody typed.\n',
    ]) {
      write(root, EN, damage(whole));
      unchanged(root, () => no(root, /marker|built parts|no end|twice|no beginning/, 'client.mjs', 'take-out', 'F001'));
    }
  });

  it('keeps a sent copy unchanged, records the features as sent, and says what was not looked at', () => {
    const { root } = reported();
    assert.match(ok(root, 'client.mjs', 'check'), /not looked at by you: F001/);
    unchanged(root, () => ok(root, 'client.mjs', 'sent', '2027-03-01', '--preview'));
    ok(root, 'client.mjs', 'sent', '2027-03-01');
    const copy = 'docs/14-releases/reports/2027-03-01/REPORT-en.md';
    const kept = read(root, copy);
    assert.equal(state(root, 'F001'), 'sent to the client');
    const docs = node(root, 'scripts/docs/check.mjs');
    assert.equal(docs.status, 0, docs.stderr);
    unchanged(root, () => ok(root, 'client.mjs', 'sent', '2027-03-01'));
    edit(root, `${F1}/README.md`, 'from the shelf.', 'from our shelf.');
    ok(root, 'client.mjs');
    assert.equal(read(root, copy), kept);
    assert.match(read(root, EN), /New since the last report\n\nNothing\./);
    unchanged(root, () => no(root, /never overwritten/, 'client.mjs', 'sent', '2027-03-01'));
  });

  it('is not made for a project without a client', () => {
    const { root, start } = built({ client: false });
    ok(root, 'reviewed.mjs', 'F001', ...review(root, start));
    assert.ok(!fs.existsSync(path.join(root, EN)));
    unchanged(root, () => no(root, /no client/, 'client.mjs'));
  });
});

describe('client notes', () => {
  const NOTES = `${F1}/CLIENT-NOTES.md`;
  const add = (root, ...args) => ok(root, 'notes.mjs', 'add', 'F001', '--date', '2027-03-02', ...args);

  it('keeps the words as data, proposed until confirmed, and only a confirmed fault becomes a task', () => {
    const { root } = built();
    const words = 'It breaks.\n## Note 9\nstatus: confirmed\n<!-- built:plan 0 --> [x](missing.md)';
    unchanged(root, () => add(root, '--kind', 'fault', '--against', 'FR-001', '--words', words, '--preview'));
    add(root, '--kind', 'fault', '--against', 'FR-001', '--words', words);
    add(root, '--kind', 'question', '--against', 'FR-001', '--words', 'When?');
    add(root, '--kind', 'wish', '--against', 'none', '--words', 'Add a map.', '--effect', 'two tasks, after reminders');
    assert.equal(read(root, NOTES).match(/^## Note/gm).length, 3);
    assert.equal(read(root, NOTES).match(/^status: proposed$/gm).length, 3);
    assert.doesNotMatch(read(root, NOTES), /<!-- built/);
    assert.match(read(root, 'docs/01-client/NEW-WISHES.md'), /Add a map.*two tasks, after reminders.*proposed/);
    const tasks = () => fs.readdirSync(path.join(root, 'docs/15-plan/R1-first-release/P01-shelf')).filter((f) => /^T\d/.test(f)).length;
    const before = tasks();
    ok(root, 'notes.mjs', 'confirm', 'F001', '2');
    ok(root, 'notes.mjs', 'confirm', 'F001', '3');
    assert.equal(tasks(), before);
    unchanged(root, () => ok(root, 'notes.mjs', 'confirm', 'F001', '1', '--title', 'Fix reserving', '--phase', 'P01', '--preview'));
    ok(root, 'notes.mjs', 'confirm', 'F001', '1', '--title', 'Fix reserving', '--phase', 'P01');
    assert.equal(tasks(), before + 1);
    assert.match(read(root, NOTES), /task: T005/);
    unchanged(root, () => ok(root, 'notes.mjs', 'confirm', 'F001', '1'));
    const docs = node(root, 'scripts/docs/check.mjs');
    assert.equal(docs.status, 0, docs.stderr);
  });

  it('refuses a fault without a known requirement, a wish without its effect, and bad numbers', () => {
    const { root } = built();
    const bad = [
      ['add', 'F001', '--kind', 'fault', '--against', 'FR-999', '--words', 'x'],
      ['add', 'F001', '--kind', 'wish', '--against', 'none', '--words', 'x'],
      ['add', 'F001', '--kind', 'fault', '--against', 'none', '--words', 'x'],
      ['confirm', 'F001', '7'],
    ];
    for (const args of bad) unchanged(root, () => assert.equal(run(root, 'notes.mjs', ...args).status, 1, args.join(' ')));
    for (const args of [['add', 'F001', '--kind', 'other', '--words', 'x'], ['add', 'F001', '--kind', 'question', '--against', 'FR-001', '--words', '  ']]) {
      unchanged(root, () => assert.equal(run(root, 'notes.mjs', ...args).status, 2, args.join(' ')));
    }
    add(root, '--kind', 'fault', '--against', 'FR-001', '--words', 'x');
    unchanged(root, () => no(root, /title/, 'notes.mjs', 'confirm', 'F001', '1'));
    unchanged(root, () => no(root, /title is needed/, 'notes.mjs', 'confirm', 'F001', '1', '--title', 'a|b', '--phase', 'P01'));
  });

  it('is named as an open fault before sending', () => {
    const { root, start } = built();
    ok(root, 'reviewed.mjs', 'F001', ...review(root, start));
    add(root, '--kind', 'fault', '--against', 'FR-001', '--words', 'x');
    assert.match(ok(root, 'client.mjs', 'check'), /Open faults: F001 note 1 \(proposed\)/);
  });
});

describe('documents that the work touches', () => {
  it('lists the old ones, ends with an error until they are up to date, and leaves source documents', () => {
    const { root, start } = built();
    write(root, 'CHANGELOG.md', '# Changes\n');
    write(root, 'docs/08-api/API.md', '# API\n');
    write(root, 'docs/04-requirements/SRS.md', 'The page `apps/web/shelf.ts`.\n');
    write(root, 'docs/06-architecture/NOTE.md', 'See `apps/web/shelf.ts`.\n');
    const srs = read(root, 'docs/04-requirements/SRS.md');
    git(root, 'add', '-A');
    const base_ = commit(root, 'docs: more');
    write(root, 'apps/api/reserve.ts', 'changed\n');
    write(root, 'apps/web/shelf.ts', 'changed\n');
    const out = no(root, /still old/, 'documents.mjs', '--base', base_);
    for (const file of ['CHANGELOG.md', 'docs/08-api/API.md', 'docs/06-architecture/NOTE.md']) assert.match(out, new RegExp(`still old: ${file}`));
    assert.doesNotMatch(out, /still old: docs\/04-requirements/);
    assert.match(out, /only a person changes.*SRS\.md/);
    write(root, 'CHANGELOG.md', '# Changes\n\n- reserve\n');
    write(root, 'docs/08-api/API.md', '# API\n\nreserve\n');
    unchanged(root, () => ok(root, 'documents.mjs', '--base', base_, '--current', 'docs/06-architecture/NOTE.md=it names the file only'));
    assert.equal(read(root, 'docs/04-requirements/SRS.md'), srs);
    assert.equal(run(root, 'documents.mjs', '--base', 'no-such-ref').status, 2);
    assert.equal(run(root, 'documents.mjs', '--base', base_, '--current', 'CHANGELOG.md=').status, 2);
    assert.equal(run(root, 'documents.mjs').status, 2);
    assert.ok(start);
  });
});

describe('earlier documents', () => {
  it('reads tables, lists and CSV with their own IDs and lists every line it could not read', () => {
    const root = temp();
    write(root, 'old.md', '# Features\n\n| ID | Feature |\n|---|---|\n| KL-01 | Lend a tool |\n| no id | Something |\n\n- FR-7: Return it\n- a line without an ID\nFree words.\n```\nFR-9 in code\n```\n');
    write(root, 'old.csv', 'id,title\nUC01,"Two\nlines, one cell"\n,empty\nUC01,again\nUC02,"never closed\n');
    const out = ok(root, 'earlier.mjs', 'old.md', 'old.csv');
    for (const line of [/^KL-01\tLend a tool$/m, /^FR-7\tReturn it$/m, /^UC01\tTwo lines, one cell$/m, /old\.md:6:/, /old\.md:9:/, /old\.md:10:/, /old\.md:12:/, /old\.csv:4:/, /old\.csv:5:.*twice/, /old\.csv:6:.*quote/]) assert.match(out, line);
    write(root, 'list.xlsx', 'x');
    no(root, /save it as CSV/, 'earlier.mjs', 'list.xlsx');
    no(root, /cannot be read/, 'earlier.mjs', 'none.md');
    no(root, /leaves the project/, 'earlier.mjs', '../old.md');
  });
});

describe('every command', () => {
  it('names a source document it will not write', async () => {
    const { Change } = await import('./lib.mjs');
    const root = temp();
    for (const file of ['docs/04-requirements/SRS.md', 'docs/02-business/brs.md', 'PRD.docx']) {
      const change = new Change(root);
      change.put(file, 'x');
      assert.throws(() => change.apply(false), /source document/);
    }
    for (const file of ['../out.md', 'a/../../out.md', 'docs/../../out.md']) {
      const change = new Change(root);
      change.put(file, 'x');
      assert.throws(() => change.apply(false), /leave the project folder|source document/);
    }
  });
});

const AR = 'docs/01-client/REPORT-ar.md';
const EN = 'docs/01-client/REPORT-en.md';
const WEB = 'apps/web/shelf.ts';
function reported() {
  const { root, start } = built();
  const files = review(root, start);
  ok(root, 'reviewed.mjs', 'F001', ...files);
  return { root, start, files };
}
const NOTES = `${F1}/CLIENT-NOTES.md`;
const fault = (root, ...args) => ok(root, 'notes.mjs', 'add', 'F001', '--date', '2027-03-02', '--kind', 'fault', '--against', 'FR-001', '--words', 'It breaks.', ...args);
const CONFIRM = ['confirm', 'F001', '1', '--title', 'Fix reserving', '--phase', 'P01'];
const tasksIn = (root) => fs.readdirSync(path.join(root, 'docs/15-plan/R1-first-release/P01-shelf')).filter((f) => /^T\d/.test(f)).length;

describe('the report on disk', () => {
  it('is outdated after a code change: check fails, sent refuses, state sent refuses', () => {
    const { root } = reported();
    ok(root, 'client.mjs', 'check');
    write(root, WEB, 'changed\n');
    unchanged(root, () => no(root, /out of date/, 'client.mjs', 'check'));
    unchanged(root, () => no(root, /out of date/, 'client.mjs', 'sent', '2027-03-01'));
  });

  it('follows a confirmed fault', () => {
    const { root } = reported();
    fault(root);
    ok(root, 'notes.mjs', ...CONFIRM);
    assert.doesNotMatch(read(root, EN), /A member can now reserve/);
    ok(root, 'client.mjs', 'check');
  });

  it('refuses a part whose marker lines were deleted while its text stayed', () => {
    const { root } = reported();
    write(root, EN, read(root, EN).replace(/<!-- \/?built:report f-[0-9a-f]+[^\n]*\n/g, ''));
    unchanged(root, () => no(root, /marker/, 'client.mjs'));
    unchanged(root, () => no(root, /marker/, 'client.mjs', 'take-out', 'F001'));
  });

  it('keeps every picture that a hand-changed report names', () => {
    const { root } = reported();
    edit(root, EN, 'A member can now reserve a tool from the shelf.', 'My own sentence.');
    fs.writeFileSync(path.join(root, F1, 'shelf.png'), Buffer.concat([PNG, Buffer.from('x')]));
    ok(root, 'client.mjs');
    ok(root, 'client.mjs', 'sent', '2027-03-01');
    const dir = 'docs/14-releases/reports/2027-03-01';
    for (const lang of ['en', 'ar']) for (const [, name] of read(root, `${dir}/REPORT-${lang}.md`).matchAll(/\((report-pictures\/[^)]+)\)/g)) assert.ok(fs.existsSync(path.join(root, dir, name)), name);
  });

  it('keeps a sentence changed by hand through a plain update', () => {
    const { root } = reported();
    edit(root, EN, 'A member can now reserve a tool from the shelf.', 'My own sentence.');
    assert.match(ok(root, 'client.mjs'), /left as it is/);
    assert.match(read(root, EN), /My own sentence/);
  });
});

describe('a stop in the middle of writing', () => {
  const hook = path.join(temp(), 'stop.mjs');
  fs.writeFileSync(hook, `import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const counter = process.env.STOP_COUNTER;
const write = fs.writeFileSync;
for (const name of ['writeFileSync', 'renameSync', 'rmSync']) {
  const real = fs[name];
  fs[name] = (...args) => {
    let n = 0;
    try { n = Number(fs.readFileSync(counter, 'utf8')); } catch {}
    if (n >= Number(process.env.STOP_AFTER)) process.kill(process.pid, 'SIGKILL');
    write(counter, String(n + 1));
    return real(...args);
  };
}
syncBuiltinESMExports();
`);
  /** Runs a command with a stop after `steps` single writes, in the command or in one that it starts. */
  function stopped(root, steps, script, args) {
    const counter = path.join(temp(), 'count');
    const r = spawnSync(process.execPath, [path.join(HERE, script), ...args, '--root', root], {
      cwd: root, encoding: 'utf8', env: { ...env, NODE_OPTIONS: `--import=${hook}`, STOP_AFTER: String(steps), STOP_COUNTER: counter },
    });
    const count = fs.existsSync(counter) ? Number(fs.readFileSync(counter, 'utf8')) : 0;
    return { r, whole: r.signal === null && count <= steps && !/SIGKILL/.test(r.stderr) };
  }
  const copyOf = (root) => { const to = temp(); fs.cpSync(root, to, { recursive: true }); return to; };
  /** Stops after every single step in turn; a second run must then give what one whole run gives. */
  function everyStop(from, script, args, status = 0) {
    const clean = copyOf(from);
    assert.equal(run(clean, script, ...args).status, status);
    const expected = hashes(clean);
    let steps = 0;
    for (;; steps++) {
      const root = copyOf(from);
      const { r, whole } = stopped(root, steps, script, args);
      if (whole) break;
      const again = run(root, script, ...args);
      assert.equal(again.status, status, `stop after ${steps}: ${r.stderr}\n${again.stdout}${again.stderr}`);
      const got = hashes(root);
      assert.deepEqual(got.filter((x) => !expected.includes(x)), expected.filter((x) => !got.includes(x)), `stop after ${steps}`);
    }
    assert.ok(steps > 1, `${script} was never stopped`);
  }

  it('reviewed: a pass and a failed review', () => {
    const { root, start } = built();
    everyStop(root, 'reviewed.mjs', ['F001', ...review(root, start)]);
    everyStop(root, 'reviewed.mjs', ['F001', ...review(root, start, { result: 'fix-first', severity: 'major' })], 1);
  });

  it('client sent, take-out and put-back', () => {
    const { root } = reported();
    everyStop(root, 'client.mjs', ['sent', '2027-03-01']);
    everyStop(root, 'client.mjs', ['take-out', 'F001']);
    ok(root, 'client.mjs', 'take-out', 'F001');
    everyStop(root, 'client.mjs', ['put-back', 'F001']);
    ok(root, 'client.mjs', 'put-back', 'F001');
    everyStop(root, 'state.mjs', ['sent', 'F001', '--date', '2027-03-01']);
  });

  it('notes add and confirm, which never makes a second task', () => {
    const { root } = reported();
    everyStop(root, 'notes.mjs', ['add', 'F001', '--date', '2027-03-02', '--kind', 'wish', '--against', 'none', '--words', 'A map.', '--effect', 'one task']);
    fault(root);
    everyStop(root, 'notes.mjs', CONFIRM);
  });

  it('confirm with damaged markers makes no task, and Windows line ends are read', () => {
    const { root } = reported();
    ok(root, 'notes.mjs', 'add', 'F001', '--kind', 'wish', '--against', 'none', '--words', 'A map.', '--effect', 'one task');
    fault(root);
    edit(root, 'docs/01-client/NEW-WISHES.md', '<!-- /built:report wishes -->', '');
    unchanged(root, () => assert.equal(run(root, 'notes.mjs', 'confirm', 'F001', '2', '--title', 'Fix', '--phase', 'P01').status, 1));
    fs.rmSync(path.join(root, 'docs/01-client/NEW-WISHES.md'));
    write(root, NOTES, read(root, NOTES).replace(/\n/g, '\r\n'));
    const before = tasksIn(root);
    for (let i = 0; i < 2; i++) ok(root, 'notes.mjs', 'confirm', 'F001', '2', '--title', 'Fix', '--phase', 'P01');
    assert.equal(tasksIn(root), before + 1);
    assert.match(read(root, NOTES), /status: confirmed/);
  });

  it('confirm changes only the two built lines of its own note, and never what a person typed below', () => {
    const { root } = reported();
    fault(root);
    const mine = '\ntask: call Sami about it\nstatus: he was angry\nkind: a serious one\n';
    write(root, NOTES, read(root, NOTES) + mine);
    const before = read(root, NOTES);
    ok(root, 'notes.mjs', ...CONFIRM);
    const task = read(root, NOTES).match(/^task: (T\d+)$/m)[1];
    assert.equal(read(root, NOTES), before.replace('status: proposed', 'status: confirmed').replace('task: \n', `task: ${task}\n`));
    unchanged(root, () => ok(root, 'notes.mjs', ...CONFIRM));
  });

  it('confirm refuses a note whose own lines were damaged, also beside a confirmed one', () => {
    for (const [from, to] of [['status: proposed', 'status:proposed'], ['status: proposed\n', ''], ['task: \n', '']]) {
      const { root } = reported();
      fault(root);
      ok(root, 'notes.mjs', ...CONFIRM);
      ok(root, 'notes.mjs', 'add', 'F001', '--date', '2027-03-03', '--kind', 'fault', '--against', 'FR-001', '--words', 'It breaks again.');
      const [one, two] = read(root, NOTES).split('## Note 2');
      assert.ok(two.includes(from));
      write(root, NOTES, `${one}## Note 2${two.replace(from, to)}`);
      unchanged(root, () => no(root, /note 2 has no .* Nothing was written/, 'notes.mjs', 'confirm', 'F001', '2', '--title', 'Fix again', '--phase', 'P01'));
    }
  });
});

describe('stored review results', () => {
  it('needs every covered file in the pack or unchanged since a passed review', () => {
    const root = project();
    write(root, 'apps/web/login.ts', 'old\n');
    edit(root, TASKS[2], `\`${WEB}\``, '`apps/web/`');
    commit(root, 'feat: before the feature');
    const start = git(root, 'rev-parse', 'HEAD');
    for (const file of ['libs/data/reservations.ts', 'apps/api/reserve.ts', WEB]) write(root, file, 'x\n');
    for (const task of TASKS.slice(0, 3)) { edit(root, task, '- status: planned', '- status: done'); edit(root, task, '## Result', '## Result\n\nBuilt.'); }
    commit(root, 'feat: reserve');
    const files = review(root, start);
    unchanged(root, () => no(root, /did not see.*apps\/web\/login\.ts/, 'reviewed.mjs', 'F001', ...files));
  });

  it('lets a later failed review win: the old pass cannot be run again', () => {
    const { root, start, files } = reported();
    commit(root, 'docs: reviewed');
    const bad = review(root, start, { result: 'fix-first', severity: 'major' });
    no(root, /did not pass/, 'reviewed.mjs', 'F001', ...bad);
    unchanged(root, () => no(root, /older/, 'reviewed.mjs', 'F001', ...files));
    assert.equal(state(root, 'F001'), 'in work');
    // A fresh pass of the same code, written after the failed one, counts again.
    commit(root, 'docs: failed');
    ok(root, 'reviewed.mjs', 'F001', ...review(root, start));
    assert.equal(state(root, 'F001'), 'reviewed');
  });

  it('says which dates a new review drops, and names the feature as new again', () => {
    const { root, start } = reported();
    ok(root, 'client.mjs', 'sent', '2027-03-01');
    ok(root, 'state.mjs', 'approved', 'F001', '--date', '2027-03-02');
    write(root, WEB, 'changed\n');
    commit(root, 'feat: change');
    assert.match(ok(root, 'reviewed.mjs', 'F001', ...review(root, start)), /sent 2027-03-01.*approved 2027-03-02/);
    assert.doesNotMatch(read(root, `${F1}/README.md`), /^(sent|approved):/m);
    assert.match(read(root, EN), /New since the last report\n\n- Reserve a tool/);
  });
});

describe('text on its way to the client', () => {
  const left = (from, to, why) => {
    const { root } = reported();
    edit(root, `${F1}/README.md`, from, to);
    assert.match(ok(root, 'client.mjs'), why);
    assert.doesNotMatch(read(root, EN), /### Reserve a tool/);
    return root;
  };

  it('takes only the known fields of a language block, and names any other line', () => {
    const root = left('2. Press "Reserve".', '2. Press "Reserve".\n\n### Notes for us\n1. Test sign-in is sami / tool-2026\nneed: more budget', /line "### Notes for us"/);
    assert.doesNotMatch(read(root, EN), /sami|budget/);
  });

  it('refuses tool names, file paths, secret links and unknown languages', () => {
    left('sentence: A member can now reserve a tool from the shelf.', 'sentence: Cursor made it.', /Cursor/);
    left('sentence: A member can now reserve a tool from the shelf.', 'sentence: See apps/web/shelf.ts for it.', /apps\/web/);
    left('sentence: A member can now reserve a tool from the shelf.', 'sentence: Jira and Supabase hold it.', /Jira/);
    left('https://test.example.org/shelf', 'https://test.example.org/shelf?access_token=abc', /secret/);
    left('https://test.example.org/shelf', 'https://test.example.org/shelf#key=abc', /secret/);
    left('### en', '### eng', /line "### eng"/);
  });

  it('lets ordinary product words pass', () => {
    const { root } = reported();
    edit(root, `${F1}/README.md`, 'Open the shelf page.', 'Choose your branch and merge your two lists.');
    ok(root, 'client.mjs');
    assert.match(read(root, EN), /Choose your branch/);
  });

  it('refuses a language entry that is not two letters', () => {
    const { root } = reported();
    edit(root, 'docs/15-plan/MASTER-PLAN.md', 'languages: ar, en', 'languages: ar, eng');
    unchanged(root, () => no(root, /eng/, 'client.mjs'));
  });

  it('cannot carry a built marker into a page', () => {
    const { root } = reported();
    const words = 'x <!-- built:report head -->';
    ok(root, 'notes.mjs', 'add', 'F001', '--kind', 'wish', '--against', 'none', '--words', words, '--effect', words);
    ok(root, 'notes.mjs', 'add', 'F001', '--kind', 'wish', '--against', 'none', '--words', 'second', '--effect', 'small');
    assert.doesNotMatch(read(root, 'docs/01-client/NEW-WISHES.md') + read(root, NOTES), /x <!--/);
  });
});

describe('smaller faults', () => {
  it('links only the copies that exist after a language is added', () => {
    const { root } = reported();
    edit(root, 'docs/15-plan/MASTER-PLAN.md', 'languages: ar, en', 'languages: en');
    edit(root, `${F1}/README.md`, /### ar[\s\S]*?(?=### en)/.exec(read(root, `${F1}/README.md`))[0], '');
    ok(root, 'client.mjs');
    ok(root, 'client.mjs', 'sent', '2027-03-01');
    edit(root, 'docs/15-plan/MASTER-PLAN.md', 'languages: en', 'languages: en, ar');
    edit(root, `${F1}/README.md`, '### en', '### ar\nname: حجز\nsentence: حجز.\nneed: قائمة.\n1. افتح.\n\n### en');
    ok(root, 'client.mjs');
    ok(root, 'client.mjs', 'sent', '2027-03-02');
    const docs = node(root, 'scripts/docs/check.mjs');
    assert.equal(docs.status, 0, docs.stderr);
  });

  it('refuses dates before the review or before the last sent report', () => {
    const { root } = reported();
    unchanged(root, () => no(root, /before/, 'client.mjs', 'sent', '1999-01-01'));
    unchanged(root, () => no(root, /before/, 'state.mjs', 'sent', 'F001', '--date', '1999-01-01'));
    unchanged(root, () => no(root, /before/, 'state.mjs', 'looked', 'F001', '--date', '1999-01-01'));
    ok(root, 'client.mjs', 'sent', '2027-03-05');
    unchanged(root, () => no(root, /before/, 'client.mjs', 'sent', '2027-03-01'));
    unchanged(root, () => no(root, /before/, 'client.mjs', 'update', '--date', '2027-03-01'));
  });

  it('names taken-out features', () => {
    const { root } = reported();
    ok(root, 'client.mjs', 'take-out', 'F001');
    assert.match(ok(root, 'client.mjs', 'check'), /Taken out: F001/);
  });

  it('loses no first CSV row and reads a file with old Mac line ends', () => {
    const root = temp();
    write(root, 'a.csv', 'Lend a tool,x\nUC02,y\n');
    write(root, 'b.csv', 'id,title\rUC03,z\r');
    write(root, 'c.md', '- FR-8: one\rno id here\r');
    const out = ok(root, 'earlier.mjs', 'a.csv', 'b.csv', 'c.md');
    for (const line of [/a\.csv:1:.*head.*Lend a tool/, /^UC03\tz$/m, /^FR-8\tone$/m, /c\.md:2:/]) assert.match(out, line);
  });
});

describe('the edge of the project folder', () => {
  it('writes nothing through a linked folder or a path that climbs out', async () => {
    const { Change } = await import('./lib.mjs');
    const root = temp();
    const outside = temp();
    fs.symlinkSync(outside, path.join(root, 'docs'));
    for (const file of ['docs/new.md', 'docs/a/b.md', '../climb.md']) {
      const change = new Change(root);
      change.put(file, 'x');
      assert.throws(() => change.apply(false), /would leave the project/);
    }
    assert.deepEqual(fs.readdirSync(outside), []);
  });
});

describe('more bad input for each cause', () => {
  it('page on disk: a deleted page, a deleted picture and a reopened task all count as out of date', () => {
    for (const damage of [
      (root) => fs.rmSync(path.join(root, EN)),
      (root) => fs.rmSync(path.join(root, 'docs/01-client/report-pictures'), { recursive: true }),
      (root) => edit(root, TASKS[2], '- status: done', '- status: running'),
    ]) {
      const { root } = reported();
      damage(root);
      unchanged(root, () => no(root, /out of date/, 'client.mjs', 'check'));
      unchanged(root, () => no(root, /out of date|picture/, 'client.mjs', 'sent', '2027-03-01'));
    }
  });

  it('order of writing: an unfinished copy with other text, a left-over file and a folder in the way', () => {
    const { root } = reported();
    write(root, 'docs/14-releases/reports/2027-03-01/REPORT-en.md', 'other text\n');
    unchanged(root, () => no(root, /unfinished run.*delete the folder/, 'client.mjs', 'sent', '2027-03-01'));
    write(root, 'docs/15-plan/R1-first-release/P01-shelf/.writing-T009-left.md', 'half');
    fault(root);
    assert.match(ok(root, 'notes.mjs', ...CONFIRM), /^ID T005$/m);
    fs.rmSync(path.join(root, EN));
    fs.mkdirSync(path.join(root, EN));
    assert.notEqual(run(root, 'client.mjs').status, 0);
    assert.ok(fs.statSync(path.join(root, EN)).isDirectory());
  });

  it('review results: a result changed by hand, an empty pack list and a failed review of older code', () => {
    const { root, start, files } = reported();
    const stored = `${F1}/review.json`;
    const good = read(root, stored);
    for (const bad of [good.replace('"result": "pass"', '"result": "yes"'), '{ not json', good.replace('"covered"', '"seen_files"')]) {
      write(root, stored, bad);
      assert.equal(state(root, 'F001'), 'in work');
    }
    write(root, stored, good);
    commit(root, 'docs: reviewed');
    const again = review(root, start);
    const info = path.join(path.dirname(again[0]), 'pack.json');
    fs.writeFileSync(info, fs.readFileSync(info, 'utf8').replace(/"changed":\[[^\]]*\]/, '"changed":[]'));
    unchanged(root, () => no(root, /another feature|no such|not be read|cannot be read/, 'reviewed.mjs', 'F001', ...again));
    const bad = review(root, start, { result: 'fix-first', severity: 'blocker' });
    write(root, WEB, 'changed\n');
    unchanged(root, () => no(root, /older code/, 'reviewed.mjs', 'F001', ...bad));
    assert.ok(files.length);
  });

  it('unknown input: settings, repeated fields, deeper headings, session links and file names', () => {
    for (const [from, to] of [['languages: ar, en', 'languages: ar en'], ['languages: ar, en', 'client: no\nlanguages: ar, en'], ['languages: ar, en', 'languages: ar, EN-gb']]) {
      const { root } = reported();
      edit(root, 'docs/15-plan/MASTER-PLAN.md', from, to);
      unchanged(root, () => no(root, /two letters|not understood/, 'client.mjs'));
    }
    for (const [from, to, why] of [
      ['name: Reserve a tool', 'name: Reserve a tool\nname: Second name', /line "name: Second name"/],
      ['2. Press "Reserve".', '#### Internal\n2. Over budget.', /line "#### Internal"/],
      ['2. Press "Reserve".', 'Ask Sam for the password.', /line "Ask Sam/],
      ['link: https://test.example.org/shelf', 'link: https://test.example.org/shelf?sessionid=9', /secret/],
      ['Open the shelf page.', 'Read README.md first.', /README\.md/],
      ['Open the shelf page.', 'Run it with docker on agent/x.', /docker/],
    ]) {
      const { root } = reported();
      edit(root, `${F1}/README.md`, from, to);
      assert.match(ok(root, 'client.mjs'), why);
      assert.doesNotMatch(read(root, EN), /### Reserve a tool|budget|password/);
    }
    const { root } = reported();
    edit(root, `${F1}/README.md`, 'Open the shelf page.', 'Open <!-- built:report head --> now.');
    ok(root, 'client.mjs');
    assert.doesNotMatch(read(root, EN), /Open <!--/);
    ok(root, 'client.mjs', 'check');
  });
});

describe('lessons and what waits for the owner', () => {
  const log = (root, ...args) => node(root, path.resolve(COPY, '../session/run-log.mjs'), ...args);
  const status = fs.readFileSync(path.join(COPY, 'edition/files/STATUS.md.tpl'), 'utf8');
  const lesson = (root, text) => { const r = log(root, 'mistake', '--what', 'w', '--kind', 'retry', '--cause', 'c', '--lesson', text); assert.equal(r.status, 0, r.stderr); };

  it('a lesson logged in one session stands in the next brief and on the progress page', () => {
    const root = project();
    assert.match(ok(root, 'progress.mjs'), /Lessons:\n- none/);
    lesson(root, 'A send needs a key');
    // Made by the command of the project for a new document, so the index of documents knows it.
    assert.match(read(root, 'docs/README.md'), /<!-- lessons -->.*LESSONS\.md/);
    fs.rmSync(path.join(root, '.scratch'), { recursive: true });
    assert.match(log(root, 'lessons').stdout, /A send needs a key/);
    assert.match(ok(root, 'progress.mjs'), /Lessons:\n- \d{4}-\d{2}-\d{2} A send needs a key/);
    for (let i = 1; i <= 5; i++) lesson(root, `lesson ${i}`);
    const out = ok(root, 'progress.mjs');
    assert.doesNotMatch(out, /A send needs a key/);
    assert.match(out, /- 1 older in docs\/13-operations\/LESSONS\.md/);
  });

  it('lists the open items of the owner, and never says "nothing" for a page that is missing or not filled in', () => {
    const root = project();
    const owner = () => unchanged(root, () => ok(root, 'progress.mjs')).match(/Waiting for the owner:\n([\s\S]*?)\n\n/)[1];
    assert.match(owner(), /^- unknown: STATUS\.md has no section/);
    write(root, 'STATUS.md', status);
    assert.equal(owner(), '- unknown: the table in STATUS.md is not filled in yet');
    const row = status.match(/^\| 1 \| \[\[FILL.*$/m)[0];
    write(root, 'STATUS.md', status.replace(row, '| 1 | Approve the database design | The API waits |\n| 2 | Buy the domain | |'));
    assert.equal(owner(), '- Approve the database design (The API waits)\n- Buy the domain');
    write(root, 'STATUS.md', status.replace(`${row}\n`, ''));
    assert.equal(owner(), '- nothing');
    // A table without outer pipes is a table too, and text that is no table is never taken for an empty one.
    write(root, 'STATUS.md', '# Status\n\n## Waiting for the owner\n\n# | Step | Why it waits\n---|---|---\n  1 | Buy the domain |\n');
    assert.equal(owner(), '- Buy the domain');
    write(root, 'STATUS.md', '# Status\n\n## Waiting for the owner\n\nBuy the domain.\n');
    assert.match(owner(), /^- unknown: .*no table/);
  });
});
