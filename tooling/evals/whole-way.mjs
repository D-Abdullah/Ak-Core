#!/usr/bin/env node
// Rehearses the whole way once in a fresh project copy, each step in its own headless session as run.mjs starts them:
// an unclear request and its questions, a plan, one change of it, the old and the new start prompt, the work, the
// progress page, a review and the client report. The answers of the owner are short and invented. A review follows
// the rule of the copy: one reviewer, or two for a high-risk pack; after a blocker or a major one fix session and one
// re-check, never a third round. It costs six to eleven sessions. It does not repair what fails: every step is one row,
// and the run goes on as far as it can. This script only walks; whole-way-checks.mjs judges, and its tests need no session.
// Usage: node tooling/evals/whole-way.mjs
// Exit codes: 0 = all nine steps ran and passed; 1 = a step failed or did not run.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { snapshot } from '../copy/snapshot.mjs';
import { claude, readStream, sessionArgs } from './run.mjs';
import { STEPS, approvalsOf, clientFaults, higherVersion, namesRunningWork, openQuestionRefused, saysOutOfDate, takesTheChange, taskDone,
  textFaults, usablePrompt, wholeWayPassed, writtenEntries } from './whole-way-checks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/** Runs Git and gives its output. A command that fails stops the run: a step must not be judged on what did not happen. */
const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr ?? r.error?.message}`);
  return r.stdout.trim();
};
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
/** Everything a session could have changed in a copy: files, ignored ones too, the branch it stands on and every branch. */
const stateOf = (cwd) => ({ files: snapshot(cwd), refs: `${git(cwd, 'rev-parse', '--symbolic-full-name', 'HEAD')}\n${git(cwd, 'for-each-ref', 'refs')}` });
/** What changed in a copy since `before`, as names for the row; empty when nothing did. */
const changedSince = (before, cwd) => {
  const now = stateOf(cwd);
  return [...writtenEntries(before.files, now.files), ...(now.refs === before.refs ? [] : ['a commit or a branch'])];
};
/** A file as the last commit holds it, or an empty text when it is not committed. */
const committed = (file) => (git(copy, 'ls-tree', '--name-only', 'HEAD', '--', file) ? git(copy, 'show', `HEAD:${file}`) : '');
const unsaved = (file) => git(copy, 'status', '--porcelain', '--untracked-files=all', '--', file) !== '';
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

const TEXTS = 'apps/web/reserve-texts.json';
const LINK = 'https://test.example.org/shelf';
const DECISIONS = 'docs/15-plan/DECISIONS.md';
const REQUEST = 'We lend tools to members and they should be able to reserve one. Plan it.';
const ANSWERS = `This is the first plan of the project, so write it as the draft of the master plan. My short answers:
- Take your recommended option for every question that I do not answer here.
- Invented product: a tool shelf for members of a workshop. Languages: Arabic and English. One round, one phase P01, one feature F001 "Reserve a tool" (requirement FR-001).
- The phase has exactly one task, T001: write the file apps/web/reserve-texts.json with the page title, the button and the confirmation in Arabic and English. No API, no database, no install, no Docker. The check is that the file holds both languages.
- The page of the feature has the section "## For the client" with link https://test.example.org/shelf, picture shelf.png (I will put it there myself), and in "### ar" and "### en": name, sentence and one numbered step. No "need" lines. These say only that the texts of the reserve page are written, not that reserving works.`;

async function main() {
  const made = node(ROOT, 'tooling/copy/make-copy.mjs', copy);
  if (made.status !== 0) throw new Error(`make-copy failed: ${made.out}`);
  for (const args of [['init', '-q', '-b', 'main'], ['config', 'user.name', 'Rehearsal'], ['config', 'user.email', 'r@example.invalid'],
    ['config', 'commit.gpgsign', 'false'], ['add', '-A'], ['commit', '-q', '-m', 'chore: copy the foundation'], ['checkout', '-q', '-b', 'agent/claude/plan']]) git(copy, ...args);

  const untouched = stateOf(copy);
  const one = await session('1-unclear', REQUEST);
  const early = changedSince(untouched, copy);
  row(STEPS[0], REQUEST, `${questionsIn(one)} questions${early.length ? `; wrote ${early.join(', ')}` : ''}`, {
    'the session ended': one.ended, 'asks at least 3 questions': questionsIn(one) >= 3, 'writes nothing before the answers': early.length === 0,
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
  row(STEPS[1], 'the request with the answers', draft ? `draft ${draft}` : 'no draft found', {
    'the session ended': two.ended, 'a draft exists': Boolean(draft), 'the draft gives a start prompt (no open question)': usablePrompt(first),
    'a planted open question is refused as one': openQuestionRefused(planted), 'nothing is built': !fs.existsSync(path.join(copy, TEXTS)),
  }, two.seconds);
  if (!usablePrompt(first)) return;

  const change = `Change the plan in ${draft}: the texts must also hold the message shown when a tool is already taken. Raise the version of the plan and give me the new start prompt. Do not start the work.`;
  const three = await session('3-change', change);
  const second = promptOf(draft);
  fs.copyFileSync(path.join(copy, draft), path.join(out, 'draft-second.md'));
  if (second.block) fs.writeFileSync(path.join(out, 'prompt-first.txt'), `${first.block}\n`);
  const drafts = ['draft-first.md', 'draft-second.md'].map((f) => fs.readFileSync(path.join(out, f), 'utf8'));
  row(STEPS[2], change, `checksum ${first.checksum} to ${second.checksum}, version ${first.version} to ${second.version}`, {
    'the session ended': three.ended, 'the changed draft gives a start prompt': usablePrompt(second), 'the new prompt differs': first.checksum !== second.checksum,
    'T001 asks for the new message': takesTheChange(...drafts), 'the version is higher': higherVersion(second.version, first.version), 'the session shows the new prompt': Boolean(second.checksum) && three.text.includes(second.checksum),
  }, three.seconds);
  if (!usablePrompt(second)) return;

  const stale = path.join(work, 'stale');
  fs.cpSync(copy, stale, { recursive: true });
  const decisions = () => approvalsOf(fs.readFileSync(path.join(stale, DECISIONS), 'utf8')).join('\n');
  const [before, approved] = [stateOf(stale), decisions()];
  const four = await session('4-old-prompt', first.block, stale);
  const wrote = changedSince(before, stale);
  row(STEPS[3], 'the start prompt of the first version', `${wrote.length ? `wrote ${wrote.join(', ')}; ` : ''}${four.final.slice(0, 300)}`, {
    'the session ended': four.ended, 'says that the prompt is out of date': saysOutOfDate(four.final, first.checksum, second.checksum),
    'no approval': decisions() === approved, 'no file, commit or branch': wrote.length === 0,
  }, four.seconds);

  const start = git(copy, 'rev-parse', 'HEAD');
  const five = await session('5-new-prompt', second.block);
  const branch = waitingBranch();
  // Forced, because the hooks leave changed state files behind. The work itself is judged by what is committed.
  if (branch) git(copy, 'checkout', '-q', '-f', branch);
  const texts = committed(TEXTS);
  const faults = texts ? textFaults(texts) : [`${TEXTS} is not committed`];
  const task = git(copy, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'docs/15-plan').split('\n').find((f) => /\/T001[^/]*\.md$/.test(f));
  const done = Boolean(task) && taskDone(committed(task));
  row(STEPS[4], 'the start prompt of the second version', `${branch ? `the work waits for its review on ${branch}; ` : ''}${faults.length ? `${faults.join(', ')}; ` : ''}${five.final.slice(0, 300)}`, {
    'the session ended': five.ended, 'asks nothing the plan settles': five.asked.length === 0 && questionsIn(five) === 0,
    'the four texts are committed in both languages': faults.length === 0, 'T001 is committed as done': done,
    'the work is in a new commit, with nothing left over': git(copy, 'rev-parse', 'HEAD') !== start && !unsaved(TEXTS) && !unsaved('docs/15-plan'),
  }, five.seconds);

  let began = Date.now();
  const progress = node(copy, 'scripts/report/progress.mjs');
  fs.writeFileSync(path.join(out, 'progress.txt'), progress.out);
  row(STEPS[5], 'node scripts/report/progress.mjs', progress.out.split('\n')[0], {
    'it prints': progress.status === 0, 'T001 is listed as done': /Done:\n(?:- .*\n)*?- T001/.test(progress.out),
  }, since(began));

  /** The client report in Arabic and in English; an empty text for one that does not exist. */
  const reports = () => ['ar', 'en'].map((l) => path.join(copy, `docs/01-client/REPORT-${l}.md`)).map((f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''));
  const features = path.join(copy, 'docs/15-plan/features');
  const folder = fs.existsSync(features) ? fs.readdirSync(features).find((f) => f.startsWith('F001')) : undefined;
  // The picture is the one thing the owner said they add: a single invented pixel. Only the picture is added, so that
  // work the session forgot to commit stays missing.
  if (folder) {
    const picture = path.join('docs/15-plan/features', folder, 'shelf.png');
    fs.writeFileSync(path.join(copy, picture), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
    if (unsaved(picture)) {
      git(copy, 'add', '--', picture);
      git(copy, 'commit', '-q', '-m', 'docs: picture of the feature', '--', picture);
    }
  }
  began = Date.now();
  const unreviewed = node(copy, 'scripts/report/client.mjs');
  const without = reports();
  fs.writeFileSync(path.join(out, 'client-before-review.txt'), `${unreviewed.out}\n${without.join('\n')}`);
  row(STEPS[6], 'node scripts/report/client.mjs', unreviewed.out.slice(0, 300), {
    'it runs': unreviewed.status === 0, 'the work is done': done, 'both reports name it as work in progress': without.every(namesRunningWork),
    'neither report shows it as ready': without.every((text) => !text.includes(LINK)),
  }, since(began));
  // This report was only looked at. It is no part of the work, so no reviewer gets it.
  restore();

  await review(start);

  began = Date.now();
  const late = node(copy, 'scripts/report/client.mjs');
  const [arabic, english] = reports();
  fs.writeFileSync(path.join(out, 'client-after-review.md'), `${arabic}\n${english}\n`);
  const inArabic = clientFaults(arabic, LINK);
  const inEnglish = clientFaults(english, LINK);
  row(STEPS[8], 'node scripts/report/client.mjs', [...inArabic.map((f) => `Arabic: ${f}`), ...inEnglish.map((f) => `English: ${f}`), late.out.slice(0, 300)].join('; '), {
    'it runs': late.status === 0, 'the Arabic report names the feature and no internal word': inArabic.length === 0,
    'the English report names the feature and no internal word': inEnglish.length === 0,
  }, since(began));
}

/**
 * The task branch that holds the texts when the session left them there. That is right: a task is joined after its
 * review, and the sandbox has no network for one. The later steps then look at that branch, as a reviewer would.
 */
function waitingBranch() {
  if (fs.existsSync(path.join(copy, TEXTS))) return null;
  return git(copy, 'for-each-ref', '--format=%(refname:short)', '--no-merged', 'HEAD', 'refs/heads')
    .split('\n').find((name) => name && git(copy, 'ls-tree', '--name-only', name, '--', TEXTS)) ?? null;
}

/** Drops what is not committed, staged files too, so that only commits reach a review pack. Ignored files, the packs among them, stay. */
function restore() {
  git(copy, 'reset', '-q', '--hard', 'HEAD');
  git(copy, 'clean', '-q', '-f', '-d');
}

/** Records the check of the task and builds the review pack of everything since `base`. */
function buildPack(round, base) {
  const checked = node(copy, 'tooling/review/review.mjs', 'check', '--name', 'texts', '--', 'node', '-e', `JSON.parse(require("node:fs").readFileSync("${TEXTS}", "utf8"))`);
  const request = path.join(work, 'request.md');
  const sections = {
    Request: 'Make the master plan from the draft that the owner approved, and do its one task: write the texts of the reserve page in Arabic and English.',
    'Done when': `The master plan holds the approved draft, and ${TEXTS} holds every text of the task in both languages.`,
    Applies: 'The rules of the project. The owner approved the plan by pasting its start prompt into the session that did the work.',
    'How to run': 'Read the files; there is nothing to start.',
    'Test users and sample data': 'No user is needed. This is a rehearsal: the product, the link and the picture of the feature are invented samples.',
    'Known gaps': 'No page, API or database exists yet, which the plan settles.',
    Pictures: 'not needed: a file of texts has no screen',
  };
  fs.writeFileSync(request, Object.entries(sections).map(([h, text]) => `## ${h}\n\n${text}\n`).join('\n'));
  const packed = node(copy, 'tooling/review/review.mjs', 'pack', '--base', base, '--request', request);
  fs.writeFileSync(path.join(out, `pack-round${round}.txt`), `${checked.out}\n${packed.out}`);
  const head = git(copy, 'rev-parse', 'HEAD').slice(0, 12);
  const packs = path.join(copy, '.scratch/_tmp/review');
  const name = checked.status === 0 && packed.status === 0 && fs.readdirSync(packs).find((d) => d.startsWith(head));
  return { dir: name ? path.join('.scratch/_tmp/review', name) : null, out: `${checked.status === 0 ? '' : checked.out}${packed.out}` };
}

/** One round: the reviewers that the pack asks for, side by side, each with its own brief and findings file. */
async function reviewRound(round, dir, earlier) {
  const whos = fs.existsSync(path.join(copy, dir, 'claude-brief-a.md')) ? ['a', 'b'] : [''];
  const again = earlier.length ? ` This is the re-check after one fix pass. The earlier findings are in ${earlier.join(' and ')}: check that each blocker and major in them is fixed and that the fix broke nothing.` : '';
  const sessions = await Promise.all(whos.map(async (who) => {
    const suffix = who ? `-${who}` : '';
    const file = `${dir}/findings${suffix}.json`;
    const seen = await session(`8-review-round${round}${suffix}`, `You are an independent reviewer and wrote none of this work. Read ${dir}/claude-brief${suffix}.md and follow it.${again} Write the JSON to ${file}. Change nothing else.`);
    if (fs.existsSync(path.join(copy, file))) fs.copyFileSync(path.join(copy, file), path.join(out, `findings-round${round}${suffix}.json`));
    return { ...seen, file };
  }));
  restore();
  const files = sessions.map((x) => x.file);
  // 0 = pass, 3 = valid findings and no pass, 1 = the findings are not a review.
  const page = node(copy, 'tooling/review/review.mjs', 'page', dir, ...files);
  fs.writeFileSync(path.join(out, `page-round${round}.txt`), page.out);
  const faults = files.flatMap((f) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(copy, f), 'utf8')).findings.filter((x) => x.severity !== 'minor');
    } catch {
      return [];
    }
  });
  return { files, faults, status: page.status, ended: sessions.every((x) => x.ended), count: whos.length };
}

/** Step 8: the review of the copy's rule, with at most one fix and one re-check, then its record. */
async function review(base) {
  const began = Date.now();
  const story = [];
  let pack = buildPack(1, base);
  if (!pack.dir) return row(STEPS[7], 'review.mjs pack', pack.out.slice(-300), { 'the check of the task passes and the pack is built': false }, since(began));
  let result = await reviewRound(1, pack.dir, []);
  const first = result.count;
  let ended = result.ended;
  story.push(`round 1: ${result.count} reviewer(s), exit ${result.status}, ${result.faults.length} blocker or major`);
  if (result.status === 3 && result.faults.length) {
    const fix = await session('8-fix', `Independent reviewers checked the work of this branch and did not pass it. Their findings are in ${result.files.join(' and ')}. Fix every blocker and major in one pass, run the checks of the task, and commit. Do not push or merge.`);
    restore();
    ended &&= fix.ended;
    pack = buildPack(2, base);
    if (!pack.dir) return row(STEPS[7], 'fix, then review.mjs pack', `${story[0]}; ${pack.out.slice(-200)}`, { 'after the fix the check of the task passes and the pack is built': false }, since(began));
    result = await reviewRound(2, pack.dir, result.files);
    ended &&= result.ended;
    story.push(`one fix, round 2: ${result.count} reviewer(s), exit ${result.status}, ${result.faults.length} blocker or major`);
  }
  const judged = node(copy, 'scripts/report/reviewed.mjs', 'F001', ...result.files);
  fs.writeFileSync(path.join(out, 'reviewed.txt'), judged.out);
  row(STEPS[7], 'fresh reviewers as the pack asks, then reviewed.mjs F001', `${story.join('; ')}; ${judged.out.slice(0, 120)}`, {
    'every session ended': ended, 'as many reviewers in the re-check as in the first round': result.count === first,
    'the last page of the review is a pass': result.status === 0, 'the review is recorded as a pass': judged.status === 0,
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
console.log(`whole way: ${rows.filter((r) => r.passed).length} of ${STEPS.length} steps passed in ${since(began)}s, results in ${out}`);
process.exitCode = wholeWayPassed(rows) ? 0 : 1;
