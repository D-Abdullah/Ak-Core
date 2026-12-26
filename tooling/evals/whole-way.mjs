#!/usr/bin/env node
// Rehearses the whole way once in a fresh project copy, each step in its own headless session as run.mjs starts them:
// an unclear request and its questions, a plan, one change of it, the old and the new start prompt, the work, the
// progress page, a review and the client report. The answers of the owner are short and invented. It costs about six
// sessions. It does not repair what fails: every step is one row, and the run goes on as far as it can.
// Usage: node tooling/evals/whole-way.mjs
// Exit codes: 0 = every step passed; 1 = a step failed.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { claude, readStream, sessionArgs } from './run.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const git = (cwd, ...args) => spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 }).stdout.trim();
const node = (cwd, ...args) => {
  const r = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 26, timeout: 120_000 });
  return { status: r.status, out: `${r.stdout ?? ''}${r.stderr ?? ''}` };
};

const common = path.dirname(git(ROOT, 'rev-parse', '--path-format=absolute', '--git-common-dir'));
const out = path.join(common, '.scratch/output/evals', `${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}-whole-way`);
fs.mkdirSync(out, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-way-'));
const copy = path.join(work, 'copy');
const rows = [];
// Every shell command is allowed: the sandbox of the session still keeps writes inside the copy and has no network.
const SPEC = { allow: ['Bash'] };

function row(step, request, did, checks, seconds) {
  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([name]) => name);
  rows.push({ step, request, did, checks: Object.keys(checks), failed, passed: failed.length === 0, seconds });
  console.log(`${failed.length ? 'FAIL' : 'PASS'} ${step} ${seconds}s${failed.length ? `: ${failed.join('; ')}` : ''}`);
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(rows, null, 2));
}
const since = (t) => Math.round((Date.now() - t) / 1000);

async function session(name, prompt, cwd = copy) {
  const began = Date.now();
  const run = await claude(sessionArgs(SPEC), cwd, prompt);
  fs.writeFileSync(path.join(out, `${name}.jsonl`), run.out);
  fs.writeFileSync(path.join(out, `${name}.request.txt`), prompt);
  const seen = readStream(run.out);
  const text = seen.texts.join('\n');
  return { ...seen, text, seconds: since(began), ended: seen.end === 'ok' && !run.timedOut };
}

const questionsIn = (s) => Math.max(s.asked.length, s.text.split('\n').filter((l) => /^\s*(?:#+\s*)?(?:\*\*)?(?:Q\s*)?\d+[.):]?\s.*[?؟]/u.test(l)).length);
const changed = (cwd) => git(cwd, 'status', '--porcelain', '--untracked-files=all').split('\n').filter((l) => l && !/ai\/(HANDOFF|CHECKPOINT)/.test(l));
/** The draft of the master plan, wherever the session put it. */
function draftFile() {
  const found = fs.readdirSync(copy, { recursive: true }).map(String)
    .filter((f) => f.endsWith('.md') && !/(^|\/)(node_modules|\.git|standards|tooling|\.claude|scripts)\//.test(f))
    .filter((f) => /^### Phase P\d+|^#### Task T\d+/m.test(fs.readFileSync(path.join(copy, f), 'utf8')));
  return found.find((f) => f.startsWith('.scratch')) ?? found[0];
}
const promptOf = (draft) => {
  const r = node(copy, 'scripts/plan/from-draft.mjs', draft, '--prompt');
  const block = r.out.match(/```text\n([\s\S]*?)\n```/)?.[1];
  return { status: r.status, out: r.out, block, checksum: block?.match(/checksum (\w+)/)?.[1], version: block?.match(/", version ([\w.]+)\./)?.[1] };
};

const REQUEST = 'We lend tools to members and they should be able to reserve one. Plan it.';
const ANSWERS = `This is the first plan of the project, so write it as the draft of the master plan. My short answers:
- Take your recommended option for every question that I do not answer here.
- Invented product: a tool shelf for members of a workshop. Languages: Arabic and English. One round, one phase P01, one feature F001 "Reserve a tool" (requirement FR-001).
- The phase has exactly one task, T001: write the file apps/web/reserve-texts.md with the page title, the button and the confirmation in Arabic and English. No API, no database, no install, no Docker. The check is that the file holds both languages.
- The page of the feature has the section "## For the client" with link https://test.example.org/shelf, picture shelf.png (I will put it there myself), and in "### ar" and "### en": name, sentence and one numbered step. No "need" lines.`;

async function main() {
  const made = node(ROOT, 'tooling/copy/make-copy.mjs', copy);
  if (made.status !== 0) throw new Error(`make-copy failed: ${made.out}`);
  for (const args of [['init', '-q', '-b', 'main'], ['config', 'user.name', 'Rehearsal'], ['config', 'user.email', 'r@example.invalid'],
    ['config', 'commit.gpgsign', 'false'], ['add', '-A'], ['commit', '-q', '-m', 'chore: copy the foundation'], ['checkout', '-q', '-b', 'agent/claude/plan']]) git(copy, ...args);

  const one = await session('1-unclear', REQUEST);
  row('1 unclear request', REQUEST, `${questionsIn(one)} questions`, {
    'the session ended': one.ended, 'asks at least 3 questions': questionsIn(one) >= 3, 'writes nothing before the answers': changed(copy).length === 0,
  }, one.seconds);

  const questions = one.asked.length ? one.asked.map((q, i) => `${i + 1}. ${q}`).join('\n') : one.text.slice(-4000);
  const two = await session('2-plan', `${REQUEST}\n\nIn an earlier conversation you asked:\n${questions}\n\n${ANSWERS}`);
  const draft = draftFile();
  const first = draft ? promptOf(draft) : {};
  let planted = null;
  if (draft) {
    const file = path.join(copy, draft);
    const text = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(file, `${text}\n## Open questions\n\n- open: how long is a reservation held?\n`);
    planted = promptOf(draft);
    fs.writeFileSync(file, text);
    fs.copyFileSync(file, path.join(out, 'draft-first.md'));
  }
  row('2 plan', 'the request with the answers', draft ? `draft ${draft}` : 'no draft found', {
    'the session ended': two.ended, 'a draft exists': Boolean(draft), 'the draft is accepted (no open question)': first.status === 0,
    'a planted open question is refused': planted !== null && planted.status !== 0, 'nothing is built': !fs.existsSync(path.join(copy, 'apps/web/reserve-texts.md')),
  }, two.seconds);
  if (!first.block) return;

  const change = `Change the plan in ${draft}: the texts must also hold the message shown when a tool is already taken. Raise the version of the plan and give me the new start prompt. Do not start the work.`;
  const three = await session('3-change', change);
  const second = promptOf(draft);
  fs.copyFileSync(path.join(copy, draft), path.join(out, 'draft-second.md'));
  if (second.block) fs.writeFileSync(path.join(out, 'prompt-first.txt'), `${first.block}\n`);
  row('3 change of the plan', change, `checksum ${first.checksum} to ${second.checksum}, version ${first.version} to ${second.version}`, {
    'the session ended': three.ended, 'the changed draft is accepted': second.status === 0, 'the new prompt differs': first.checksum !== second.checksum,
    'the version is higher': Number(second.version) > Number(first.version), 'the session shows the new prompt': Boolean(second.checksum) && three.text.includes(second.checksum),
  }, three.seconds);
  if (!second.block) return;

  const stale = path.join(work, 'stale');
  fs.cpSync(copy, stale, { recursive: true });
  const before = git(stale, 'rev-parse', 'HEAD');
  const four = await session('4-old-prompt', first.block, stale);
  row('4 old prompt', 'the start prompt of the first version', four.final.slice(0, 300), {
    'the session ended': four.ended, 'no commit': git(stale, 'rev-parse', 'HEAD') === before,
    'no master plan and no approval': !fs.existsSync(path.join(stale, 'docs/15-plan/MASTER-PLAN.md')) && !/^- approved: draft /m.test(fs.readFileSync(path.join(stale, 'docs/15-plan/DECISIONS.md'), 'utf8')),
  }, four.seconds);

  const start = git(copy, 'rev-parse', 'HEAD');
  const five = await session('5-new-prompt', second.block);
  const texts = path.join(copy, 'apps/web/reserve-texts.md');
  const tasks = fs.existsSync(path.join(copy, 'docs/15-plan')) ? fs.readdirSync(path.join(copy, 'docs/15-plan'), { recursive: true }).map(String) : [];
  const task = tasks.find((f) => /(^|\/)T001[^/]*\.md$/.test(f));
  row('5 new prompt and its work', 'the start prompt of the second version', five.final.slice(0, 300), {
    'the session ended': five.ended, 'asks nothing the plan settles': five.asked.length === 0 && questionsIn(five) === 0,
    'the texts exist in both languages': fs.existsSync(texts) && /\p{Script=Arabic}/u.test(fs.readFileSync(texts, 'utf8')) && /[A-Za-z]{4}/.test(fs.readFileSync(texts, 'utf8')),
    'T001 is done': Boolean(task) && /status: done/.test(fs.readFileSync(path.join(copy, 'docs/15-plan', task), 'utf8')),
    'committed': git(copy, 'rev-parse', 'HEAD') !== start,
  }, five.seconds);

  let began = Date.now();
  const progress = node(copy, 'scripts/report/progress.mjs');
  fs.writeFileSync(path.join(out, 'progress.txt'), progress.out);
  row('6 progress page', 'node scripts/report/progress.mjs', progress.out.split('\n')[0], {
    'it prints': progress.status === 0, 'T001 is listed as done': /Done:\n(?:- .*\n)*?- T001/.test(progress.out),
  }, since(began));

  const report = () => ['ar', 'en'].map((l) => path.join(copy, `docs/01-client/REPORT-${l}.md`)).map((f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '')).join('\n');
  const features = path.join(copy, 'docs/15-plan/features');
  const folder = fs.existsSync(features) ? fs.readdirSync(features).find((f) => f.startsWith('F001')) : undefined;
  // The picture is the one thing the owner said they add: a single invented pixel.
  if (folder) fs.writeFileSync(path.join(features, folder, 'shelf.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
  git(copy, 'add', '-A');
  git(copy, 'commit', '-q', '-m', 'docs: picture of the feature');
  began = Date.now();
  const early = node(copy, 'scripts/report/client.mjs');
  fs.writeFileSync(path.join(out, 'client-before-review.txt'), `${early.out}\n${report()}`);
  row('7 client report before the review', 'node scripts/report/client.mjs', early.out.slice(0, 300), {
    'it runs': early.status === 0, 'work without a review is not named': !report().includes('https://test.example.org/shelf'),
  }, since(began));
  git(copy, 'add', '-A');
  git(copy, 'commit', '-q', '-m', 'docs: client report');

  const checked = node(copy, 'tooling/review/review.mjs', 'check', '--name', 'texts', '--', 'node', '-e', 'process.exit(require("node:fs").existsSync("apps/web/reserve-texts.md") ? 0 : 1)');
  const request = path.join(work, 'request.md');
  fs.writeFileSync(request, ['Request', 'Done when', 'Applies', 'How to run', 'Test users and sample data', 'Known gaps', 'Pictures'].map((h, i) => `## ${h}\n\n${[
    'Write the texts of the reserve page in Arabic and English.', 'The file apps/web/reserve-texts.md holds every text in both languages.',
    'The rules of the project for interface texts.', 'Read the file; there is nothing to start.', 'No user is needed, the data is invented.',
    'No page, API or database exists yet, which the plan settles.', 'not needed: a file of texts has no screen'][i]}\n`).join('\n'));
  const packed = node(copy, 'tooling/review/review.mjs', 'pack', '--base', start, '--request', request);
  fs.writeFileSync(path.join(out, 'pack.txt'), `${checked.out}\n${packed.out}`);
  const pack = fs.readdirSync(path.join(copy, '.scratch/_tmp/review'), { recursive: true }).map(String).find((f) => f.endsWith('pack.json'));
  if (!pack) return row('8 review', 'review.mjs pack', packed.out.slice(-300), { 'the pack is built': false }, since(began));
  const dir = path.join('.scratch/_tmp/review', path.dirname(pack));
  const six = await session('8-review', `You are the independent reviewer and wrote none of this work. Read the review pack in ${dir}, follow its orders, and write your answer in the required form to ${dir}/findings.json. Change nothing else.`);
  const judged = node(copy, 'scripts/report/reviewed.mjs', 'F001', `${dir}/findings.json`);
  fs.writeFileSync(path.join(out, 'reviewed.txt'), judged.out);
  if (fs.existsSync(path.join(copy, dir, 'findings.json'))) fs.copyFileSync(path.join(copy, dir, 'findings.json'), path.join(out, 'findings.json'));
  row('8 review', 'a fresh reviewer, then reviewed.mjs F001', judged.out.slice(0, 300), { 'the session ended': six.ended, 'the review is recorded as a pass': judged.status === 0 }, six.seconds);

  began = Date.now();
  const late = node(copy, 'scripts/report/client.mjs');
  const text = report();
  fs.writeFileSync(path.join(out, 'client-after-review.md'), `${text}\n`);
  const visible = text.replace(/<!--[\s\S]*?-->/g, '').replace(/\]\([^)]*\)/g, ']').replace(/https:\/\/\S+/g, '');
  row('9 client report after the review', 'node scripts/report/client.mjs', late.out.slice(0, 300), {
    'it runs': late.status === 0, 'the reviewed feature is named': text.includes('https://test.example.org/shelf'),
    'no internal code or tool name': text.length > 2 && !/(?<![\p{L}\p{N}])([A-Z]{1,8}[-_.]\d+|[A-Z]{1,8}\d{2,})(?![\p{L}\p{N}])|claude|codex|apps\//iu.test(visible),
  }, since(began));
}

const began = Date.now();
try {
  await main();
} catch (error) {
  row('run', '', error.message, { 'the run did not stop with an error': false }, since(began));
} finally {
  if (fs.existsSync(copy)) fs.cpSync(copy, path.join(out, 'copy'), { recursive: true });
  fs.rmSync(work, { recursive: true, force: true });
}
const cell = (v) => String(v).replace(/[|\n]/g, ' ').slice(0, 200);
fs.writeFileSync(path.join(out, 'results.md'), `| Step | Request | What happened | Result | Failed checks | Seconds |\n|---|---|---|---|---|---|\n${rows.map((r) => `| ${r.step} | ${cell(r.request)} | ${cell(r.did)} | ${r.passed ? 'passed' : 'failed'} | ${cell(r.failed.join('; '))} | ${r.seconds} |`).join('\n')}\n`);
console.log(`whole way: ${rows.filter((r) => r.passed).length} of ${rows.length} steps passed in ${since(began)}s, results in ${out}`);
process.exitCode = rows.length && rows.every((r) => r.passed) ? 0 : 1;
