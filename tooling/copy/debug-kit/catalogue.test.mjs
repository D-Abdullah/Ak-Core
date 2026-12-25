// The catalogue is complete, and the sample application names no code that is not in it. Lint does the same
// for the code it reads; this also covers the files that lint does not, and needs no installed package.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { loadCatalogue } from './catalogue.mjs';

const catalogue = await loadCatalogue();
// The application: beside the kit in the template, two folders up in a project made from it.
const ROOT = ['../skeleton/', '../../'].map((path) => fileURLToPath(new URL(path, import.meta.url))).find((path) => existsSync(join(path, 'libs')));
const SKIP = new Set(['node_modules', 'dist', '.angular']);

function sources(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((item) => {
    if (SKIP.has(item.name)) return [];
    const path = join(folder, item.name);
    if (item.isDirectory()) return sources(path);
    return /\.(ts|mjs)$/.test(item.name) && !/\.test\.|border-test/.test(item.name) ? [path] : [];
  });
}

test('every code has a meaning, a likely cause and a first step', () => {
  const entries = Object.entries(catalogue);
  assert.ok(entries.length > 10);
  for (const [code, entry] of entries) {
    assert.match(code, /^[A-Z][A-Z0-9_]+$/);
    for (const part of ['meaning', 'cause', 'firstStep']) assert.ok(entry[part]?.trim().length > 5, `${code}.${part}`);
  }
});

test('the application names only codes of the catalogue', () => {
  const used = [];
  for (const file of [...sources(join(ROOT, 'apps')), ...sources(join(ROOT, 'libs'))]) {
    for (const [, code] of readFileSync(file, 'utf8').matchAll(/\bcode: '([A-Z][A-Z0-9_]+)'/g)) used.push([code, file]);
  }
  assert.ok(used.length > 5, 'no code was found: the search is broken');
  assert.deepEqual(
    used.filter(([code]) => !Object.hasOwn(catalogue, code)),
    [],
  );
});
