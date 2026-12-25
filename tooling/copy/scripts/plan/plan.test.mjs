// Tests of the plan commands. They build projects in temporary folders from the tree of the copy, so they run
// here and are not part of a copied project.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { hash } from './model.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COPY = path.resolve(HERE, '../..');
const SAMPLE = fs.readFileSync(path.join(COPY, 'plan/samples/two-rounds.md'), 'utf8');
const made = [];
after(() => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });

const temp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-test-')); made.push(d); return d; };
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const write = (root, rel, text) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), text); };
const edit = (root, rel, from, to) => { const t = read(root, rel); assert.ok(t.includes(from), `${rel} lacks ${from}`); write(root, rel, t.replace(from, () => to)); };
const run = (root, script, ...args) => spawnSync(process.execPath, [path.join('scripts', script), ...args], { cwd: root, encoding: 'utf8' });
const ok = (root, script, ...args) => { const r = run(root, script, ...args); assert.equal(r.status, 0, `${script}: ${r.stderr}${r.stdout}`); return r.stdout; };
const all = (root, rel = '') => fs.readdirSync(path.join(root, rel), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? all(root, `${rel}${e.name}/`) : [`${rel}${e.name}`]));
const snapshot = (root) => Object.fromEntries(all(root, 'docs/').map((f) => [f, read(root, f)]));
const approve = (root, what) => edit(root, 'docs/15-plan/DECISIONS.md', '## Approvals\n', `## Approvals\n\n- approved: ${what} · by: owner · date: 2027-02-10\n`);

const P01 = 'docs/15-plan/R1-first-release/P01-shelf';
const T1 = `${P01}/T001-store-reservations.md`;
const T2 = `${P01}/T002-reservation-api.md`;
const F1 = 'docs/15-plan/features/F001-reserve-a-tool/README.md';

/** A project on its first day: the tree, the plan files of this task and both sets of scripts. */
function project() {
  const root = temp();
  const placed = spawnSync(process.execPath, [path.join(COPY, 'scripts/docs/place-tree.mjs'), '--from', path.join(COPY, 'tree'), '--root', root], { encoding: 'utf8' });
  assert.equal(placed.status, 0, placed.stderr);
  for (const dir of ['docs', 'plan']) fs.cpSync(path.join(COPY, 'scripts', dir), path.join(root, 'scripts', dir), { recursive: true, filter: (f) => !f.endsWith('.test.mjs') });
  write(root, '.scratch/draft.md', SAMPLE);
  return root;
}

const planned = (() => {
  let base;
  return () => {
    if (!base) {
      base = project();
      approve(base, `draft draft ${hash(SAMPLE)}`);
      ok(base, 'plan/from-draft.mjs', '.scratch/draft.md');
      ok(base, 'plan/build.mjs');
    }
    const root = temp();
    fs.cpSync(base, root, { recursive: true });
    return root;
  };
})();

/** The check must fail and say why. */
function refused(root, why, ...args) {
  const r = run(root, 'plan/check.mjs', ...args);
  assert.equal(r.status, 1, `expected a finding, got ${r.status}: ${r.stdout}${r.stderr}`);
  assert.match(r.stderr, why);
}

describe('the sample plan with two rounds', () => {
  it('is made from the draft, passes both checks and links everything', () => {
    const root = planned();
    ok(root, 'plan/check.mjs', '--current');
    ok(root, 'docs/check.mjs');
    for (const f of [`${P01}/PROMPT.md`, 'docs/15-plan/R2-second-release/P02-reminders/T004-send-reminders.md', 'docs/15-plan/roles/backend.md', 'docs/15-plan/MASTER-PLAN.md']) assert.ok(fs.existsSync(path.join(root, f)), f);
    assert.match(read(root, 'docs/15-plan/README.md'), /Progress: 0 of 4 done\./);
    assert.match(read(root, 'docs/15-plan/roles/web.md'), /Waits for:\n\n- \[T001 /);
  });

  it('builds the same bytes again, and a second run changes nothing', () => {
    const root = planned();
    const first = snapshot(root);
    assert.match(ok(root, 'plan/build.mjs'), /"changed":0/);
    assert.deepEqual(snapshot(root), first);
    assert.deepEqual(snapshot(planned()), first);
  });

  it('takes the state from the task heads only', () => {
    const root = planned();
    edit(root, T1, '## Purpose', '## Purpose\n\nMore words.');
    assert.deepEqual(ok(root, 'plan/build.mjs').match(/^wrote .*\/PROMPT\.md$/gm)?.length, 1, 'only the version of the prompt follows the text of a task');
    edit(root, T1, 'status: planned', 'status: done');
    approve(root, 'MASTER-PLAN');
    ok(root, 'plan/build.mjs');
    assert.match(read(root, 'docs/15-plan/README.md'), /Progress: 1 of 4 done\./);
    assert.match(read(root, F1), /Data and API: running/);
    assert.match(read(root, `${P01}/PROMPT.md`), /^status: READY · version: [0-9a-f]{8}$/m);
    ok(root, 'plan/check.mjs', '--current');
  });

  it('says NOT READY before an approval and with an open question', () => {
    const root = planned();
    assert.match(read(root, `${P01}/PROMPT.md`), /status: NOT READY/);
    approve(root, 'MASTER-PLAN');
    edit(root, 'docs/15-plan/DECISIONS.md', '## Open questions\n', '## Open questions\n\n- open: P01 How long?\n');
    ok(root, 'plan/build.mjs');
    assert.match(read(root, `${P01}/PROMPT.md`), /NOT READY[\s\S]*open question: How long\?/);
  });

  it('keeps what a person wrote when the draft is run again', () => {
    const root = planned();
    edit(root, T1, 'Store reservations for the tool shelf.', 'Written by hand.');
    assert.match(ok(root, 'plan/from-draft.mjs', '.scratch/draft.md'), /kept as they are: R1, P01, T001/);
    assert.match(read(root, T1), /Written by hand\./);
  });

  it('adds contract and part pages with one command, without touching a built page', () => {
    const root = planned();
    const start = read(root, 'docs/15-plan/README.md');
    const built = read(root, F1).match(/<!-- built:plan[\s\S]*/)[0];
    ok(root, 'plan/feature.mjs', 'parts', 'F001', 'backend', 'web');
    assert.equal(read(root, 'docs/15-plan/README.md'), start);
    assert.ok(read(root, F1).endsWith(built));
    ok(root, 'docs/check.mjs');
    ok(root, 'plan/check.mjs');
    ok(root, 'plan/build.mjs');
    ok(root, 'plan/check.mjs', '--current');
    ok(root, 'docs/check.mjs');
    assert.match(read(root, 'docs/15-plan/features/F001-reserve-a-tool/parts/web.md'), /T003 Shelf page/);
    assert.match(ok(root, 'plan/feature.mjs', 'prompt', 'F001'), /Plan the feature F001 Reserve a tool/);
  });
});

describe('the check refuses', () => {
  it('tasks that wait in a circle', () => {
    const root = planned();
    edit(root, T1, '- needs:', '- needs: T002');
    refused(root, /circle: T001 waits for T002 waits for T001/);
  });

  it('a missing part', () => {
    const root = planned();
    edit(root, T1, '## Done when', '## Finished');
    refused(root, /missing part: ## Done when/);
    const other = planned();
    fs.rmSync(path.join(other, P01, 'README.md'));
    refused(other, /missing part: the folder has no README/);
    const third = planned();
    edit(third, F1, '| Offline, money and limits | not needed: the sample has none |', '| Offline, money and limits | |');
    refused(third, /"Offline, money and limits" names no task/);
  });

  it('a double ID', () => {
    const root = planned();
    write(root, `${P01}/T001-again.md`, read(root, T1));
    refused(root, /double ID T001/);
  });

  it('a feature without a task', () => {
    const root = planned();
    for (const f of [T2, T1, `${P01}/T003-shelf-page.md`]) edit(root, f, 'feature: F001', 'feature:');
    refused(root, /feature without a task: F001/);
  });

  it('a built page changed by hand', () => {
    const root = planned();
    edit(root, 'docs/15-plan/README.md', 'Progress: 0 of 4', 'Progress: 4 of 4');
    refused(root, /README\.md: built page changed by hand/);
    const role = planned();
    write(role, 'docs/15-plan/roles/web.md', `${read(role, 'docs/15-plan/roles/web.md')}A note.\n`);
    refused(role, /roles\/web\.md: built page changed by hand/);
  });

  it('a built page or an approval that a working branch changed', () => {
    const root = planned();
    const git = (...args) => assert.equal(spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args]).status, 0, args.join(' '));
    git('init', '-q');
    git('add', '-A');
    git('commit', '-qm', 'base');
    ok(root, 'plan/check.mjs', '--base', 'HEAD');
    approve(root, 'MASTER-PLAN');
    refused(root, /invented approval: this branch adds/, '--base', 'HEAD');
    edit(root, T1, 'status: planned', 'status: done');
    ok(root, 'plan/build.mjs');
    refused(root, /a working branch does not change a built page/, '--base', 'HEAD');
  });

  it('a missing approval', () => {
    const root = planned();
    edit(root, T1, 'status: planned', 'status: running');
    refused(root, /missing approval: T001 is running/);
  });

  it('an invented approval', () => {
    for (const line of ['- approved: MASTER-PLAN · by: agent · date: 2027-02-10', '- approved: P09 · by: owner · date: 2027-02-10']) {
      const root = planned();
      edit(root, 'docs/15-plan/DECISIONS.md', '## Approvals\n', `## Approvals\n\n${line}\n`);
      refused(root, /not an approval of the owner|invented approval/);
    }
    const signed = planned();
    edit(signed, 'docs/15-plan/MASTER-PLAN.md', 'status: draft', 'status: approved');
    refused(signed, /invented approval/);
  });
});

describe('the draft command', () => {
  it('writes the files of the plan and no built page', () => {
    const root = project();
    approve(root, `draft draft ${hash(SAMPLE)}`);
    ok(root, 'plan/from-draft.mjs', '.scratch/draft.md');
    assert.ok(fs.existsSync(path.join(root, T1)));
    assert.ok(!fs.existsSync(path.join(root, `${P01}/PROMPT.md`)));
    assert.ok(!read(root, 'docs/15-plan/README.md').includes('built:plan'));
  });
});

describe('the draft command writes nothing', () => {
  it('without an approval, or when the draft changed after it', () => {
    const root = project();
    const before = snapshot(root);
    const none = run(root, 'plan/from-draft.mjs', '.scratch/draft.md');
    assert.equal(none.status, 1);
    assert.match(none.stderr, /missing approval/);
    assert.deepEqual(snapshot(root), before);
    approve(root, `draft draft ${hash(SAMPLE)}`);
    write(root, '.scratch/draft.md', `${SAMPLE}\nOne more line.\n`);
    assert.equal(run(root, 'plan/from-draft.mjs', '.scratch/draft.md').status, 1);
  });

  it('when the draft does not give a sound plan', () => {
    const root = project();
    const bad = SAMPLE.replace('- needs: \n', '- needs: T002\n').replace('- needs:\n', '- needs: T002\n');
    assert.notEqual(bad, SAMPLE);
    write(root, '.scratch/draft.md', bad);
    approve(root, `draft draft ${hash(bad)}`);
    const before = snapshot(root);
    const r = run(root, 'plan/from-draft.mjs', '.scratch/draft.md');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /circle/);
    assert.deepEqual(snapshot(root), before);
  });
});

const P01_DIR = path.posix.dirname(T1);
const emptied = (root, rel, name) => write(root, rel, read(root, rel).replace(new RegExp(`(## ${name}\\n)[\\s\\S]*?(?=\\n## )`), '$1'));

describe('a draft with a heading that is not an item', () => {
  for (const [from, to] of [
    ['#### Task T002 Reservation API', '#### Task T002: Reservation API'],
    ['#### Task T003 Shelf page', '### Task T003 Shelf page'],
    ['### Phase P02 Reminders', '###### phase P02'],
  ]) {
    it(`is refused with its line: ${to}`, () => {
      const root = project();
      const bad = SAMPLE.replace(from, to);
      assert.notEqual(bad, SAMPLE);
      write(root, '.scratch/draft.md', bad);
      approve(root, `draft draft ${hash(bad)}`);
      const before = snapshot(root);
      const r = run(root, 'plan/from-draft.mjs', '.scratch/draft.md');
      assert.equal(r.status, 1, r.stdout + r.stderr);
      assert.ok(r.stderr.includes(`line ${bad.split('\n').indexOf(to) + 1}:`), r.stderr);
      assert.deepEqual(snapshot(root), before);
    });
  }
});

describe('items with IDs of the project', () => {
  it('stand in the built pages, and a feature without a task is reported', () => {
    const root = planned();
    ok(root, 'docs/new.mjs', 'task', 'Extra work', '--phase', 'P01', '--id', 'TSK-9');
    ok(root, 'docs/new.mjs', 'feature', 'Extra thing', '--id', 'FEAT-12');
    refused(root, /feature without a task: FEAT-12/);
    ok(root, 'plan/build.mjs');
    assert.match(read(root, 'docs/15-plan/README.md'), /Progress: 0 of 5 done\.[\s\S]*TSK-9 Extra work/);
    assert.match(read(root, 'docs/15-plan/features/README.md'), /FEAT-12 Extra thing/);
  });

  it('a file or a folder that is not a part of the plan is reported', () => {
    for (const rel of [`${P01_DIR}/notes.md`, 'docs/15-plan/R1-first-release/later.md', 'docs/15-plan/ideas/one.md', 'docs/15-plan/features/loose.md']) {
      const root = planned();
      write(root, rel, '# Notes\n');
      refused(root, /not recognised as a part of the plan/);
    }
  });
});

describe('a phase with a task that cannot start', () => {
  for (const [what, needs, why] of [['a missing task', 'T999', /T999, which does not exist/], ['itself', 'T001', /circle: T001 waits for T001/], ['a later wave', 'T002', /not in an earlier wave/]]) {
    it(`is NOT READY when a task needs ${what}`, () => {
      const root = planned();
      approve(root, 'MASTER-PLAN');
      edit(root, T1, '- needs:', `- needs: ${needs}`);
      ok(root, 'plan/build.mjs');
      const prompt = read(root, `${P01}/PROMPT.md`);
      assert.match(prompt, /^status: NOT READY/m);
      assert.match(prompt, why);
    });
  }
});

describe('the check also refuses', () => {
  it('an emptied start prompt', () => {
    const root = planned();
    write(root, `${P01}/PROMPT.md`, '');
    refused(root, /PROMPT\.md: built page changed by hand/);
  });

  it('a removed built block', () => {
    for (const rel of [`${P01}/README.md`, 'docs/15-plan/README.md', F1, 'docs/15-plan/R1-first-release/README.md', 'docs/15-plan/roles/web.md']) {
      const root = planned();
      write(root, rel, read(root, rel).replace(/<!-- built:plan[\s\S]*?<!-- \/built:plan -->\n?/, ''));
      refused(root, /built page changed by hand/);
    }
  });

  it('two phases that wait for each other through different tasks', () => {
    const root = planned();
    edit(root, `${P01}/T003-shelf-page.md`, '- needs: T001', '- needs: T004');
    refused(root, /phases wait for each other: P01 waits for P02 waits for P01/);
  });

  it('a task whose required sections are empty headings', () => {
    const root = planned();
    emptied(root, T1, 'Steps');
    refused(root, /empty part: ## Steps/);
  });
});
