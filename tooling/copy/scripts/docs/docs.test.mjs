// Tests of the document tree and its commands. They build projects in temporary folders from ../../tree,
// so they run where the tree is; they are not part of a copied project.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TREE = path.resolve(HERE, '../../tree');
const table = JSON.parse(fs.readFileSync(path.join(HERE, 'kinds.json'), 'utf8'));
const made = [];
after(() => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });

const temp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'doc-tree-')); made.push(d); return d; };
const script = (name, args, cwd) => spawnSync(process.execPath, [path.join(HERE, name), ...args], { cwd, encoding: 'utf8' });
const write = (root, rel, text) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const all = (root, rel = '') => fs.readdirSync(path.join(root, rel), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? all(root, `${rel}${e.name}/`) : [`${rel}${e.name}`]));
const snapshot = (root) => Object.fromEntries(all(root).map((f) => [f, read(root, f)]));

// As in a copied project: the script lies in scripts/docs/ and is run from the root, without --root.
const inCopy = (root, name, ...args) => spawnSync(process.execPath, [path.join('scripts/docs', name), ...args], { cwd: root, encoding: 'utf8' });
const ok = (root, name, ...args) => {
  const r = inCopy(root, name, ...args);
  assert.equal(r.status, 0, `${name} ${args.join(' ')}: ${r.stderr}${r.stdout}`);
  return r.stdout;
};

/** A project as it is on the first day: the tree and the scripts. */
function project() {
  const root = temp();
  const placed = script('place-tree.mjs', ['--from', TREE, '--root', root], root);
  assert.equal(placed.status, 0, placed.stderr);
  for (const f of fs.readdirSync(HERE).filter((f) => !f.endsWith('.test.mjs'))) write(root, `scripts/docs/${f}`, fs.readFileSync(path.join(HERE, f)));
  return root;
}

/** Creates one of each kind, in the order a project would. */
function oneOfEach(root) {
  for (const [name, kind] of Object.entries(table.kinds)) {
    if (kind.command === 'document' && !kind.id) ok(root, 'new.mjs', 'document', name, '--date', '2027-02-10');
  }
  ok(root, 'new.mjs', 'adr', 'The database refuses overlapping items');
  ok(root, 'new.mjs', 'round', 'First release');
  ok(root, 'new.mjs', 'phase', 'Shelf');
  ok(root, 'new.mjs', 'feature', 'Reserve a tool', '--req', 'FR-001');
  ok(root, 'new.mjs', 'task', 'Reserve a tool API', '--feature', 'F001', '--req', 'FR-001');
  ok(root, 'new.mjs', 'module', 'Lending');
  ok(root, 'new.mjs', 'page', 'Tool shelf', '--app', 'web', '--req', 'FR-001');
  ok(root, 'new.mjs', 'document', 'runbook', 'Restore the database');
  ok(root, 'new.mjs', 'document', 'problem', 'Reminders sent twice');
}

describe('the tree', () => {
  it('has a README in every folder that a person would choose', () => {
    const folders = new Set(all(TREE).flatMap((f) => { const p = f.split('/'); return p.slice(1).map((_, i) => p.slice(0, i + 1).join('/')); }));
    // Only the parents of such a folder and the sample folder need none.
    const without = [...folders].filter((d) => !fs.existsSync(path.join(TREE, d, 'README.md')));
    assert.deepEqual(without.sort(), ['.agents', '.github', 'docs/standards', 'docs/standards/templates/samples']);
  });

  it('holds every template that the kinds table names, and every numbered docs folder', () => {
    for (const [name, kind] of Object.entries(table.kinds)) {
      for (const t of [kind.template, ...(kind.extra ?? []).map((e) => e.template)]) {
        const file = `docs/standards/templates/${t.includes('.') ? t : `${t}.md`}`;
        assert.ok(fs.existsSync(path.join(TREE, file)), `${name}: ${file}`);
      }
    }
    for (const d of table.docsFolders.filter((d) => d !== 'standards')) assert.ok(fs.existsSync(path.join(TREE, 'docs', d, 'README.md')), d);
  });

  // Which sections of the standard stand under which heading of the template. "header" is the block above the first
  // heading. A changed template or standard changes this table too, so that somebody looks at both.
  const PLACES = {
    'client-file': { standard: '01-client-file', places: {
      header: '1', '0. Decision brief': '', '1. One-page summary': '2', '2. Goals': '3', '3. Who uses it': '4', '4. Look and feel': '5', '5. Features': '6', '6. Trust': '7',
      '7. What if': '8, 9', '8. Ownership and way of work': '10, 11', '9. Timeline and running costs': '12, 13', '10. Options, needs, scope and warranty': '14, 15, 16', '11. Acceptance summary': '17', 'Sign-off': '18' } },
    brs: { standard: '02-brs', places: {
      header: '1', '0. Decision brief': '0', '1. Business context': '2', '2. Stakeholders': '3', '3. Scope': '4', '4. Today and tomorrow': '5', '5. Business rules': '6',
      '6. Business data, constraints, assumptions': '7, 8, 9', '7. Risks and law': '10, 11', '8. Measures and glossary': '12, and the glossary of section 13', 'Sign-off': '13' } },
    prd: { standard: '03-prd', places: {
      header: '1', '0. Decision brief': '0', '1. Summary and goals served': '2, 3', '2. Users and journeys': '4, 5, 6', '3. Features': '7', '4. Platforms, structure and roles': '8, 9, 10',
      '5. Experience, content and messages': '11, 12, 13', '6. Release, left out, open points': '14, 15, 16, 17, 18', 'Sign-off': '19' } },
    srs: { standard: '04-srs', places: {
      header: '', '0. Decision brief': '0', '1. Introduction and description': '1, 2', '2. Functional requirements': '3', '3. Data and interfaces': '4, 5', '4. Quality, security, privacy': '6, 7, 8',
      '5. Accessibility, languages, operation': '9, 10, 11', '6. Acceptance and errors': '12', '7. Trace': '13', 'Sign-off': '14' } },
    trd: { standard: '05-trd', places: {
      header: '1', '0. Decision brief': '0', '1. Quality goals': '2', '2. Context and strategy': '3, 4', '3. Building blocks and runtime': '5, 6, 9, 10', '4. Data and API': '7, 8, 11',
      '5. Security, performance, reliability, watching': '12, 13, 14, 15', '6. Testing, delivery, versions': '16, 17, 19', '7. Risks, debt and trace': '18, 20, and the trace of section 21', 'Sign-off': '21' } },
  };
  /** The headings of a template in their order, each with the sections that its line names. */
  const placesOf = (text) => text.split(/^## /m).map((part, i) => {
    const line = i ? /^From the standard: sections? (.+)\.$/m.exec(part) : /The header above is section (\d+) of the standard\./.exec(part);
    return [i ? part.split('\n')[0] : 'header', line?.[1] ?? ''];
  });
  const templateText = (name) => read(TREE, `docs/standards/templates/${name}.md`);
  const standardText = (name) => fs.readFileSync(path.resolve(HERE, '../../../../docs/standards', `${name}.md`), 'utf8');

  it('gives every section of a standard a place under the right heading of its template', () => {
    for (const [template, { standard, places }] of Object.entries(PLACES)) {
      assert.deepEqual(placesOf(templateText(template)), Object.entries(places), template);
      const rows = standardText(standard).split(/^## /m).find((part) => part.startsWith('2. '));
      const wanted = [...rows.matchAll(/^\| (\d+) \|/gm)].map((m) => Number(m[1]));
      const whole = Object.values(places).flatMap((p) => p.replace(/, and the .*/, '').split(', ').filter(Boolean).map(Number));
      assert.ok(wanted.length > 10, standard);
      assert.deepEqual(whole.sort((x, y) => x - y), wanted, template);
    }
    assert.match(templateText('srs'), /^\| ID \| Requirement \| From \| Priority \| Check \|$/m);
  });

  it('must fail on a template with a lost heading, a lost line or two swapped lines', () => {
    const { places } = PLACES.brs;
    const brs = templateText('brs');
    const broken = {
      'a lost heading': brs.replace('## 5. Business rules\n', ''),
      'a lost line': brs.replace('From the standard: section 6.\n', ''),
      'swapped lines': brs.replace('section 6.', 'section X.').replace('section 5.', 'section 6.').replace('section X.', 'section 5.'),
    };
    for (const [label, text] of Object.entries(broken)) assert.notDeepEqual(placesOf(text), Object.entries(places), label);
  });

  it('gives every part of the ADR standard a place in its template, in the same order', () => {
    // The matrix has no heading of its own: it stands under the options and only for more than two of them.
    const marks = {
      Title: '# {{ID}}: {{TITLE}}', 'Status, date, deciders, related': 'Status: proposed · Date: {{DATE}}\nDeciders: project owner (decides) · Related: {{REQ}}\nTrigger: ', Context: '## Context and problem',
      Drivers: '## Decision drivers\n\n| Driver | From | Weight |', Options: '## Considered options', 'Matrix (more than two serious options)': 'More than two serious options: add the matrix',
      Decision: '## Decision\n', Consequences: '## Consequences\n\n- Good:\n- Bad:\n- Cost of undoing it:\n- Not solved:', Guard: '## Guard', 'Look again': '## Look again',
    };
    const parts = standardText('06-adr').split(/^## /m).find((part) => part.startsWith('3. '));
    assert.deepEqual([...parts.matchAll(/^\| ([^|]+) \|/gm)].map((m) => m[1]).filter((name) => name !== 'Part'), Object.keys(marks));
    const missing = (text) => { let at = -1; return Object.entries(marks).filter(([, mark]) => { const next = text.indexOf(mark, at + 1); if (next < 0) return true; at = next; return false; }).map(([name]) => name); };
    const adr = templateText('adr');
    assert.deepEqual(missing(adr), []);
    assert.deepEqual(missing(adr.replace('## Guard\n', '')), ['Guard']);
    assert.deepEqual(missing(adr.replace('| Driver | From | Weight |\n', '')), ['Drivers']);
  });

  it('is placed beside the files a project already has', () => {
    const root = temp();
    write(root, 'docs/notes-of-the-project.md', 'kept');
    write(root, '.gitignore', 'kept');
    const r = script('place-tree.mjs', ['--from', TREE, '--root', root], root);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(read(root, 'docs/notes-of-the-project.md'), 'kept');
    assert.ok(fs.existsSync(path.join(root, 'docs/README.md')));
  });

  it('writes nothing with --preview', () => {
    const root = temp();
    const r = script('place-tree.mjs', ['--from', TREE, '--root', root, '--preview'], root);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /would write docs\/README\.md/);
    assert.deepEqual(fs.readdirSync(root), []);
  });

  it('must fail on a clash: lists every one, overwrites nothing, writes nothing', () => {
    const root = temp();
    write(root, 'docs/README.md', 'mine');
    write(root, 'design/readme.md', 'mine too');
    write(root, 'scripts', 'a file where a folder is needed');
    const r = script('place-tree.mjs', ['--from', TREE, '--root', root], root);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /docs\/README\.md already exists/);
    assert.match(r.stderr, /design\/readme\.md already exists/);
    assert.match(r.stderr, /scripts already exists/);
    assert.deepEqual(snapshot(root), { 'design/readme.md': 'mine too', 'docs/README.md': 'mine', scripts: 'a file where a folder is needed' });
  });
});

describe('the commands', () => {
  it('create one of each kind in its place, with an ID and an index line', () => {
    const root = project();
    oneOfEach(root);
    const expected = [
      'docs/02-business/BRS.md', 'docs/15-plan/MASTER-PLAN.md', 'docs/06-architecture/adr/ADR-0001-the-database-refuses-overlapping-items.md',
      'docs/15-plan/R1-first-release/README.md', 'docs/15-plan/R1-first-release/P01-shelf/README.md',
      'docs/15-plan/R1-first-release/P01-shelf/T001-reserve-a-tool-api.md', 'docs/15-plan/features/F001-reserve-a-tool/README.md',
      'libs/domain/lending/README.md',
      'docs/09-design/pages/WEB-01-01-tool-shelf.md', 'apps/web/pages/tool-shelf.test.ts',
      'docs/13-operations/runbooks/RB-01-restore-the-database.md', 'docs/13-operations/problems/PRB-001-reminders-sent-twice.md',
    ];
    for (const f of expected) assert.ok(fs.existsSync(path.join(root, f)), f);
    const index = read(root, 'docs/README.md');
    assert.ok(index.includes('| BRS <!-- brs --> | [BRS.md](02-business/BRS.md) | draft |'), index);
    assert.ok(index.includes('<!-- adr --> | [ADR](06-architecture/adr/README.md) | started |'), index);
    assert.ok(read(root, 'docs/15-plan/README.md').includes('- [T001 Reserve a tool API](R1-first-release/P01-shelf/T001-reserve-a-tool-api.md) (P01)'));
    assert.ok(read(root, 'libs/domain/README.md').includes('- [MOD-01 Lending](lending/README.md)'));
    assert.match(read(root, 'docs/15-plan/R1-first-release/P01-shelf/T001-reserve-a-tool-api.md'), /- requirements: FR-001\n/);
    assert.doesNotMatch(expected.map((f) => read(root, f)).join(''), /\{\{/);
  });

  it('gives the next ID, and accepts an ID the project already has', () => {
    const root = project();
    ok(root, 'new.mjs', 'adr', 'First');
    ok(root, 'new.mjs', 'adr', 'Old one', '--id', 'ADR-0041');
    ok(root, 'new.mjs', 'adr', 'After it');
    assert.ok(fs.existsSync(path.join(root, 'docs/06-architecture/adr/ADR-0042-after-it.md')));
    ok(root, 'new.mjs', 'module', 'Catalog', '--id', 'CAT-7');
    assert.ok(read(root, 'libs/domain/README.md').includes('[CAT-7 Catalog]'));
    const taken = inCopy(root, 'new.mjs', 'adr', 'Again', '--id', 'ADR-0041');
    assert.equal(taken.status, 1);
    assert.match(taken.stderr, /ADR-0041 is used/);
  });

  it('writes the document alone for a module, and names the skill that has its shape', () => {
    const root = project();
    assert.match(ok(root, 'new.mjs', 'module', 'Lending'), /ak-backend/);
    assert.deepEqual(fs.readdirSync(path.join(root, 'libs/domain/lending')), ['README.md']);
  });

  it('writes nothing with --preview', () => {
    const root = project();
    const before = snapshot(root);
    for (const args of [['document', 'brs'], ['module', 'Lending'], ['round', 'One']]) assert.match(ok(root, 'new.mjs', ...args, '--preview'), /would write/);
    assert.deepEqual(snapshot(root), before);
  });

  it('must fail on a clash with an existing file: lists all, changes nothing', () => {
    const root = project();
    write(root, 'docs/09-design/pages/web-01-01-tools.md', 'mine');
    write(root, 'apps/web/pages/tools.test.ts', 'mine');
    write(root, 'libs/domain/lending/readme.md', 'mine');
    write(root, 'docs/02-business/BRS.md', 'mine');
    const before = snapshot(root);
    const page = inCopy(root, 'new.mjs', 'page', 'Tools');
    assert.equal(page.status, 1);
    assert.match(page.stderr, /01-tools\.md: .*web-01-01-tools\.md already exists/);
    assert.match(page.stderr, /tools\.test\.ts already exists/);
    const module = inCopy(root, 'new.mjs', 'module', 'Lending');
    assert.equal(module.status, 1);
    assert.match(module.stderr, /README\.md: .*readme\.md already exists/);
    const brs = inCopy(root, 'new.mjs', 'document', 'brs');
    assert.equal(brs.status, 1);
    assert.match(brs.stderr, /BRS\.md already exists/);
    assert.deepEqual(snapshot(root), before);
  });

  it('refuses before writing when an index has lost its mark, and when the parent is not clear', () => {
    const root = project();
    write(root, 'docs/06-architecture/adr/README.md', '# Decisions\n');
    const before = snapshot(root);
    assert.equal(inCopy(root, 'new.mjs', 'adr', 'Lost').status, 1);
    assert.equal(inCopy(root, 'new.mjs', 'phase', 'No round').status, 1);
    assert.deepEqual(snapshot(root), before);
    ok(root, 'new.mjs', 'round', 'One');
    ok(root, 'new.mjs', 'round', 'Two');
    assert.match(inCopy(root, 'new.mjs', 'phase', 'Which').stderr, /--round/);
    ok(root, 'new.mjs', 'phase', 'Here', '--round', 'R2');
    assert.ok(fs.existsSync(path.join(root, 'docs/15-plan/R2-two/P01-here/README.md')));
  });

  it('answers a wrong call with exit code 2', () => {
    const root = project();
    for (const args of [[], ['nothing', 'x'], ['document', 'adr', 'x'], ['adr'], ['task', 'x', '--what']]) assert.equal(inCopy(root, 'new.mjs', ...args).status, 2, args.join(' '));
    assert.equal(inCopy(root, 'new.mjs', 'adr', '\u0639\u0646\u0648\u0627\u0646').status, 2);
  });
});

/** Runs the checks in a project; returns the exit code and the findings. */
const check = (root, ...args) => {
  const r = inCopy(root, 'check.mjs', ...args);
  return { status: r.status, found: r.stderr.trim().split('\n').filter(Boolean), out: r.stdout };
};
const git = (root, ...args) => assert.equal(spawnSync('git', ['-C', root, ...args], { env: { ...process.env, GIT_DIR: path.join(root, '.git'), GIT_WORK_TREE: root } }).status, 0);

describe('the checks', () => {
  it('pass on a new project, and on one with one of each kind, without a manual edit', () => {
    const root = project();
    const first = check(root);
    assert.equal(first.status, 0, first.found.join('\n'));
    oneOfEach(root);
    const after = check(root);
    assert.equal(after.status, 0, after.found.join('\n'));
    assert.match(after.out, /"checks":6,"findings":0/);
  });

  it('must fail on a document in the wrong place', () => {
    const root = project();
    for (const f of ['BRS.md', 'docs/notes.md', 'docs/99-mine/a.md', 'apps/api/design.md', 'libs/plan.docx', 'docs/13-operations/ADR-0002-x.md', 'docs/03-product/BRS.md']) write(root, f, 'x\n');
    const { status, found } = check(root, '--only', 'place');
    assert.equal(status, 1);
    for (const f of ['BRS.md', 'docs/notes.md', 'docs/99-mine/a.md', 'apps/api/design.md', 'libs/plan.docx', 'docs/13-operations/ADR-0002-x.md', 'docs/03-product/BRS.md']) {
      assert.ok(found.some((l) => l.startsWith(`place: ${f}:`)), `${f}\n${found.join('\n')}`);
    }
  });

  it('must fail on a document that the index does not lead to', () => {
    const root = project();
    ok(root, 'new.mjs', 'adr', 'Listed');
    assert.equal(check(root).status, 0);
    write(root, 'docs/06-architecture/adr/ADR-0002-copied-by-hand.md', '# x\n');
    write(root, 'libs/domain/by-hand/README.md', '# x\n');
    // A link from another document does not put a file into the index.
    fs.appendFileSync(path.join(root, 'docs/06-architecture/adr/ADR-0001-listed.md'), '\n[see](ADR-0002-copied-by-hand.md)\n');
    const { status, found } = check(root, '--only', 'index');
    assert.equal(status, 1);
    assert.equal(found.length, 2, found.join('\n'));
    assert.match(found[0], /index: docs\/06-architecture\/adr\/ADR-0002/);
    assert.match(found[1], /index: libs\/domain\/by-hand\/README\.md/);
  });

  it('accepts the agent files of docs/ without an index entry, and only those two', () => {
    const root = project();
    write(root, 'docs/AGENTS.md', '# x\n');
    write(root, 'docs/CLAUDE.md', '# x\n');
    assert.deepEqual(check(root, '--only', 'place,index').found, []);
    write(root, 'docs/02-business/AGENTS.md', '# x\n');
    assert.equal(check(root, '--only', 'place,index').found.length, 1);
  });

  it('must fail on a dead link and a dead anchor, and leaves web links and code alone', () => {
    const root = project();
    write(root, 'docs/02-business/README.md', '[a](gone.md) [b](../README.md#no-such) [c](../../../x.md) [d](../../private/x.md)\n[e](https://example.org) `[f](y.md)` [g](../README.md#reading-paths)\n```\n[h](z.md)\n```\n');
    write(root, 'private/x.md', 'x');
    const { status, found } = check(root, '--only', 'links');
    assert.equal(status, 1);
    assert.equal(found.length, 4, found.join('\n'));
  });

  it('must fail on documents in a served folder or a container image, and on private papers in Git', () => {
    const root = project();
    write(root, 'apps/web/public/contract.pdf', 'x');
    write(root, 'apps/web/public/logo.svg', 'x');
    fs.symlinkSync(path.join(root, 'docs'), path.join(root, 'apps/web/public/help'));
    write(root, 'infra/docker/api.Dockerfile', 'FROM node:24.0.0\nCOPY . .\nCOPY docs/ /srv/docs\nCOPY --from=build /app /app\n');
    write(root, '.dockerignore', 'docs\n');
    git(root, 'init', '-q');
    write(root, 'private/notes.md', 'x');
    git(root, 'add', '-f', 'private/notes.md');
    const { status, found } = check(root, '--only', 'served,private');
    assert.equal(status, 1);
    const text = found.join('\n');
    assert.match(text, /contract\.pdf: a document lies in a served folder/);
    assert.match(text, /public\/help: a served link/);
    assert.match(text, /copies the whole project, .* leave out: private/);
    assert.match(text, /copies documents into the image: docs\//);
    assert.match(text, /private\/notes\.md: a private paper is kept by Git/);
    assert.equal(found.length, 5, text);
    write(root, '.dockerignore', 'docs\nprivate/\n');
    write(root, 'infra/docker/api.Dockerfile', 'COPY . .\n');
    assert.doesNotMatch(check(root, '--only', 'served').found.join('\n'), /Dockerfile/);
  });

  it('must fail on a reference to the history of the template', () => {
    const root = project();
    write(root, 'scripts/hook.sh', '# see ai/waves/plan.md\n');
    write(root, 'docs/00-ak-core/README.md', 'Decided in D-RD-001.\n');
    const { status, found } = check(root, '--only', 'history');
    assert.equal(status, 1);
    assert.equal(found.length, 2, found.join('\n'));
  });

  it('passes a reference to the history below a folder that the table exempts', () => {
    const root = project();
    const kinds = JSON.parse(fs.readFileSync(path.join(root, 'scripts/docs/kinds.json'), 'utf8'));
    kinds.historyExempt.push('docs/00-ak-core/decisions/');
    write(root, 'scripts/docs/kinds.json', JSON.stringify(kinds));
    write(root, 'docs/00-ak-core/decisions/record.md', 'Decided in D-RD-001.\n');
    const { status, found } = check(root, '--only', 'history');
    assert.equal(status, 0, found.join('\n'));
  });

  it('answers a folder that is not a project with exit code 2', () => {
    const root = project();
    assert.equal(check(root, '--only', 'nothing').status, 2);
    assert.equal(script('check.mjs', ['--root', temp()], root).status, 2);
  });
});

describe('trace and find', () => {
  const srs = '# SRS\n\n## 3. Functional requirements\n\n| ID | Requirement |\n|---|---|\n| FR-001 | reserve |\n| FR-002 | refuse |\n| GOAL-7 | an ID the project already had |\n| ACC-01 | proves FR-001 |\n\n## 4. Data\n\n```markdown example\n| FR-900 | a sample |\n```\n';

  it('follows a requirement to its page, task and test, and lists those without', () => {
    const root = project();
    oneOfEach(root);
    write(root, 'docs/04-requirements/SRS.md', srs);
    write(root, 'libs/domain/lending/tests/reserve.test.ts', "test('ACC-01 reserves', () => {});\ntest.todo('FR-002');\ntest('FR-0020', () => {});\n");
    const r = inCopy(root, 'trace.mjs', '--json');
    assert.equal(r.status, 0, r.stderr);
    const { requirements, without } = JSON.parse(r.stdout);
    assert.deepEqual(requirements.map((q) => q.id), ['FR-001', 'FR-002', 'GOAL-7']);
    const [first] = requirements;
    assert.deepEqual(first.page, ['docs/09-design/pages/WEB-01-01-tool-shelf.md']);
    assert.deepEqual(first.task, ['docs/15-plan/R1-first-release/P01-shelf/T001-reserve-a-tool-api.md']);
    assert.deepEqual(first.test, ['libs/domain/lending/tests/reserve.test.ts']);
    assert.deepEqual(without, { page: ['FR-002', 'GOAL-7'], task: ['FR-002', 'GOAL-7'], test: ['FR-002', 'GOAL-7'] });
    assert.equal(inCopy(root, 'trace.mjs', 'FR-001', '--strict').status, 0);
    assert.equal(inCopy(root, 'trace.mjs', 'FR-002', '--strict').status, 1);
    assert.equal(inCopy(root, 'trace.mjs', 'FR-777').status, 1);
  });

  it('prints only the part that was asked for', () => {
    const root = project();
    write(root, 'docs/04-requirements/SRS.md', srs);
    const row = ok(root, 'find.mjs', 'FR-002');
    assert.equal(row, '== docs/04-requirements/SRS.md:8-8\n| ID | Requirement |\n|---|---|\n| FR-002 | refuse |\n');
    const section = ok(root, 'find.mjs', '4.');
    assert.match(section, /## 4\. Data/);
    assert.doesNotMatch(section, /FR-001/);
    assert.match(ok(root, 'find.mjs', 'functional', 'requirements'), /## 3\. Functional[\s\S]*GOAL-7/);
    assert.match(ok(root, 'find.mjs', '3', '--max', '2'), /\(cut: read/);
    write(root, 'docs/05-technical/TRD.md', '# T\n\n## 7. Data\n\nColumns:\n\n```sql\nselect 1;\n```\n\n## 8. API\n');
    assert.match(ok(root, 'find.mjs', '7.'), /Columns:\n\n```sql\nselect 1;\n```\n$/);
    const none = inCopy(root, 'find.mjs', 'FR-00');
    assert.equal(none.status, 1);
    assert.match(none.stderr, /mentioned at docs\/04-requirements\/SRS\.md:7/);
    assert.equal(inCopy(root, 'find.mjs').status, 2);
  });
});
