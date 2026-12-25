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

/** A project as it is on the first day: the tree and the scripts, run from its own root. */
function project() {
  const root = temp();
  const placed = script('place-tree.mjs', ['--from', TREE, '--root', root], root);
  assert.equal(placed.status, 0, placed.stderr);
  return root;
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
    assert.equal(read(root, 'docs/README.md'), 'mine');
    assert.deepEqual(all(root).sort(), ['design/readme.md', 'docs/README.md', 'scripts']);
  });
});
