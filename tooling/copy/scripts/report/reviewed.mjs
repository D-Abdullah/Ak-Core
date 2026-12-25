#!/usr/bin/env node
// Takes the result of a review for one feature. A pass of the present code is stored in the feature folder and
// makes the feature "reviewed"; anything else leaves it "in work". The review tool judges the findings; this
// command only asks it, and checks that the review is about this feature and this code.
// Exit codes: 0 = reviewed (or shown with --preview); 1 = not passed or refused; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, parseArgs } from '../docs/lib.mjs';
import { build } from '../plan/build.mjs';
import { Change, codePaths, command, dateOf, dirOf, featureOf, flat, hashesAt, hashesNow, projectPlan, refuse, reviewOf, sameFiles, setHead, tasksOf, under } from './lib.mjs';

const USAGE = `node scripts/report/reviewed.mjs <feature ID> <findings.json> [<second findings.json>] [--pack <pack folder>] [--date YYYY-MM-DD] [--preview] [--root <dir>]
The pack folder is the folder of the findings file unless --pack names it.
Run it on the joined branch, after the review: it also builds the plan pages.`;

/** The review tool of the project, or the one next to these scripts in the template. */
function reviewTool(root) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const found = [path.join(root, 'tooling/review/review.mjs'), path.resolve(here, '../../../review/review.mjs')].find((f) => fs.existsSync(f));
  return found ?? refuse('tooling/review/review.mjs is missing: the findings cannot be judged');
}

command((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root', 'pack', 'date'], flags: ['preview'] });
  const [id, ...files] = rest;
  if (!id || !files.length || files.length > 2) throw new Usage('name the feature and one or two findings files');
  const date = dateOf(opts.date);
  const plan = projectPlan(opts.root);
  const f = featureOf(plan, id);
  const results = files.map((x) => path.resolve(x));
  const dir = path.resolve(opts.pack ?? path.dirname(results[0]));
  let pack;
  try { pack = JSON.parse(fs.readFileSync(path.join(dir, 'pack.json'), 'utf8')); } catch { refuse(`no readable pack.json in ${dir}: ${f.id} stays in work`); }

  const judged = spawnSync(process.execPath, [reviewTool(opts.root), 'page', dir, ...results], { cwd: opts.root, encoding: 'utf8' });
  if (judged.status !== 0 && judged.status !== 3) refuse(`the findings cannot be read as a review, so ${f.id} stays in work:\n${judged.stderr.trim()}`);

  const paths = codePaths(plan, f);
  if (!paths.length) refuse(`no task of ${f.id} lists a code file under "## Files", so no review can be matched to it`);
  const changed = Array.isArray(pack.changed) ? pack.changed : [];
  const unseen = paths.filter((p) => !changed.some((c) => under(c, p)));
  if (unseen.length) refuse(`this is a review of another feature, or of a part of ${f.id}: the reviewer did not see ${unseen.map(flat).join(', ')}. ${f.id} stays as it is`);
  const covered = hashesAt(opts.root, String(pack.head), paths);
  if (!sameFiles(covered, hashesNow(opts.root, paths))) refuse(`this review is of older code than the present: files of ${f.id} changed since ${flat(pack.head).slice(0, 10)}. Review the present code`);

  const change = new Change(opts.root);
  const stored = `${dirOf(f)}/review.json`;
  const apply = () => {
    // Nothing written means nothing to build.
    if (change.apply(opts.preview).length && !opts.preview) build(opts.root);
  };
  if (judged.status === 3) {
    // A newer review of the same code outweighs an earlier pass.
    if (change.read(stored) !== null) change.remove(stored);
    change.put(f.file, setHead(change.read(f.file), { reviewed: null, looked: null }));
    apply();
    console.error(`${f.id} stays in work: the review did not pass.\n${judged.stdout.trim()}`);
    return 1;
  }
  const open = tasksOf(plan, f).filter((t) => t.status !== 'done');
  if (open.length) refuse(`${f.id} stays in work: ${open.map((t) => `${t.id} is ${flat(t.status)}`).join(', ')}, not done`);

  const before = reviewOf(opts.root, f);
  const same = before !== null && sameFiles(before.covered, covered);
  const day = same && before.head === pack.head ? before.date : date;
  const reviewers = results.map((x) => flat(JSON.parse(fs.readFileSync(x, 'utf8')).reviewer));
  change.put(stored, `${JSON.stringify({ pack: pack.id, head: pack.head, date: day, reviewers, covered }, null, 2)}\n`);
  // What was looked at, sent or approved was other code; those steps start again.
  change.put(f.file, setHead(change.read(f.file), { reviewed: day, ...(same ? {} : { looked: null, sent: null, approved: null }) }));
  apply();
  console.log(`${f.id} ${flat(f.title)}: reviewed${opts.preview ? ' (preview)' : ''}.`);
  return 0;
}, USAGE);
