// Writes KIT-LIST.md: every component card of AK Default and whether the Angular and the Expo kit have it. It reads
// the card folders and the public entry of each kit and builds no component. Templates (whole pages) and
// foundation cards are not components. Run: node tooling/copy/page-example/kit-list.mjs [--check]
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';

const design = new URL('../../../design/ak-default/', import.meta.url);
const read = (path) => readFileSync(new URL(path, design), 'utf8');
const NOT_COMPONENTS = ['Templates', 'Foundations'];

/** The cards that are components, by the group that their preview names. */
function cards() {
  return readdirSync(new URL('components/', design), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => {
      const preview = `components/${name}/preview.html`;
      if (!existsSync(new URL(preview, design))) return false;
      const group = /<!-- @dsCard group="([^"]+)"/.exec(read(preview))?.[1];
      // The cover of the card list names no group and is no component.
      return group !== undefined && !NOT_COMPONENTS.includes(group);
    })
    .sort();
}

/** The names that start with `Ak` and are exported by the files that the public entry of a kit names. */
function exported(entry) {
  const folder = entry.slice(0, entry.lastIndexOf('/') + 1);
  const files = [...read(entry).matchAll(/from '\.\/([^']+)'/g)].map((found) => found[1]);
  const names = files.flatMap((file) => {
    const path = [file, `${file}.ts`, `${file}.tsx`].map((end) => folder + end).find((p) => existsSync(new URL(p, design)));
    if (!path) throw new Error(`${entry}: ${file} is not there`);
    return [...read(path).matchAll(/export (?:class|function|const) (Ak\w+)/g)].map((found) => found[1]);
  });
  if (!names.length) throw new Error(`${entry}: no component found`);
  return names;
}

// A kit has a card when it exports Ak<Card>, also in the plural (a service such as AkDialogs).
const has = (names, card) => names.some((name) => name === `Ak${card}` || name === `Ak${card}s`);

const angular = exported('platforms/angular/src/public-api.ts');
const expo = exported('platforms/expo/src/index.ts');
const list = cards();
const missing = (names) => list.filter((card) => !has(names, card)).length;
const mark = (names, card) => (has(names, card) ? 'yes' : 'no');

const text = [
  '# Components in the two kits',
  '',
  'Written by `kit-list.mjs`; do not edit by hand. A component is built when the first page needs it.',
  '',
  `${list.length} components. Without an Angular version: ${missing(angular)}. Without an Expo version: ${missing(expo)}.`,
  '',
  '| Component | Angular | Expo |',
  '|---|---|---|',
  ...list.map((card) => `| ${card} | ${mark(angular, card)} | ${mark(expo, card)} |`),
  '',
].join('\n');

const target = new URL('KIT-LIST.md', import.meta.url);
if (process.argv.includes('--check')) {
  if (!existsSync(target) || readFileSync(target, 'utf8') !== text) {
    console.error('KIT-LIST.md is out of date: run node tooling/copy/page-example/kit-list.mjs');
    process.exit(1);
  }
  console.log(`KIT-LIST.md is up to date (${list.length} components)`);
} else {
  writeFileSync(target, text);
  console.log(`KIT-LIST.md written (${list.length} components)`);
}
