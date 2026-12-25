#!/usr/bin/env node
// Follows requirement IDs to the page, the task and the test that name them, and lists those that have none.
// It reads only. A test counts when its file names the requirement or an acceptance case of it; a skipped or
// todo test does not count. It does not know whether a test passes, and it does not expand ranges.
// Usage (from the project root): node scripts/docs/trace.mjs [<ID>...] [--root <dir>] [--strict] [--json]
// Exit codes: 0 = shown; 1 = an asked ID is not defined, or with --strict something has no page, task or test;
//   2 = usage error.
import path from 'node:path';
import { Usage, idRe, listFiles, loadTable, parseArgs, readLines, run, under, withoutFences } from './lib.mjs';

const PLAN_PAGES = /^(README|MASTER-PLAN|DECISIONS|PLAN-PROMPT)\.md$/;
const TEST_FILE = /(\.(test|spec|e2e)\.[cm]?[jt]sx?|\.feature)$|(^|\/)(tests|e2e)\/.+\.([cm]?[jt]sx?|py|sh)$/;
const NOT_RUN = /\.(todo|skip)\(/;

/** The IDs that a line defines: a table row, a heading or a list item that starts with one. */
function definedIn(line, id) {
  const m = line.match(new RegExp(`^\\s*(?:\\|\\s*|#{1,6}\\s+|[-*+]\\s+|\\d+\\.\\s+)[*\`_]*(${id})[*\`_]*(?=\\s*(\\||:|\\s|$|\\.\\s|\\)))`));
  return m?.[1];
}

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root'], flags: ['strict', 'json', 'preview'] });
  const table = loadTable();
  const rules = table.trace;
  const root = opts.root;
  const files = listFiles(root).filter((f) => !under(f, table.reference) && !f.startsWith(table.private));
  const read = (rel) => withoutFences(readLines(root, rel));

  const defined = new Map();
  const cases = [];
  for (const rel of files) {
    if (!under(rel, rules.requirements) || !/\.md$/i.test(rel)) continue;
    read(rel).forEach((line, i) => {
      const id = definedIn(line, rules.pattern);
      if (!id) return;
      const prefix = id.match(/^[A-Za-z]+/)[0];
      if (prefix === rules.acceptance) cases.push({ id, line });
      else if (!rules.notRequirements.includes(prefix) && !defined.has(id)) defined.set(id, `${rel}:${i + 1}`);
    });
  }
  const unknown = rest.filter((id) => !defined.has(id));
  const ids = rest.length ? rest : [...defined.keys()];

  const pick = (test) => files.filter(test).map((rel) => ({ rel, lines: rel.endsWith('.md') ? read(rel) : readLines(root, rel) }));
  const places = {
    page: pick((f) => under(f, rules.pages) && /\.(md|ya?ml)$/i.test(f) && !f.endsWith('README.md')),
    task: pick((f) => under(f, rules.tasks) && f.endsWith('.md') && !PLAN_PAGES.test(path.posix.basename(f)) && !/\/(features|roles)\//.test(f)),
    test: pick((f) => under(f, rules.tests) && TEST_FILE.test(f)),
  };
  const rows = ids.map((id) => {
    const own = idRe(id);
    const mine = [id, ...cases.filter((c) => own.test(c.line)).map((c) => c.id)].map(idRe);
    const found = (kind, patterns) => places[kind].filter((f) => f.lines.some((l) => !(kind === 'test' && NOT_RUN.test(l)) && patterns.some((p) => p.test(l)))).map((f) => f.rel);
    return { id, at: defined.get(id) ?? null, page: found('page', [own]), task: found('task', [own]), test: found('test', mine) };
  });
  const lacking = Object.fromEntries(['page', 'task', 'test'].map((k) => [k, rows.filter((r) => !r[k].length).map((r) => r.id)]));

  if (opts.json) console.log(JSON.stringify({ requirements: rows, without: lacking }, null, 2));
  else {
    for (const r of rows) console.log(`${r.id}  ${r.at ?? '(not defined in the requirements)'}\n  page: ${r.page.join(', ') || 'NONE'}\n  task: ${r.task.join(', ') || 'NONE'}\n  test: ${r.test.join(', ') || 'NONE'}`);
    console.log(`\n${rows.length} requirements`);
    for (const [k, list] of Object.entries(lacking)) console.log(`without a ${k} (${list.length}): ${list.join(', ') || '-'}`);
  }
  if (!ids.length) console.error(`no requirement is defined under ${rules.requirements.join(', ')}`);
  if (unknown.length) console.error(`not defined: ${unknown.join(', ')}`);
  return unknown.length || (opts.strict && (!ids.length || Object.values(lacking).some((l) => l.length))) ? 1 : 0;
}, 'node scripts/docs/trace.mjs [<ID>...] [--root <dir>] [--strict] [--json]');
