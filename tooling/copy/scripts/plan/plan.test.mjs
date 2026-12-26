// Tests of the plan commands. They build projects in temporary folders from the tree of the copy, so they run
// here and are not part of a copied project.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { mockPages, unreachedMocks } from './gaps.mjs';
import { hash, loadPlan } from './model.mjs';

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
    edit(root, T1, '## Result', '## Result\n\nBuilt and checked.');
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

const T3 = `${P01}/T003-shelf-page.md`;
const START = 'docs/15-plan/README.md';
const result = (root, rel) => edit(root, rel, '## Result', '## Result\n\nBuilt and checked.');
const finish = (root) => {
  for (const f of [T1, T2, T3]) { edit(root, f, 'status: planned', 'status: done'); result(root, f); }
};
const gitIn = (root) => (...args) => assert.equal(spawnSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args]).status, 0, args.join(' '));

describe('open gaps', () => {
  it('a requirement without a feature is refused and named on the start page', () => {
    const root = planned();
    write(root, 'docs/04-requirements/SRS.md', '# Requirements\n\n| ID | Requirement |\n|---|---|\n| FR-001 | Reserve |\n| FR-002 | Return |\n');
    refused(root, /FR-002: no feature covers this requirement/);
    ok(root, 'plan/build.mjs');
    assert.match(read(root, START), /Requirements without a feature: FR-002\n/);
    assert.match(read(root, F1), /Requirements: \[FR-001\]\(\.\.\/\.\.\/\.\.\/04-requirements\/SRS\.md\)/);
  });

  it('a page on mock data is named while the feature is open, and refused once it is called done', () => {
    const root = planned();
    write(root, 'apps/web/shelf.ts', "import { tools } from './mocks/tools';\nexport const shelf = tools;\n");
    write(root, 'apps/web/shelf.test.ts', "import { one } from './mocks/one';\n");
    ok(root, 'plan/check.mjs');
    ok(root, 'plan/build.mjs');
    assert.match(read(root, START), /Pages on mock data: apps\/web\/shelf\.ts\n/);
    approve(root, 'MASTER-PLAN');
    finish(root);
    refused(root, /apps\/web\/shelf\.ts: still on mock data, but its work is done/);
  });

  it('a feature without a task and a role without a task stand on the start page', () => {
    const root = planned();
    write(root, 'docs/15-plan/MASTER-PLAN.md', read(root, 'docs/15-plan/MASTER-PLAN.md').replace(/^roles:.*$/m, 'roles: data, backend, web, testing'));
    for (const f of [T2, T1, T3]) edit(root, f, 'feature: F001', 'feature:');
    ok(root, 'plan/build.mjs');
    assert.match(read(root, START), /Features without a task: F001 Reserve a tool\n/);
    assert.match(read(root, START), /Roles without a task: testing in R1, /);
  });
});

describe('one plan only', () => {
  it('refuses a second plan file, not a plan of the front end', () => {
    for (const rel of ['ai/PLAN.md', 'TODO.md', 'docs/10-frontend/roadmap.md', 'ai/PROGRESS.json']) {
      const root = planned();
      write(root, 'docs/10-frontend/FRONTEND-PLAN.md', '# Front end\n');
      write(root, '.scratch/ana/plans/PLAN.md', '# Mine\n');
      ok(root, 'plan/check.mjs');
      write(root, rel, '- next\n');
      refused(root, /a second plan/);
    }
  });
});

describe('a part page', () => {
  it('shows how to test the part alone', () => {
    const root = planned();
    ok(root, 'plan/feature.mjs', 'parts', 'F001', 'backend', 'web');
    ok(root, 'plan/build.mjs');
    assert.match(read(root, 'docs/15-plan/features/F001-reserve-a-tool/parts/backend.md'), /## Run and test this part alone\n\n- T002: `npm test` passes\./);
    ok(root, 'docs/check.mjs');
  });

  it('is refused without its test command', () => {
    const root = planned();
    ok(root, 'plan/feature.mjs', 'parts', 'F001', 'backend');
    edit(root, T2, '`npm test` passes.', 'Try it by hand.');
    refused(root, /parts\/backend\.md: T002 has no test command/);
    const none = planned();
    ok(none, 'plan/feature.mjs', 'parts', 'F001', 'mobile');
    refused(none, /parts\/mobile\.md: no test command: the feature has no task for mobile/);
  });
});

describe('the plan of each person', () => {
  const settings = '.claude/settings.local.json';

  it('has its own folder, rules and plan mode path, and keeps what was there', () => {
    const root = project();
    write(root, settings, '{ "model": "x" }\n');
    ok(root, 'plan/person.mjs', 'ana', '--plan', 'Reserve a tool', '--date', '2027-02-10');
    assert.ok(fs.existsSync(path.join(root, '.scratch/ana/plans/2027-02-10-reserve-a-tool.md')));
    assert.ok(fs.statSync(path.join(root, '.scratch/ana/notes')).isDirectory());
    assert.match(read(root, '.scratch/README.md'), /only in your own folder/);
    assert.deepEqual(JSON.parse(read(root, settings)), { model: 'x', plansDirectory: '.scratch/ana/plans' });
    const before = read(root, '.scratch/ana/plans/2027-02-10-reserve-a-tool.md');
    write(root, '.scratch/ana/plans/2027-02-10-reserve-a-tool.md', `${before}Mine.\n`);
    assert.equal(run(root, 'plan/person.mjs', 'ana', '--plan', 'Reserve a tool', '--date', '2027-02-10').status, 1);
    assert.match(read(root, '.scratch/ana/plans/2027-02-10-reserve-a-tool.md'), /Mine\./);
  });

  it('writes nothing for a bad name or settings that cannot be read', () => {
    const root = project();
    for (const name of ['_tmp', '../x', 'Ana Smith']) assert.equal(run(root, 'plan/person.mjs', name).status, 2, name);
    write(root, settings, '{ broken');
    assert.equal(run(root, 'plan/person.mjs', 'ben').status, 1);
    assert.ok(!fs.existsSync(path.join(root, '.scratch/ben')));
    assert.equal(read(root, settings), '{ broken');
  });
});

describe('the rules of a task', () => {
  for (const [what, change, why] of [
    ['is done without a result', (root) => { approve(root, 'MASTER-PLAN'); edit(root, T1, 'status: planned', 'status: done'); }, /T001 is done but ## Result is empty/],
    ['runs without a branch', (root) => { approve(root, 'MASTER-PLAN'); edit(root, T1, 'status: planned', 'status: running'); }, /a running task names its branch/],
    ['has a wave its phase does not describe', (root) => edit(root, T2, 'wave: W02', 'wave: W07'), /wave W07 is not named under Waves/],
    ['has a helper that is no role', (root) => edit(root, T1, '- needs:', '- helpers: wizard\n- needs:'), /wizard is not a role/],
  ]) {
    it(`is refused when it ${what}`, () => {
      const root = planned();
      change(root);
      refused(root, why);
    });
  }

  it('keeps its ID on a working branch', () => {
    const root = planned();
    const git = gitIn(root);
    write(root, `${P01}/T005-pictures/README.md`, read(root, T3).replace('T003', 'T005').replace('shelf.ts', 'pictures.ts'));
    write(root, `${P01}/T005-pictures/img-2.md`, '# A note of the task\n');
    git('init', '-q');
    git('add', '-A');
    git('commit', '-qm', 'base');
    ok(root, 'plan/check.mjs', '--base', 'HEAD');
    fs.renameSync(path.join(root, T3), path.join(root, `${P01}/T009-shelf-page.md`));
    refused(root, /the ID T003 of HEAD is gone/, '--base', 'HEAD');
  });

  it('shows progress by wave, and a helper on the page of its role', () => {
    const root = planned();
    edit(root, T1, '- needs:', '- helpers: testing\n- needs:');
    ok(root, 'plan/build.mjs');
    assert.match(read(root, `${P01}/README.md`), /### W01: 0 of 1 done[\s\S]*### W02: 0 of 2 done/);
    assert.match(read(root, 'docs/15-plan/roles/testing.md'), /Helps with:\n\n- \[T001 /);
    ok(root, 'plan/check.mjs', '--current');
  });
});

const PROMPT = `${P01}/PROMPT.md`;
const gitProject = (root) => {
  const git = gitIn(root);
  git('init', '-q', '-b', 'main');
  git('config', 'core.autocrlf', 'false');
  git('add', '-A');
  git('commit', '-qm', 'base');
  return git;
};

describe('a start prompt says READY only for a complete phase', () => {
  const ready = () => { const root = planned(); approve(root, 'MASTER-PLAN'); return root; };

  it('is READY for the sample once the plan is approved', () => {
    const root = ready();
    ok(root, 'plan/build.mjs');
    assert.match(read(root, PROMPT), /^status: READY/m);
  });

  for (const [what, change] of [
    ['a task without a wave line', (root) => edit(root, T1, '- wave: W01\n', '')],
    ['a feature without its table', (root) => emptied(root, F1, 'What must be finished')],
    ['a task that names a missing feature', (root) => edit(root, T1, 'feature: F001', 'feature: F009')],
    ['a phase page without wave lines', (root) => edit(root, `${P01}/README.md`, '- W01: the parts\n- W02: the join\n', '')],
    ['a task with a role that does not exist', (root) => edit(root, T1, '- role: data', '- role: wizard')],
    ['an open question on a task', (root) => edit(root, 'docs/15-plan/DECISIONS.md', '## Open questions\n', '## Open questions\n\n- open: T001 How long is a reservation?\n')],
    ['an open question on a feature', (root) => edit(root, 'docs/15-plan/DECISIONS.md', '## Open questions\n', '## Open questions\n\n- open: F001 Who may reserve?\n')],
    ['a task file that is not recognised', (root) => write(root, `${P01}/notes.md`, '# Notes\n')],
  ]) {
    it(`is NOT READY with ${what}`, () => {
      const root = ready();
      change(root);
      ok(root, 'plan/build.mjs');
      assert.match(read(root, PROMPT), /^status: NOT READY/m);
    });
  }

  it('reports an open question whose target matches nothing', () => {
    const root = ready();
    edit(root, 'docs/15-plan/DECISIONS.md', '## Open questions\n', '## Open questions\n\n- open: T099 Which one?\n');
    refused(root, /open question for T099, which does not exist/);
  });
});

describe('mock data behind an import', () => {
  const finished = (root) => { approve(root, 'MASTER-PLAN'); finish(root); };

  it('is refused when a file of a finished feature reaches it through another file', () => {
    const root = planned();
    write(root, 'apps/web/shelf.ts', "import { tools } from './shelf-data.service';\nexport const shelf = tools;\n");
    write(root, 'apps/web/shelf-data.service.ts', "import { tools } from './mocks/tools';\nexport { tools };\n");
    ok(root, 'plan/check.mjs');
    finished(root);
    refused(root, /apps\/web\/shelf-data\.service\.ts: still on mock data, but its work is done/);
  });

  it('is followed through an alias of the TypeScript config', () => {
    const root = planned();
    write(root, 'tsconfig.base.json', '{\n  // paths of the libraries\n  "compilerOptions": { "baseUrl": ".", "paths": { "@acme/data": ["libs/data/src/index.ts"], "@acme/x/*": ["libs/x/*"], } }\n}\n');
    write(root, 'apps/web/shelf.ts', "import { tools } from '@acme/data';\n");
    write(root, 'libs/data/src/index.ts', "export { tools } from './mocks/tools';\n");
    finished(root);
    refused(root, /libs\/data\/src\/index\.ts: still on mock data, but its work is done/);
  });

  it('in a file that belongs to no feature is named, and refused once a feature is finished', () => {
    const root = planned();
    write(root, 'libs/web/shelf/src/page.ts', "import { tools } from './mocks/tools';\n");
    assert.match(ok(root, 'plan/check.mjs'), /note: libs\/web\/shelf\/src\/page\.ts is on mock data and no feature reaches it/);
    ok(root, 'plan/build.mjs');
    assert.match(read(root, START), /Mock data that no feature reaches: libs\/web\/shelf\/src\/page\.ts\n/);
    finished(root);
    refused(root, /libs\/web\/shelf\/src\/page\.ts: on mock data and no task lists it/);
  });

  it('is found in every form of import, and only there', () => {
    for (const [name, text, mock] of [
      ['upper', "import { a } from './MockData';\n", true],
      ['split', "const a = await import(\n  './mocks/a'\n);\n", true],
      ['alias', "import { a } from '@/mocks/a';\n", true],
      ['pack', "import mock from 'mock-fs';\n", false],
      ['text', "export const help = \"copy from 'mocks' folder\";\n", false],
      ['word', "import { a } from './mockingbird';\n", false],
    ]) {
      const root = planned();
      write(root, `apps/web/${name}.ts`, text);
      const out = ok(root, 'plan/check.mjs');
      assert.equal(out.includes(`apps/web/${name}.ts is on mock data`), mock, `${name}: ${out}`);
    }
  });
});

describe('--base compares with the common commit', () => {
  it('passes a correct branch after main has moved on', () => {
    const root = planned();
    const git = gitProject(root);
    git('checkout', '-qb', 'feat');
    edit(root, T1, '- needs:', '- helpers: testing\n- needs:');
    git('commit', '-qam', 'work');
    git('checkout', '-q', 'main');
    ok(root, 'docs/new.mjs', 'task', 'Later work', '--phase', 'P01', '--id', 'T005');
    approve(root, 'MASTER-PLAN');
    ok(root, 'plan/build.mjs');
    git('add', '-A');
    git('commit', '-qm', 'main moves on');
    git('checkout', '-q', 'feat');
    ok(root, 'plan/check.mjs', '--base', 'main');
  });

  it('gives no finding for files committed with CRLF', () => {
    const root = planned();
    approve(root, 'MASTER-PLAN');
    ok(root, 'plan/build.mjs');
    for (const f of all(root, 'docs/15-plan/')) write(root, f, read(root, f).replace(/\n/g, '\r\n'));
    gitProject(root);
    ok(root, 'plan/check.mjs', '--base', 'HEAD');
  });
});

describe('a file is a second plan only where a plan would lie', () => {
  it('passes ordinary files and a list of security risks', () => {
    const root = planned();
    for (const rel of ['.vscode/tasks.json', 'apps/web/public/i18n/en/tasks.json', 'libs/shared/progress.json', 'docs/11-security/risks.md']) write(root, rel, '{}\n');
    ok(root, 'plan/check.mjs');
  });
});

describe('roles that the master plan does not name', () => {
  it('are reported as not checked, never as none', () => {
    const root = planned();
    write(root, 'docs/15-plan/MASTER-PLAN.md', `${read(root, 'docs/15-plan/MASTER-PLAN.md').replace(/^roles:.*\n/m, '')}\nroles:\nStandard: none\n`);
    refused(root, /MASTER-PLAN\.md: not checked: MASTER-PLAN\.md names no roles/);
    ok(root, 'plan/build.mjs');
    assert.match(read(root, START), /Roles without a task: not checked: MASTER-PLAN\.md names no roles\n/);
  });

  it('are written by the draft command when the draft names none', () => {
    const root = planned();
    assert.match(read(root, 'docs/15-plan/MASTER-PLAN.md'), /^roles: product, project, .*, outside$/m);
  });
});

/** Runs the draft command on a draft that the owner approved. */
const drafted = (text) => {
  const root = project();
  write(root, '.scratch/draft.md', text);
  approve(root, `draft draft ${hash(text)}`);
  const before = snapshot(root);
  const r = run(root, 'plan/from-draft.mjs', '.scratch/draft.md');
  return { root, r, unchanged: () => assert.deepEqual(snapshot(root), before) };
};

describe('a draft with a mistyped item heading', () => {
  for (const heading of ['#### Tasks T005 Export', '#### T005 Export', '#### **Task T005** Export', '#### 5. Task T005: Export', '**Task T005 Export**', '### `F003` Export']) {
    it(`is refused with its line: ${heading}`, () => {
      const text = SAMPLE.replace('## Round R2', `${heading}\n\n## Round R2`);
      const { r, unchanged } = drafted(text);
      assert.equal(r.status, 1, r.stdout + r.stderr);
      assert.ok(r.stderr.includes(`line ${text.split('\n').indexOf(heading) + 1}:`), r.stderr);
      unchanged();
    });
  }
});

describe('the messages of the draft command', () => {
  it('asks for English item titles by their line', () => {
    const heading = '#### Task T002 \u062D\u062C\u0632';
    const text = SAMPLE.replace('#### Task T002 Reservation API', heading);
    const { r, unchanged } = drafted(text);
    assert.equal(r.status, 1);
    assert.match(r.stderr, new RegExp(`line ${text.split('\n').indexOf(heading) + 1}: item titles are in English`));
    assert.doesNotMatch(r.stderr, /--slug/);
    unchanged();
  });

  it('says who writes the approval line', () => {
    const r = run(project(), 'plan/from-draft.mjs', '.scratch/draft.md');
    assert.match(r.stderr, /the session that got the start prompt from the owner writes this line/);
    assert.match(r.stderr, /the session that planned, or a subagent, never does/);
  });
});

describe('a test command in a code block', () => {
  it('counts and stands on the part page as it was written', () => {
    const root = planned();
    ok(root, 'plan/feature.mjs', 'parts', 'F001', 'backend');
    edit(root, T2, '`npm test` passes.', '```bash\nnpm test\nnpm run e2e\n```');
    ok(root, 'plan/check.mjs');
    ok(root, 'plan/build.mjs');
    assert.match(read(root, 'docs/15-plan/features/F001-reserve-a-tool/parts/backend.md'), /- T002:\n  ```bash\n  npm test\n  npm run e2e\n  ```\n/);
    ok(root, 'docs/check.mjs');
  });
});

describe('the README', () => {
  it('holds a draft that makes a sound plan, and the steps of one task', () => {
    const readme = fs.readFileSync(path.join(HERE, 'README.md'), 'utf8');
    const example = readme.match(/````markdown\n([\s\S]*?)\n````/)?.[1];
    assert.ok(example, 'no draft example');
    const { root, r } = drafted(`${example}\n`);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    ok(root, 'plan/build.mjs');
    ok(root, 'plan/check.mjs', '--current');
    for (const word of ['## First plan', '## Work one task', 'requirements:', '--base', 'new.mjs feature']) assert.ok(readme.includes(word), word);
  });
});

describe('mock data behind the name of a package of the project', () => {
  const withPackage = (spec) => {
    const root = planned();
    write(root, 'libs/shelf/data-mocks/package.json', '{ "name": "@acme/data-mocks" }\n');
    write(root, 'libs/shelf/data-mocks/src/index.ts', 'export const rows = [];\n');
    write(root, 'libs/shelf/api/package.json', '{ "name": "@acme/shelf-api" }\n');
    write(root, 'libs/shelf/api/src/index.ts', "import { rows } from '../../data-mocks/src';\nexport const load = () => rows;\n");
    write(root, 'apps/web/shelf.ts', `import { x } from '${spec}';\nexport default x;\n`);
    return mockPages(loadPlan(root));
  };

  it('is seen when the page imports it, also below the package', () => {
    assert.ok(withPackage('@acme/data-mocks').includes('apps/web/shelf.ts'));
    assert.ok(withPackage('@acme/data-mocks/rows').includes('apps/web/shelf.ts'));
  });

  it('is not seen in a package from outside', () => {
    assert.ok(!withPackage('@other/data-mocks').includes('apps/web/shelf.ts'));
  });

  it('is followed through a package that imports it', () => {
    const root = planned();
    write(root, 'libs/shelf/api/package.json', '{ "name": "@acme/shelf-api" }\n');
    write(root, 'libs/shelf/api/src/index.ts', "import { rows } from './mock-data';\nexport const load = () => rows;\n");
    const task = loadPlan(root).tasks[0];
    edit(root, task.file, '## Files\n', '## Files\n\n- `apps/web/shelf-page.ts`\n');
    write(root, 'apps/web/shelf-page.ts', "import { load } from '@acme/shelf-api';\nexport default load;\n");
    assert.deepEqual(unreachedMocks(loadPlan(root)), []);
  });
});

describe('the texts about approval', () => {
  it('name the same rule in the message, the decisions file and the start page', () => {
    const root = project();
    assert.match(run(root, 'plan/from-draft.mjs', '.scratch/draft.md').stderr, /pasting its start prompt[\s\S]*not on a task branch/);
    assert.match(read(root, 'docs/15-plan/DECISIONS.md'), /Only the owner approves\*\*, by pasting the start prompt/);
    assert.doesNotMatch(read(root, 'docs/15-plan/README.md') + read(root, 'docs/15-plan/DECISIONS.md'), /Only the owner writes an approval/);
  });
});

describe('the headings below a section of a draft', () => {
  // The client report takes only `### ar` under `## For the client`, so a level that is not moved up hides the feature.
  for (const level of ['####', '###']) it(`move up with it; a language written with ${level} is read too`, () => {
    const root = project();
    const client = `\n### For the client\n\nlink: https://test.example.org/shelf\n\n${level} en\nname: Reserve a tool\n`;
    const draft = `${SAMPLE.trimEnd()}\n${client}`.replace('#### Goal\n', '#### Goal\n\n##### Why\n\n');
    write(root, '.scratch/draft.md', draft);
    approve(root, `draft draft ${hash(draft)}`);
    ok(root, 'plan/from-draft.mjs', '.scratch/draft.md');
    const last = all(root, 'docs/15-plan/features/').filter((f) => f.endsWith('/README.md')).map((f) => read(root, f)).find((t) => t.includes('## For the client\n\nlink: https://test'));
    assert.match(last ?? '', /^## For the client\n\nlink: [^\n]+\n\n### en\nname: Reserve a tool$/m);
    assert.match(read(root, `${P01}/README.md`), /^## Goal\n\n### Why$/m);
  });
  it('leave a code block as it stands in the draft', () => {
    const root = project();
    const block = '```sh\n### a\n#### b\n##### c\n###### d\n```';
    const draft = `${SAMPLE.trimEnd()}\n\n### Example\n\n${block}\n\n#### After\n`.replace('##### Purpose\n', `##### Purpose\n\n${block}\n\n`);
    write(root, '.scratch/draft.md', draft);
    approve(root, `draft draft ${hash(draft)}`);
    ok(root, 'plan/from-draft.mjs', '.scratch/draft.md');
    const texts = all(root, 'docs/15-plan/').filter((f) => f.endsWith('.md')).map((f) => read(root, f));
    assert.ok(texts.some((t) => t.includes(`## Purpose\n\n${block}`)), 'the task');
    assert.ok(texts.some((t) => t.includes(`## Example\n\n${block}\n\n### After`)), 'the feature');
  });
});

describe('the start prompt of a draft', () => {
  const at = '.scratch/draft.md';
  const unapproved = () => project();
  const tree = (root) => fs.readdirSync(path.join(root, 'docs'), { recursive: true }).sort().join();

  it('judges like the normal run, and writes nothing', () => {
    const root = unapproved();
    const before = tree(root);
    const normal = run(root, 'plan/from-draft.mjs', at);
    assert.equal(normal.status, 1);
    const r = run(root, 'plan/from-draft.mjs', at, '--prompt');
    assert.equal(tree(root), before);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /If the owner pasted this prompt, write this approval first/);
    assert.match(r.stdout, /a subagent, or the session that made the plan, never writes it/);
    assert.ok(r.stdout.includes(`- approved: draft draft ${hash(SAMPLE)} · by: owner · date: YYYY-MM-DD`));
    // What the prompt names is what the normal run asks for.
    approve(root, `draft draft ${hash(SAMPLE)}`);
    ok(root, 'plan/from-draft.mjs', at);
  });
  it('refuses an empty draft, a draft that is not sound and a name with a space', () => {
    const root = unapproved();
    for (const text of ['', 'just do it\n', '## Round R1 x\n#### Task T001 no phase\n']) {
      fs.writeFileSync(path.join(root, at), text);
      assert.notEqual(run(root, 'plan/from-draft.mjs', at, '--prompt').status, 0, JSON.stringify(text));
    }
    fs.writeFileSync(path.join(root, '.scratch/my draft.md'), '## Round R9 first\n');
    assert.match(run(root, 'plan/from-draft.mjs', '.scratch/my draft.md', '--prompt').stderr, /holds a space/);
    // The printed command is pasted into a shell, so a name that the shell would run is refused.
    fs.writeFileSync(path.join(root, '.scratch/a$(id).md'), SAMPLE);
    const r = run(root, 'plan/from-draft.mjs', '.scratch/a$(id).md', '--prompt');
    assert.equal(r.status, 2, r.stdout);
  });
});

const SKILL = path.resolve(HERE, '../../../claude/project/skills/ak-plan/plan.mjs');
const hook = (plan) => spawnSync(process.execPath, [SKILL, 'hook'], { encoding: 'utf8', input: JSON.stringify({ tool_input: { plan } }) });
/** The sample draft with a text above its first round. */
const above = (text) => SAMPLE.replace('## Round R1', () => `${text}\n\n## Round R1`);
const TABLE = '| ID | Question | Answer | Decided |\n|---|---|---|---|';
const OPEN = {
  'the row that passed before': `${TABLE}\n| Q1 | Who pays for a lost tool? | open | TBC |`,
  'the same without a header': '| Q1 | Who pays for a lost tool? | open | later |',
  'another word order': '| ID | Status | Question |\n|---|---|---|\n| Q1 | open | Who pays for a lost tool? |',
  'another word order without a header': '| Q1 | open | Who pays for a lost tool? |',
  'a second table': `## Questions\n${TABLE}\n| Q1 | Who pays? | the member | a fee |\n\nMore:\n\n${TABLE}\n| Q2 | Who repairs? | | |`,
  'a table without IDs': '| Question | Answer |\n|---|---|\n| Who pays? | pending |',
  'a table without an answer column': '| Question | Asked by |\n|---|---|\n| Who pays? | developer A |',
  'a table with IDs and no answer column': '| ID | Question | Asked by |\n|---|---|---|\n| Q1 | Who pays? | developer A |',
  'upper case': `${TABLE}\n| Q1 | WHO PAYS? | OPEN | OPEN |`,
  'bold': `${TABLE}\n| **Q1** | Who pays? | **open** | a fee |`,
  'backticks': `${TABLE}\n| Q1 | Who pays? | \`TBD\` | a fee |`,
  'open with a remark': `${TABLE}\n| Q1 | Who pays? | open (ask the client) | a fee |`,
  'a question as the answer': `${TABLE}\n| Q1 | Who pays? | the member? | a fee |`,
  'a row without outer pipes': 'Q1 | Who pays? | open | open',
  'a row in a code block': `\`\`\`\n${TABLE}\n| Q1 | Who pays? | open | x |\n\`\`\``,
  'TBD in a sentence': 'Who pays? TBD',
  'lower case': 'The fee is tbd.',
  'dots': 'The fee is T.B.D.',
  'underlined': 'The fee: _TBD_',
  'a line break': 'The fee is still to be\ndecided.',
  'a marker': 'TODO: the fee',
  'an open line': '- open: who pays?',
  'an open line with a star and a capital': '* **Open:** who pays?',
  'an open line in a list of tasks': '- [ ] open: who pays?',
  'an open questions section': '## Open questions\n- Who pays?',
  'a deeper open questions section': '### 3. Open Questions\nNone\n#### Who pays?',
  'an underlined heading': 'Open questions\n--------------\nWho pays?',
  'a bold heading': '**Open questions**\n\nWho pays?',
  'a question outside the table': '- Q1: Who pays for a lost tool?',
  'a questions section without a row': '## Questions\nWe talked about it.',
  'a code block that never ends': '```\nThe fee is TBD.',
  'a symbol as the answer': `${TABLE}\n| Q1 | Who pays? | \u2753 | x |`,
  'an empty entity as the answer': `${TABLE}\n| Q1 | Who pays? | &nbsp; | x |`,
  'an answer that is still needed': `${TABLE}\n| Q1 | Who pays? | needs an answer | x |`,
  'an open point': 'Open point: who pays?',
  'a dash after the words': '- Open question - who pays?',
  'no space after the colon': 'Open question:who pays?',
  'another title': '## Still open\nWho pays?',
  'a title of one word': '## Undecided\nThe fee',
  'an undecided sentence': 'The fee is still undecided.',
  'Windows line ends': '## Open questions\r\n- Who pays?\r\n',
};
const CLOSED = {
  'an answered table': `## Questions\n${TABLE}\n| Q1 | Who pays? | The member | A fee of 5 |`,
  'another word order': '| ID | Status | Question | Answer |\n|---|---|---|---|\n| Q1 | done | Who pays? | the member |',
  'an answered row without a header': '| Q1 | Who pays? | The member | A fee of 5 |',
  'no questions': '## Questions\nNo questions: the client brief settles all.',
  'an empty open questions section': '## Open questions\nNone.',
  'a tick as the answer': `${TABLE}\n| Q1 | Is there a fee? | \u2713 | a fee of 5 |`,
  'a state called open': '| Status | Meaning |\n|---|---|\n| open | the loan runs |',
  'ordinary words': 'The todo list of staff uses open source parts. The shop stays open until nine. Orders of Q3 2027 count.',
  'answers that sound short': `${TABLE}\n| Q1 | Is there a fee? | no | none |\n| Q2 | Which map? | open source tiles | OpenStreetMap |`,
  'numbers of a quarter': '| Quarter | Orders | Returns |\n|---|---|---|\n| Q1 | 20 | - |',
  'a code block and a name': 'The label `TBD` is shown.\n```\n// TODO\n```',
};

describe('an open question in a draft', () => {
  for (const [name, text] of Object.entries(OPEN)) {
    it(`is refused everywhere: ${name}`, () => {
      const root = project();
      const draft = above(text);
      write(root, '.scratch/draft.md', draft);
      approve(root, `draft draft ${hash(draft.replace(/\r\n/g, '\n'))}`);
      const before = snapshot(root);
      for (const extra of [[], ['--prompt']]) {
        const r = run(root, 'plan/from-draft.mjs', '.scratch/draft.md', ...extra);
        assert.equal(r.status, 1, r.stdout + r.stderr);
        assert.match(r.stderr, /(open|## Questions)[\s\S]*Nothing was written/i);
        assert.equal(r.stdout, '');
      }
      assert.deepEqual(snapshot(root), before);
      assert.equal(hook(draft).status, 2);
    });
  }
  for (const [name, text] of Object.entries(CLOSED)) {
    it(`is not seen where nothing is open: ${name}`, () => {
      const root = project();
      write(root, '.scratch/draft.md', above(text));
      ok(root, 'plan/from-draft.mjs', '.scratch/draft.md', '--prompt');
      const h = hook(above(text));
      assert.equal(h.status, 0, h.stderr);
    });
  }
  it('says while it is a draft that the client report needs its languages', () => {
    const root = project();
    const prompt = (line) => {
      write(root, '.scratch/draft.md', SAMPLE.replace('# Plan: Tool shelf\n', `# Plan: Tool shelf\n\n${line}\n`));
      const r = run(root, 'plan/from-draft.mjs', '.scratch/draft.md', '--prompt');
      assert.equal(r.status, 0, r.stderr);
      return r.stderr;
    };
    for (const line of ['', 'languages:', 'client: yes']) assert.match(prompt(line), /in which languages the client gets reports/, line);
    for (const line of ['languages: ar, en', 'client: none']) assert.doesNotMatch(prompt(line), /in which languages/, line);
  });
  it('is found inside an item too', () => {
    const root = project();
    const text = SAMPLE.replace('Store reservations for the tool shelf.', 'Store reservations. Fee: TBD');
    write(root, '.scratch/draft.md', text);
    assert.equal(run(root, 'plan/from-draft.mjs', '.scratch/draft.md', '--prompt').status, 1);
    assert.equal(hook(text).status, 2);
  });
  it('is judged by the same rules in the skill and in the project', async () => {
    const ours = await import('./open-points.mjs');
    const theirs = await import(SKILL);
    for (const text of [...Object.values(OPEN), ...Object.values(CLOSED)]) assert.deepEqual(ours.openPoints(text), theirs.openPoints(text), text);
    // The block is one text in two places, so a change of one alone fails here.
    const block = (file) => fs.readFileSync(file, 'utf8').match(/\/\/ Shared rules: start\n[\s\S]*\/\/ Shared rules: end\n/)?.[0];
    assert.ok(block(SKILL));
    assert.equal(block(path.join(HERE, 'open-points.mjs')), block(SKILL));
  });
});

describe('a text that only looks like a draft', () => {
  const texts = {
    'one feature and one heading': '# Plan: x\n\n## Feature F1 money\n\n### Notes\nPay.\n',
    'the same with a question': '# Plan: x\n\n## Feature F1 money\n\n### Notes\nWho pays? TBD\n',
    'items in the wrong order': '# Plan: x\n\n#### Task T001 a\n\n### Phase P01 b\n\n## Round R1 c\n',
    'a second round whose task has no phase': '# Plan: x\n\n## Round R1 a\n\n### Phase P01 b\n\n#### Task T001 c\n\n## Round R2 d\n\n#### Task T002 e\n',
    'a mistyped item beside a tree': '# Plan: x\n\n## Round R1 a\n\n### Phase P01 b\n\n#### Task T001 c\n\n### Task T002 d\n',
    'items in a code block': '# Plan: x\n\n```\n## Round R1 a\n### Phase P01 b\n#### Task T001 c\n```\n',
  };
  for (const [name, text] of Object.entries(texts)) it(`is refused by the hook: ${name}`, () => assert.equal(hook(text).status, 2));
});

describe('the start prompt leads to the work', () => {
  const promptOf = (root) => ok(root, 'plan/from-draft.mjs', '.scratch/draft.md', '--prompt');
  /** Does what the prompt says, as a new session would: the approval lines, then every printed command. */
  const follow = (root, text) => {
    const lines = text.split('\n').filter((l) => l.startsWith('- approved: ')).join('\n').replaceAll('YYYY-MM-DD', '2027-02-10');
    edit(root, 'docs/15-plan/DECISIONS.md', '## Approvals\n', `## Approvals\n\n${lines}\n`);
    const commands = [...text.matchAll(/node scripts\/(\S+\.mjs)((?: (?:--\w+|"[^"]*"))*)/g)];
    for (const [, script, args] of commands) ok(root, script, ...args.trim().split(' ').filter(Boolean).map((a) => a.replaceAll('"', '')));
    return commands.map((c) => c[1]);
  };

  it('from one paste to a first phase that is READY', () => {
    const root = project();
    const text = promptOf(root);
    assert.deepEqual(follow(root, text), ['plan/from-draft.mjs', 'plan/from-draft.mjs', 'plan/build.mjs', 'plan/check.mjs']);
    assert.ok(text.includes(`${P01}/PROMPT.md`), text);
    assert.match(read(root, `${P01}/PROMPT.md`), /status: READY/);
    // The approval came from the owner on the branch of the plan; a comparison with a base would refuse it.
    assert.doesNotMatch(text, /check\.mjs[^\n]*--base/);
  });
  it('names the plan and its version, the branch, and what it does not approve', () => {
    const text = promptOf(project());
    assert.match(text, /approval of this draft and of the MASTER-PLAN[^\n]*"Tool shelf", version 0\.1/);
    assert.match(text, /no approval of a gate, a release, a merge or money/);
    assert.match(text, /^- approved: MASTER-PLAN · by: owner · date: YYYY-MM-DD$/m);
    assert.match(text, /new branch[\s\S]*commit[\s\S]*Do not push/i);
    // Without the draft in Git, a reviewer cannot compare the plan with what the owner approved.
    assert.match(text, /commit docs\/ and the draft "\.scratch\/draft\.md", unchanged,/);
  });
  it('takes the version that a changed draft names, for the prompt and for the plan', () => {
    for (const line of ['Version: 0.2', 'Draft version: 0.2 (one text more)']) {
      const root = project();
      const draft = '.scratch/draft.md';
      fs.writeFileSync(path.join(root, draft), read(root, draft).replace(/^(# .+)$/m, `$1\n\n${line}`));
      const text = promptOf(root);
      assert.match(text, /"Tool shelf", version 0\.2\./);
      follow(root, text);
      assert.match(read(root, 'docs/15-plan/MASTER-PLAN.md'), /^status: draft · version: 0\.2 · /m);
    }
  });
  it('says so when a version line is written in a way that it does not read', () => {
    const noted = (line) => {
      const root = project();
      const draft = '.scratch/draft.md';
      fs.writeFileSync(path.join(root, draft), read(root, draft).replace(/^(# .+)$/m, `$1\n\n${line}`));
      const r = run(root, 'plan/from-draft.mjs', draft, '--prompt');
      assert.equal(r.status, 0, r.stderr);
      return /note: [^\n]*"Version: 0\.2"/.test(r.stderr);
    };
    for (const line of ['**Version:** 0.2', '- Version: 0.2', 'Version: v0.2', 'Version 0.2', '| Version | 0.2 |']) assert.ok(noted(line), line);
    for (const line of ['Version: 0.2', 'The version of the browser does not matter.']) assert.ok(!noted(line), line);
  });
  it('says so when the languages are names and not the two letters that the report reads', () => {
    const noted = (line) => {
      const root = project();
      const draft = '.scratch/draft.md';
      const bare = read(root, draft).replace(/^(languages|client):.*\n/gm, '');
      fs.writeFileSync(path.join(root, draft), bare.replace(/^(# .+)$/m, `$1\n\n${line}`));
      const r = run(root, 'plan/from-draft.mjs', draft, '--prompt');
      assert.equal(r.status, 0, r.stderr);
      return /note: [^\n]*languages: ar, en/.test(r.stderr);
    };
    for (const line of ['languages: Arabic, English', 'languages: ar, English', 'languages: ,']) assert.ok(noted(line), line);
    for (const line of ['languages: ar, en', 'languages: AR', 'client: none']) assert.ok(!noted(line), line);
  });
  it('does not ask again for a master plan that is approved, and names the next open phase', () => {
    const root = planned();
    approve(root, 'MASTER-PLAN');
    for (const t of loadPlan(root).tasks.filter((x) => x.phase === 'P01')) {
      edit(root, t.file, 'status: planned', 'status: done');
      edit(root, t.file, '## Result', '## Result\n\nBuilt and checked.');
    }
    const text = promptOf(root);
    assert.doesNotMatch(text, /- approved: MASTER-PLAN/);
    assert.match(text, /P02-reminders\/PROMPT\.md/);
  });
  it('tells the session that planned what would still stop the first phase', () => {
    const root = project();
    write(root, '.scratch/draft.md', SAMPLE.replace('- owner: developer A\n', '- owner:\n'));
    const r = run(root, 'plan/from-draft.mjs', '.scratch/draft.md', '--prompt');
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stderr, /T001 is not complete: owner/);
  });
});

describe('a draft of features alone', () => {
  const feature = '# Plan: Tool shelf\n\n## Feature F009 Late fees\n\nrequirements: FR-001\n\n### In plain words\nA member pays for a late tool.\n';
  const table = SAMPLE.slice(SAMPLE.indexOf('### What must be finished'));
  const drafts = { 'with its table': `${feature}\n${table}`, 'without its table': feature, 'without its words': `# Plan: x\n\n## Feature F009 Late fees\n\n${table}` };
  for (const [name, text] of Object.entries(drafts)) {
    it(`is refused by the hook only when the command refuses it too: ${name}`, () => {
      const root = planned();
      write(root, '.scratch/more.md', text);
      const r = run(root, 'plan/from-draft.mjs', '.scratch/more.md', '--prompt');
      assert.equal(r.status, 1);
      // Only the project knows whether a task covers the feature, so the hook lets that one pass.
      if (name === 'with its table') { assert.match(r.stderr, /^[^\n]*feature without a task: F009\nThe draft/); assert.equal(hook(text).status, 0); }
      else assert.equal(hook(text).status, 2);
    });
  }
});

describe('what the feature pages say', () => {
  it('speaks about tasks and never calls a feature done', () => {
    const root = planned();
    approve(root, 'MASTER-PLAN');
    for (const f of [T1, T2, `${P01}/T003-shelf-page.md`]) { edit(root, f, 'status: planned', 'status: done'); edit(root, f, '##  Result'.replace('  ', ' '), '## Result\n\nBuilt.'); }
    ok(root, 'plan/build.mjs');
    const list = read(root, 'docs/15-plan/features/README.md');
    assert.match(list, /\| all 3 tasks done \|/);
    assert.doesNotMatch(list, /\| done \|/);
    assert.match(read(root, F1), /## Progress\n\nall 3 tasks done\./);
    assert.doesNotMatch(read(root, F1), /: done \(/);
  });
});

describe('what waits for the owner', () => {
  const owner = (root) => read(root, START).match(/### Waiting for the owner\n\n([\s\S]*?)\n\n### Open gaps/)[1];
  const table = (...rows) => `# Status\n\n## Waiting for the owner\n\n| # | Step | Why it waits |\n|---|---|---|\n${rows.join('\n')}\n\n## Progress\n`;

  it('stands on the start page, and a changed table makes the page out of date', () => {
    const root = planned();
    assert.match(owner(root), /^- unknown: STATUS\.md has no section/);
    write(root, 'STATUS.md', table('| 1 | [[FILL: first decision]] | |'));
    refused(root, /README\.md: out of date/, '--current');
    ok(root, 'plan/build.mjs');
    assert.equal(owner(root), '- unknown: the table in STATUS.md is not filled in yet');
    write(root, 'STATUS.md', table('| 1 | Read [the design](docs/07-data/DATA-MODEL.md) <!-- built:plan --> | The API \\| web wait |'));
    ok(root, 'plan/build.mjs');
    assert.equal(owner(root), '- Read the design (docs/07-data/DATA-MODEL.md) &lt;!-- built:plan --> (The API \\| web wait)');
    ok(root, 'plan/check.mjs', '--current');
    write(root, 'STATUS.md', table());
    refused(root, /README\.md: out of date/, '--current');
    ok(root, 'plan/build.mjs');
    assert.equal(owner(root), '- nothing');
  });

  it('says "nothing" only for a table it understands and that has no row', () => {
    const root = planned();
    const built = (body) => {
      write(root, 'STATUS.md', `# Status\n\n## Waiting for the owner\n\n${body}\n\n## Progress\n`);
      ok(root, 'plan/build.mjs');
      return owner(root);
    };
    const head = '| # | Step | Why it waits |\n|---|---|---|';
    const both = '- Approve the design (The API waits)\n- Buy the domain';
    // The forms a table may take: no outer pipes, and rows that are indented.
    assert.equal(built('# | Step | Why it waits\n---|---|---\n1 | Approve the design | The API waits\n2 | Buy the domain |'), both);
    assert.equal(built(`  ${head.replace('\n', '\n  ')}\n  | 1 | Approve the design | The API waits |\n    2 | Buy the domain | |`), both);
    assert.equal(built(`${head}\n<!-- add a row for each step -->`), '- nothing');
    for (const [body, reason] of [
      ['', /no table/],
      ['Approve the design.', /no table/],
      ['| # | Step | Why it waits |\n| 1 | Approve the design | |', /no table/],
      ['| Item | Owner |\n|---|---|\n| Approve the design | me |', /no table/],
      [`${head}\n- Approve the design`, /not a row/],
      [`${head}\n| 1 | | The API waits |`, /not a row/],
    ]) {
      const out = built(body);
      assert.match(out, /^- unknown: /, `${body} gave ${out}`);
      assert.match(out, reason);
    }
    assert.match(built(`${head}\n| 1 | Buy the domain | |\nAlso sign the contract.`), /^- Buy the domain\n- unknown: .*not a row/);
  });
});

describe('the page of the plan commands', () => {
  it('holds every command in its one table', () => {
    const lines = fs.readFileSync(path.join(HERE, 'README.md'), 'utf8').split('\n');
    let end = lines.indexOf('|---|---|') + 1;
    while (lines[end].startsWith('|')) end++;
    assert.deepEqual(lines.slice(end).filter((l) => /^\| `node /.test(l)), []);
  });
});
