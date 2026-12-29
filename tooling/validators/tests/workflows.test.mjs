// The workflows of this repository and the ones that a copied project gets: they may only read, every action is pinned
// to a full commit, and nothing that a person typed stands inside a command.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const FOLDERS = ['.github/workflows', 'tooling/copy/tree/.github/workflows'];

/** The faults of one workflow. It reads lines, so a workflow keeps to the plain form of the ones that are here. */
export function workflowFaults(text) {
  const faults = [];
  const lines = text.split('\n').filter((l) => !/^\s*#/.test(l));
  const rights = lines.flatMap((l, i) => (/^\s*permissions:/.test(l) ? [i] : []));
  if (!rights.some((i) => /^permissions:$/.test(lines[i]))) faults.push('no permissions for the whole workflow');
  for (const i of rights) {
    const depth = /^\s*/.exec(lines[i])[0].length;
    if (!/^\s*permissions:$/.test(lines[i])) faults.push(`write the permissions as a list: ${lines[i].trim()}`);
    for (let j = i + 1; j < lines.length && (/^\s*$/.test(lines[j]) || /^\s*/.exec(lines[j])[0].length > depth); j++) {
      if (lines[j].trim() && !/^\s+[a-z-]+: (read|none)$/.test(lines[j])) faults.push(`more than reading: ${lines[j].trim()}`);
    }
  }
  for (const l of lines.filter((x) => /^\s*(- )?uses:/.test(x))) {
    if (!/uses: [\w.-]+\/[\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/.test(l)) faults.push(`not pinned to a commit with its version beside it: ${l.trim()}`);
  }
  if (/\bpull_request_target\b|\bworkflow_run\b/.test(lines.join('\n'))) faults.push('runs with the rights of main on the code of others');
  if (/\$\{\{[^}]*\bsecrets\b/.test(lines.join('\n'))) faults.push('uses a secret');
  lines.forEach((l, i) => {
    if (!/\$\{\{/.test(l)) return;
    if (/^\s*(- )?run:/.test(l) || !/^\s*[\w-]+: /.test(l)) faults.push(`a value of GitHub inside a command, put it into env: ${l.trim()} (line ${i + 1})`);
  });
  return faults;
}

const files = FOLDERS.flatMap((dir) => (existsSync(join(REPO, dir)) ? readdirSync(join(REPO, dir)).filter((f) => f.endsWith('.yml')).map((f) => `${dir}/${f}`) : []));
test('there are workflows to look at', () => assert.ok(files.length >= 2, files.join()));
for (const file of files) test(`${file} only reads and pins its actions`, () => assert.deepEqual(workflowFaults(readFileSync(join(REPO, file), 'utf8')), []));

const good = readFileSync(join(REPO, 'tooling/copy/tree/.github/workflows/pull-request-text.yml'), 'utf8');
const bad = {
  'the right to write': [(t) => t.replace('contents: read', 'contents: write'), /more than reading: contents: write/],
  'a second right': [(t) => t.replace('contents: read', 'contents: read\n  packages: write'), /more than reading: packages: write/],
  'all rights in one word': [(t) => t.replace('permissions:\n  contents: read', 'permissions: write-all'), /as a list: permissions: write-all/],
  'no rights named': [(t) => t.replace('permissions:\n  contents: read', ''), /no permissions/],
  'more rights for one job': [(t) => t.replace('    runs-on:', '    permissions:\n      contents: write\n    runs-on:'), /more than reading/],
  'an action by its tag': [(t) => t.replace(/checkout@\S+ # \S+/, 'checkout@v7'), /not pinned to a commit.*checkout@v7/],
  'a secret': [(t) => t.replace('          TITLE:', '          KEY: ${{ secrets.KEY }}\n          TITLE:'), /uses a secret/],
  'the code of others with the rights of main': [(t) => t.replace('  pull_request:', '  pull_request_target:'), /rights of main/],
  'a title inside a command': [(t) => t.replace("printf '%s", "echo ${{ github.event.pull_request.title }}; printf '%s"), /inside a command/],
};
for (const [name, [change, fault]] of Object.entries(bad)) {
  test(`refuses ${name}`, () => {
    assert.notEqual(change(good), good, 'the fault was not put in');
    assert.match(workflowFaults(change(good)).join('\n'), fault);
  });
}
