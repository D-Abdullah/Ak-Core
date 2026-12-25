#!/usr/bin/env node
// Lists the documents that the changed files touch and which of them are still old. It reads only. It goes by
// the file names a document holds and by a few fixed places, not by what a document says, so a document that
// describes the work in other words is not found. Source documents (BRS, PRD, SRS, TRD) are never counted:
// only a person changes them.
// Exit codes: 0 = nothing is old; 1 = documents are still old; 2 = usage error.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Usage, listFiles, parseArgs } from '../docs/lib.mjs';
import { command, git } from './lib.mjs';

const USAGE = `node scripts/report/documents.mjs --base <git ref> [--current "<document>=<why it needs no change>"]... [--root <dir>]`;

const SOURCE_DOCUMENT = /(^|\/)(brs|prd|srs|trd)\.[a-z]+$/i;
// The plan, the reports and the client's papers are written by their own commands.
const NOT_TOUCHED = /^(docs\/(00-ak-core|01-client|14-releases|15-plan|standards)\/|ai\/|\.scratch\/)/;
const CODE = (f) => !/\.(md|mdx)$/i.test(f) && !/^(docs|ai|\.scratch)\//.test(f);
const PLACES = [
  ['CHANGELOG.md', (f) => /^(apps|libs)\//.test(f)],
  ['docs/08-api/API.md', (f) => /^(apps\/api|libs\/contracts)\//.test(f)],
  ['docs/07-data/DATA-MODEL.md', (f) => /(\.sql|schema\.[a-z]+)$|(^|\/)migrations?\//i.test(f)],
  ['docs/13-operations/runbooks/README.md', (f) => /^infra\/|(^|\/)(Dockerfile|compose\.ya?ml)$/.test(f)],
  ['docs/06-architecture/ARCHITECTURE.md', (f) => /^(apps|libs)\/[^/]+\/package\.json$/.test(f)],
];

/** Every document the change touches, with whether it changed too; source documents apart. */
function touched(root, base) {
  const merged = git(root, ['merge-base', base, 'HEAD']);
  if (merged.status !== 0) throw new Usage(`no such ref to compare with: ${base}`);
  const listed = (args) => git(root, [...args, '-z']).stdout.split('\0').filter(Boolean);
  const changed = [...new Set([...listed(['diff', '--name-only', '--no-renames', merged.stdout.trim()]), ...listed(['ls-files', '--others', '--exclude-standard'])])];
  const code = changed.filter(CODE);
  const files = listFiles(root);
  const found = new Set(PLACES.filter(([doc, hit]) => files.includes(doc) && code.some(hit)).map(([doc]) => doc));
  const source = new Set();
  for (const doc of files.filter((f) => /\.md$/i.test(f) && !NOT_TOUCHED.test(f))) {
    // A guide of the project's own scripts shows example paths; it counts only when its scripts changed.
    if (doc.startsWith('scripts/') && !code.some((f) => path.posix.dirname(f) === path.posix.dirname(doc))) continue;
    const text = fs.readFileSync(path.join(root, doc), 'utf8');
    if (code.some((f) => text.includes(f))) (SOURCE_DOCUMENT.test(doc) ? source : found).add(doc);
  }
  return { documents: [...found].sort().map((doc) => ({ doc, updated: changed.includes(doc) })), source: [...source].sort() };
}

/** Prints the list and returns the documents that are still old. `current` maps a document to why it stays. */
export function listDocuments(root, base, current = new Map()) {
  const { documents, source } = touched(root, base);
  const old = documents.filter((d) => !d.updated && !current.has(d.doc));
  console.log(`Documents touched since ${base.slice(0, 12)}: ${documents.length || 'none'}`);
  for (const { doc, updated } of documents) {
    console.log(updated ? `updated: ${doc}` : current.has(doc) ? `stays: ${doc} (${current.get(doc)})` : `still old: ${doc}`);
  }
  if (source.length) console.log(`only a person changes these; if one is wrong, write a proposed change: ${source.join(', ')}`);
  return old;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  command((argv) => {
    const current = new Map();
    const others = [];
    for (let i = 0; i < argv.length; i++) {
      if (argv[i] !== '--current') { others.push(argv[i]); continue; }
      const [doc, ...why] = (argv[++i] ?? '').split('=');
      if (!doc || !why.join('=').trim()) throw new Usage('--current is "<document>=<why it needs no change>"');
      current.set(doc, why.join('=').replace(/\s+/g, ' ').trim());
    }
    const { opts, rest } = parseArgs(others, { options: ['root', 'base'], flags: ['preview'] });
    if (rest.length || !opts.base) throw new Usage('--base <git ref> is needed');
    return listDocuments(opts.root, opts.base, current).length ? 1 : 0;
  }, USAGE);
}
