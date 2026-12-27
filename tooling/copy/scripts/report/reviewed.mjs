#!/usr/bin/env node
// Takes the result of a review for one feature. A pass of the present code is stored in the feature folder and
// makes the feature "reviewed"; anything else leaves it "in work". The review tool judges the findings; this
// command only asks it, and checks that the review is about this feature and this code.
// Exit codes: 0 = reviewed (or shown with --preview); 1 = not passed or refused; 2 = usage error.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, parseArgs } from '../docs/lib.mjs';
import { checkPages, refresh } from './client.mjs';
import { listDocuments } from './documents.mjs';
import { Change, codePaths, command, dateOf, dirOf, featureOf, flat, git, hashesAt, hashesNow, projectPlan, refuse, reviewOf, sameFiles, setHead, tasksOf, under } from './lib.mjs';

const USAGE = `node scripts/report/reviewed.mjs <feature ID> <findings.json> [<second findings.json>] [--pack <pack folder>] [--date YYYY-MM-DD] [--preview] [--root <dir>]
The pack folder is the folder of the findings file unless --pack names it.
Run it on the joined branch, after the review: it also builds the plan pages.`;

/** The review tool of the project, or the one next to these scripts in the template. */
function reviewTool(root) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const found = [path.join(root, 'tooling/review/review.mjs'), path.resolve(here, '../../../review/review.mjs')].find((f) => fs.existsSync(f));
  return found ?? refuse('tooling/review/review.mjs is missing: the findings cannot be judged');
}

/** What the owner is asked to look at, for the list of things that wait for the owner. */
function lookAt(f, seeIt) {
  const link = f.text.match(/^link:\s*(https:\/\/\S+)/m)?.[1];
  console.log([`For the owner to look at: ${f.id} ${flat(f.title)}${link ? `, ${flat(link)}` : ''}`, ...seeIt.map((s, i) => `  ${i + 1}. ${flat(s)}`),
    `  Then: node scripts/report/state.mjs looked ${f.id}`].join('\n'));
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
  const head = String(pack.head);
  const covered = hashesAt(opts.root, head, paths);
  if (!changed.some((c) => paths.some((p) => under(c, p)))) refuse(`this is a review of another feature: it saw no file of ${f.id}. ${f.id} stays as it is`);
  const absent = paths.filter((p) => ![...Object.keys(covered), ...changed].some((c) => under(c, p)));
  if (absent.length) refuse(`the reviewed commit has no ${absent.map(flat).join(', ')}, which ${f.id} lists. ${f.id} stays as it is`);
  if (!sameFiles(covered, hashesNow(opts.root, paths))) refuse(`this review is of older code than the present: files of ${f.id} changed since ${flat(head).slice(0, 10)}. Review the present code`);

  const stored = reviewOf(opts.root, f);
  const passed = judged.status === 0;
  const latest = createHash('sha256').update(results.map((x) => fs.readFileSync(x, 'utf8')).sort().join('\0')).digest('hex').slice(0, 16);
  const written = Math.max(...results.map((x) => fs.statSync(x).mtimeMs));
  const seen = stored?.seen ?? [];
  if (stored && stored.latest !== latest && sameFiles(stored.covered, covered)) {
    // The newest result for the same code counts. An older one cannot be run again to undo it.
    const earlierPack = stored.head !== head && git(opts.root, ['merge-base', '--is-ancestor', head, String(stored.head)]).status === 0;
    if (seen.includes(latest) || written < stored.written || earlierPack) refuse(`this review is older than the one recorded for ${f.id}, which ${stored.result === 'pass' ? 'passed' : 'did not pass'}. ${f.id} stays as it is`);
  }
  if (passed) {
    const open = tasksOf(plan, f).filter((t) => t.status !== 'done');
    if (open.length) refuse(`${f.id} stays in work: ${open.map((t) => `${t.id} is ${flat(t.status)}`).join(', ')}, not done`);
    // A file counts as reviewed when this reviewer saw it, or an earlier pass saw it as it is now.
    const unseen = Object.keys(covered).filter((file) => !changed.includes(file) && stored?.passed?.[file] !== covered[file]);
    if (unseen.length) refuse(`the reviewer did not see ${unseen.map(flat).join(', ')}, and no earlier pass did either. ${f.id} stays as it is`);
  }

  // A damaged report page stops the whole command before anything is written.
  checkPages(opts.root);
  const same = Boolean(stored?.passed) && sameFiles(stored.passed, covered);
  const day = stored?.latest === latest ? stored.date : date;
  const reviewers = results.map((x) => flat(JSON.parse(fs.readFileSync(x, 'utf8')).reviewer));
  const record = {
    result: passed ? 'pass' : 'fail', pack: pack.id, head, date: day, reviewers, covered,
    passed: passed ? covered : stored?.passed ?? null, latest, seen: [...new Set([...seen, latest])], written: stored?.latest === latest ? stored.written : written,
  };
  const change = new Change(opts.root);
  // A pass is what says "reviewed", so it is written last; a failed result takes that away and goes first.
  change.put(`${dirOf(f)}/review.json`, `${JSON.stringify(record, null, 2)}\n`, { last: passed });
  // A step that was taken for other code starts again, and the dates that go are named.
  const dropped = passed && !same ? ['sent', 'approved'].filter((k) => f.head[k]).map((k) => `${k} ${flat(f.head[k])}`) : [];
  const lines = passed ? { reviewed: day, ...(same ? {} : { looked: null, sent: null, approved: null }) } : { reviewed: null, looked: null };
  change.put(f.file, setHead(change.read(f.file), lines));
  if (dropped.length) console.log(`${f.id}: the code changed, so these dates are taken out of its page: ${dropped.join(', ')}`);
  change.apply(opts.preview);
  if (opts.preview) console.log('would also build the plan pages and the client report');
  else refresh(opts.root);
  if (!passed) {
    console.error(`${f.id} stays in work: the review did not pass.\n${judged.stdout.trim()}`);
    return 1;
  }
  console.log(`${f.id} ${flat(f.title)}: reviewed${opts.preview ? ' (preview)' : ''}.`);
  if (!opts.preview && pack.base) listDocuments(opts.root, String(pack.base));
  lookAt(f, JSON.parse(fs.readFileSync(results[0], 'utf8')).seeIt);
  return 0;
}, USAGE);
