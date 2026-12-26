#!/usr/bin/env node
// Makes the plan tree from a draft that the owner approved. It works in a temporary copy first and writes to
// the project only when the whole result passes the check. It keeps every item that already exists. The
// approval is a line in DECISIONS.md that names the draft and its checksum, so a changed draft needs a new one.
// It writes no built page: build.mjs does that after the join. --prompt needs no approval and writes nothing:
// it judges the draft in the same way and prints the start prompt that the owner approves it with. A draft with
// an open question or an undecided word is refused in every mode, before anything else is looked at.
// Usage (from the project root): node scripts/plan/from-draft.mjs <draft.md> [--root <dir>] [--preview | --prompt]
// Draft headings: "# Plan: title", "## Round R1 title", "### Phase P01 title", "#### Task T001 title" with its
// head lines and "##### Section" parts, and "## Feature F001 title" with its parts as "### Section".
// Exit codes: 0 = made (or shown); 1 = refused, nothing written; 2 = usage error.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, listFiles, parseArgs, run, slugOf, withoutFences } from '../docs/lib.mjs';
import { PLAN, ROLES, byId, decisionsOf, exists, hash, loadPlan, read } from './model.mjs';
import { findings } from './check.mjs';
import { openPoints } from './open-points.mjs';
import { phaseGaps } from './rules.mjs';

const NEW = fileURLToPath(new URL('../docs/new.mjs', import.meta.url));
const ITEM = /^(#{2,4}) (Round|Phase|Task|Feature) ([A-Z]+[-_.]?\d+) (.+?)\s*$/;
// A heading that names an item. One that is not exactly an item would be swallowed into the item above it.
const NAMES_ITEM = /^\s{0,3}#{1,6}\s*(round|phase|task|feature)(?![a-z])/i;
const LEVEL = { round: 2, phase: 3, task: 4, feature: 2 };
const BOLD_ITEM = /^\s*(\*\*|__)\s*(?:\d+[.)]\s+)?(?:round|phase|task|feature)s?\s+[A-Z]+[-_.]?\d+\b.*\1\s*:?\s*$/i;
const VERSION = /^(?:draft )?version:[ \t]*(\d+(?:\.\d+)*)/i;
const WORD_AND_ID = /^(?:round|phase|task|feature)s?[*_`\]]*\s*[:#-]?\s*[*_`[]*[A-Z]+[-_.]?\d+/i;

/**
 * Whether a line looks as if it was meant to start an item: a heading that names one, however it is
 * decorated or numbered, or a bold line that does. `ids` matches an ID with a prefix that the draft uses.
 */
function looksLikeItem(line, ids) {
  if (NAMES_ITEM.test(line) || BOLD_ITEM.test(line)) return true;
  const heading = line.match(/^\s{0,3}#{2,6}\s*(.*)$/)?.[1].replace(/^(?:[\s*_`[(]|\d+[.)]\s+)+/, '');
  return heading !== undefined && (WORD_AND_ID.test(heading) || ids.test(heading));
}

/** Splits a draft into its items; the text above the first one belongs to the master plan. */
function parse(draft) {
  const items = [];
  const intro = [];
  let round = null;
  let phase = null;
  let current = null;
  const lines = draft.split('\n');
  // Lines of code blocks are examples, not headings.
  const plain = withoutFences(lines);
  const bad = [];
  let orphan = null;
  const prefixes = new Set(['R', 'P', 'T', 'F', ...plain.map((l) => l.match(ITEM)?.[3].match(/^[A-Z]+/)[0]).filter(Boolean)]);
  const ids = new RegExp(`^(?:${[...prefixes].join('|')})[-_.]?\\d+(?![A-Za-z0-9])`);
  for (const [i, line] of lines.entries()) {
    const m = plain[i].match(ITEM);
    const sound = m && m[1].length === LEVEL[m[2].toLowerCase()];
    if (!sound && looksLikeItem(plain[i], ids)) bad.push(`line ${i + 1}: not an item heading: ${line.trim()}`);
    if (sound) {
      const [, , word, id, title] = m;
      const kind = word.toLowerCase();
      current = { kind, id, title, line: i + 1, body: [], parent: kind === 'phase' ? round : phase };
      if (kind === 'round') { round = id; phase = null; }
      if (kind === 'phase') phase = id;
      if ((kind === 'phase' || kind === 'task') && !current.parent) orphan ??= `${id} stands before its ${kind === 'phase' ? 'round' : 'phase'}`;
      items.push(current);
    } else (current ? current.body : intro).push(line);
  }
  if (orphan && !bad.length) throw new Usage(orphan);
  return { items, intro, bad };
}

/**
 * Draft headings inside an item become the `##` headings of its own file, and the headings below them move up with
 * them. A language of the client text, such as `### ar`, may also stand as the file will hold it. A line in a code
 * block is no heading and stays as the owner approved it.
 */
const own = (item) => {
  const up = LEVEL[item.kind] - 1;
  const deeper = new RegExp(`^#{${LEVEL[item.kind] + 1},6} `);
  const language = (l) => item.kind === 'feature' && /^### [a-z]{2}\s*$/.test(l);
  const plain = withoutFences(item.body);
  return item.body.map((l, i) => (deeper.test(plain[i]) && !language(l) ? l.slice(up) : l)).join('\n').trim();
};

/** The file of an item that already exists, relative to the root. */
function where(root, kind, id) {
  const found = listFiles(path.join(root, PLAN), { gitIgnore: false }).find((f) => {
    if (f.startsWith('features/') !== (kind === 'feature')) return false;
    const parts = f.split('/');
    const at = parts.at(-1) === 'README.md' ? parts.at(-2) : parts.at(-1);
    return at?.startsWith(`${id}-`);
  });
  return found && `${PLAN}/${found}`;
}

function make(work, items, intro, date) {
  const kept = [];
  for (const item of items) {
    if (where(work, item.kind, item.id)) { kept.push(item.id); continue; }
    // The file name is made from the title, so it needs English letters or digits.
    if (!slugOf(item.title)) throw new Error(`line ${item.line}: item titles are in English: ${item.id} ${item.title}`);
    const args = [NEW, item.kind, item.title, '--root', work, '--id', item.id, '--date', date, '--slug', slugOf(item.title)];
    if (item.kind === 'phase') args.push('--round', item.parent);
    if (item.kind === 'task') args.push('--phase', item.parent);
    const r = spawnSync(process.execPath, args, { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`${item.id}: ${r.stderr.trim()}`);
    const file = where(work, item.kind, item.id);
    const body = own(item);
    // Without text in the draft the template stays, so that the check names what is still to write.
    if (!body) continue;
    const table = item.kind === 'feature' && !body.includes('## What must be finished')
      ? `\n\n${read(work, file).match(/## What must be finished[\s\S]*/)?.[0].trim() ?? ''}` : '';
    fs.writeFileSync(path.join(work, file), `# ${item.id} ${item.title}\n\n${body}${table}\n`);
  }
  const master = `${PLAN}/MASTER-PLAN.md`;
  if (!exists(work, master)) {
    const heading = intro.find((l) => l.startsWith('# ')) ?? '# Master plan';
    // A plan that names no roles cannot say which of them has no task, so the standard list is written.
    const named = intro.some((l) => /^roles:[ \t]*\S/.test(l));
    const rest = intro.filter((l) => l !== heading && !/^roles:[ \t]*$/.test(l)).join('\n').trim();
    const roles = named ? '' : `roles: ${ROLES.join(', ')}\n`;
    // A changed draft raises its own `Version:` line; the first one needs none.
    const version = intro.map((l) => l.match(VERSION)?.[1]).find(Boolean) ?? '0.1';
    fs.writeFileSync(path.join(work, master), `# Master plan: ${heading.replace(/^# (Plan: )?/, '')}\n\nstatus: draft · version: ${version} · date: ${date} · owner: project owner\n${roles}\n${rest}\n`);
  }
  return kept;
}

/** A line above the first item that names a version in a form that make() does not read, such as "**Version:** 0.2". */
const unreadVersion = (intro) => (intro.some((l) => VERSION.test(l)) ? undefined
  : intro.find((l) => /^[\s>*_\-+|#]*(?:draft )?version[\s*_:|]+v?\d/i.test(l)));

/** Whether the client report can read the `languages:` line. It takes two letters for each language and no names. */
const languagesAreRead = (master) => {
  const listed = (master.match(/^languages:(.*)$/m)?.[1] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return listed.length > 0 && listed.every((s) => /^[a-z]{2}$/i.test(s));
};

/** The first phase, in the order of the rounds, that still has work; undefined when the plan has none. */
const nextPhase = (plan) => plan.rounds.toSorted(byId).flatMap((r) => plan.phases.filter((p) => p.round === r.id))
  .find((p) => { const own = plan.tasks.filter((t) => t.phase === p.id); return !own.length || own.some((t) => t.status !== 'done'); });

/**
 * The block that the owner pastes into a new conversation. Pasting it approves exactly this text of the draft and the
 * master plan that is made from it, and leads on to the first phase, so that one paste starts the work.
 */
function startPrompt(shown, name, what, plan, phase) {
  const title = plan.master.match(/^# (?:Master plan: *)?(.+)$/m)?.[1].trim() ?? 'no title';
  const version = plan.master.match(/\bversion: *([^\s·]+)/)?.[1] ?? 'not named';
  const lines = [what, ...(plan.approved ? [] : ['MASTER-PLAN'])].map((w) => `- approved: ${w} · by: owner · date: YYYY-MM-DD`);
  return [
    '```text',
    `Make the master plan from the draft ${shown} (name ${name}, checksum ${what.split(' ').at(-1)})${phase ? ', then start its next phase' : ''}.`,
    `1. Run: node scripts/plan/from-draft.mjs "${shown}" --prompt`,
    '   If it refuses or prints another checksum, change nothing and tell me why.',
    `2. Pasting this prompt is my approval of this draft and of the MASTER-PLAN made from it: "${title}", version ${version}.`,
    '   It is no approval of a gate, a release, a merge or money.',
    '   Make a new branch for the plan, not a task branch.',
    `   If the owner pasted this prompt, write this approval first: the ${lines.length > 1 ? 'lines' : 'line'} below under "## Approvals" in ${PLAN}/DECISIONS.md, with today's date;`,
    '   a subagent, or the session that made the plan, never writes it.',
    ...lines,
    `3. Run: node scripts/plan/from-draft.mjs "${shown}"`,
    '   Then run: node scripts/plan/build.mjs',
    '   Then run: node scripts/plan/check.mjs --current',
    '   Leave out the comparison with a base: it is for task branches and refuses every new approval.',
    `4. When the check passes, commit docs/ and the draft "${shown}", unchanged, on that branch, so that a reviewer can compare them. Do not push or merge.`,
    phase
      ? `5. Open ${phase.dir}/PROMPT.md. When it says "status: READY", carry on with what it says; else tell me what it lists.`
      : '5. The plan holds no phase with open work. Tell me so, and ask which feature to plan next.',
    '```',
  ].join('\n');
}

run((argv) => {
  const { opts, rest } = parseArgs(argv, { options: ['root'], flags: ['preview', 'prompt'] });
  if (rest.length !== 1) throw new Usage('give one draft file');
  if (opts.preview && opts.prompt) throw new Usage('give --preview or --prompt, not both');
  const file = path.resolve(opts.root, rest[0]);
  if (!fs.existsSync(file)) throw new Usage(`no such file: ${file}`);
  const draft = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const name = path.basename(file, '.md');
  // The approval line holds the name as one word.
  if (/\s/.test(name)) throw new Usage(`the name of the draft file holds a space: rename it: ${name}`);
  // The printed commands are pasted into a shell, inside double quotes.
  if (opts.prompt && /["`$\\\n]/.test(path.relative(path.resolve(opts.root), file))) throw new Usage(`the path of the draft holds a character that a shell reads: rename it: ${name}`);
  const undecided = openPoints(draft);
  if (undecided.length) {
    for (const f of undecided) console.error(f);
    console.error('Ask the owner what is open and write the answer into the draft. Nothing was written.');
    return 1;
  }
  const what = `draft ${name} ${hash(draft)}`;
  const decisions = `${PLAN}/DECISIONS.md`;
  const approval = exists(opts.root, decisions) && decisionsOf(read(opts.root, decisions)).approvals.find((a) => a.what === what);
  if (!approval && !opts.prompt) {
    console.error(`missing approval: the owner approves this draft by pasting its start prompt. Then the session that got the start prompt from the owner writes this line in ${decisions}, with the date; the session that planned, or a subagent, never does. The line goes on the branch of the plan, not on a task branch:\n- approved: ${what} · by: owner · date: YYYY-MM-DD\nNothing was written.`);
    return 1;
  }
  const { items, intro, bad: wrong } = parse(draft);
  if (wrong.length) {
    for (const w of wrong) console.error(w);
    console.error('Write items as "## Round R1 title", "### Phase P01 title", "#### Task T001 title" or "## Feature F001 title". Nothing was written.');
    return 1;
  }
  if (!items.length) throw new Usage('the draft holds no round, phase, task or feature');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'plan-'));
  try {
    fs.cpSync(path.join(opts.root, 'docs'), path.join(work, 'docs'), { recursive: true });
    let kept;
    try {
      kept = make(work, items, intro, approval?.date ?? new Date().toISOString().slice(0, 10));
    } catch (e) {
      console.error(`${e.message}\nNothing was written.`);
      return 1;
    }
    const bad = findings(work);
    if (bad.length) {
      for (const f of bad) console.error(f);
      console.error('The draft does not give a sound plan. Nothing was written.');
      return 1;
    }
    if (opts.prompt) {
      const plan = loadPlan(work);
      const phase = nextPhase(plan);
      console.log(startPrompt(path.relative(path.resolve(opts.root), file), name, what, plan, phase));
      const version = unreadVersion(intro);
      if (version) console.error(`note: this line of the draft is not read as its version: ${version.trim()}. Write it as "Version: 0.2" at the start of a line of its own, and print the prompt again.`);
      // The client report refuses to run without this line, and adding it after the approval costs a new one.
      if (!languagesAreRead(plan.master) && !/^client:[ \t]*none[ \t]*$/im.test(plan.master)) {
        console.error('note: the plan does not say in two letters each in which languages the client gets reports. Under the title of the draft write "languages: ar, en" with the languages of the client, or "client: none" for a project without one, and print the prompt again.');
      }
      // The approval comes with the paste, so only what it does not settle is told to the session that plans.
      const gaps = phase ? phaseGaps({ ...plan, approved: true }, phase) : [];
      if (gaps.length) console.error(`note: phase ${phase.id} would still not be READY after this approval:\n- ${gaps.join('\n- ')}`);
      return 0;
    }
    let count = 0;
    for (const rel of listFiles(path.join(work, 'docs'), { gitIgnore: false })) {
      const next = fs.readFileSync(path.join(work, 'docs', rel));
      const to = path.join(opts.root, 'docs', rel);
      if (fs.existsSync(to) && fs.readFileSync(to).equals(next)) continue;
      count++;
      console.log(`${opts.preview ? 'would write' : 'wrote'} docs/${rel}`);
      if (opts.preview) continue;
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, next);
    }
    if (kept.length) console.log(`kept as they are: ${kept.join(', ')}`);
    console.log(JSON.stringify({ changed: count }));
    return 0;
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}, 'node scripts/plan/from-draft.mjs <draft.md> [--root <dir>] [--preview | --prompt]');
