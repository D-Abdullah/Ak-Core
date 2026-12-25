#!/usr/bin/env node
// Writes the report for the client from the state of the features and from what each feature page says under
// "## For the client". It invents no sentence and translates nothing: what is missing is named to you and left
// out. It sends nothing; "sent" only keeps a copy of what you say you sent.
// Exit codes: 0 = done (or shown with --preview); 1 = refused, nothing written; 2 = usage error.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Usage, escapeRe, parseArgs } from '../docs/lib.mjs';
import { requirements } from '../plan/gaps.mjs';
import { section } from '../plan/model.mjs';
import { build } from '../plan/build.mjs';
import { Change, command, dateOf, dirOf, featureOf, flat, isReady, notesOf, projectPlan, refuse, settingsOf, tasksOf } from './lib.mjs';
import { merge, segmentsOf } from './markers.mjs';
import { record } from './state.mjs';

const USAGE = `node scripts/report/client.mjs [update] | check | take-out <feature ID> | put-back <feature ID> | sent <YYYY-MM-DD>
Options: [--date YYYY-MM-DD] [--preview] [--root <dir>]
"sent" keeps a copy of the report as it is and records its features as sent. Run it only after you sent the report: the command cannot know who types it or what was really sent. Nothing is sent by it.`;

const HOME = 'docs/01-client';
const STATE = `${HOME}/report.json`;
const COPIES = 'docs/14-releases/reports';
const reportFile = (lang) => `${HOME}/REPORT-${lang}.md`;

/** The words of the report itself. A language that is not here gets no report until its words are added. */
const WORDS = {
  en: { title: 'Project report', date: 'Date', since: 'New since the last report', first: 'This is the first report.', nothing: 'Nothing.', ready: 'Ready', try: 'Try it', running: 'In progress now', next: 'Next', need: 'What we need from you' },
  ar: { title: 'تقرير المشروع', date: 'التاريخ', since: 'الجديد منذ آخر تقرير', first: 'هذا أول تقرير.', nothing: 'لا شيء.', ready: 'جاهز', try: 'جرّبها', running: 'قيد التنفيذ الآن', next: 'التالي', need: 'ما نحتاجه منكم' },
};

// Words of the team's own work that a client should not read. Product words are not on this list.
const INSIDE = /\b(codex|claude|anthropic|openai|gpt|copilot|grok|github|pull request|PR ?#?\d+|commit|branch|merge|refactor|backlog|sprint)\b|agent\/|#\d+/i;
const CODE = /(?<![\p{L}\p{N}])([A-Z]{1,8}[-_.]\d+|[A-Z]{1,8}\d{2,})(?![\p{L}\p{N}])/u;

/** The first word in the text that only the team should read, or null. */
function insideWord(text, ids) {
  const own = ids.find((id) => new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(id)}(?![\\p{L}\\p{N}])`, 'iu').test(text));
  return own ?? text.match(CODE)?.[0] ?? text.match(INSIDE)?.[0] ?? null;
}

/** Text of a file made harmless in Markdown: it cannot open a link, a tag, a table or a marker. */
const safe = (text) => flat(text).replace(/[\\`*_[\]<>|!]/g, '\\$&').replace(/^([#+-])/, '\\$1');

/** What a feature page says to the client, per language: name, sentence, steps and needs. */
function clientText(f) {
  const out = { link: null, picture: null, languages: {} };
  let lang = null;
  for (const line of section(f.text, 'For the client') ?? []) {
    const sub = line.match(/^###\s+([a-z]{2})\s*$/i);
    if (sub) { lang = sub[1].toLowerCase(); out.languages[lang] ??= { name: null, sentence: null, steps: [], needs: [] }; continue; }
    const key = line.match(/^(?:- )?(link|picture|name|sentence|need):\s*(.*?)\s*$/);
    const step = line.match(/^\s*\d+\.\s+(.*?)\s*$/);
    if (key && !lang && (key[1] === 'link' || key[1] === 'picture')) out[key[1]] = key[2] || null;
    else if (key && lang && key[2]) {
      if (key[1] === 'need') out.languages[lang].needs.push(key[2]);
      else if (key[1] === 'name' || key[1] === 'sentence') out.languages[lang][key[1]] = key[2];
    } else if (step && lang && step[1]) out.languages[lang].steps.push(step[1]);
  }
  return out;
}

/** The picture of a feature: a PNG or JPEG file inside its own folder, or the reason why not. */
function pictureOf(root, f, name) {
  if (!name) return { why: 'no picture' };
  const dir = dirOf(f);
  const rel = path.posix.normalize(path.posix.join(dir, name));
  if (!rel.startsWith(`${dir}/`)) return { why: `the picture ${flat(name)} is not inside the feature folder` };
  const full = path.join(root, rel);
  const stat = fs.lstatSync(full, { throwIfNoEntry: false });
  if (!stat?.isFile() || !fs.realpathSync(full).startsWith(`${fs.realpathSync(path.join(root, dir))}${path.sep}`)) return { why: `the picture ${flat(name)} is missing or is a link` };
  const bytes = fs.readFileSync(full);
  const ext = bytes.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : bytes.subarray(0, 3).toString('hex') === 'ffd8ff' ? 'jpg' : null;
  if (!ext) return { why: `${flat(name)} is not a PNG or JPEG picture` };
  return { bytes, name: `${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.${ext}` };
}

const LINK = /^https:\/\/[^\s<>()[\]"'`\\@]+$/;
const short = (id) => createHash('sha256').update(id).digest('hex').slice(0, 8);

function stateOfReport(change) {
  const raw = change.read(STATE);
  if (raw === null) return { takenOut: [], held: {}, date: null, content: null };
  try {
    const s = JSON.parse(raw);
    return { takenOut: s.takenOut ?? [], held: s.held ?? {}, date: s.date ?? null, content: s.content ?? null };
  } catch { return refuse(`${STATE} cannot be read: repair it or delete it`); }
}

/** The newest copy that was sent, with the features it showed. */
function lastSent(root) {
  const dir = path.join(root, COPIES);
  const days = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => fs.existsSync(path.join(dir, d, 'sent.json'))).sort() : [];
  if (!days.length) return null;
  try { return { date: days.at(-1), features: JSON.parse(fs.readFileSync(path.join(dir, days.at(-1), 'sent.json'), 'utf8')).features ?? [] }; } catch { return refuse(`${COPIES}/${days.at(-1)}/sent.json cannot be read`); }
}

/** Features in three groups, without the ones that were taken out or whose texts are not complete. */
function collect(root, plan, languages, takenOut) {
  const missing = [];
  const ids = [...plan.rounds, ...plan.phases, ...plan.tasks, ...plan.features].map((x) => x.id).concat([...requirements(plan).keys()]);
  const groups = { ready: [], running: [], next: [], need: [] };
  for (const f of plan.features) {
    if (takenOut.includes(f.id)) continue;
    const tasks = tasksOf(plan, f);
    const group = isReady(plan, f) ? 'ready' : tasks.some((t) => t.status === 'running' || t.status === 'done') ? 'running' : tasks.length ? 'next' : null;
    const text = clientText(f);
    const why = [];
    const check = (value, what) => {
      if (!value) return why.push(`${what} is missing`);
      const word = insideWord(value, ids);
      if (word) why.push(`${what} holds the internal word "${flat(word)}"`);
    };
    const asks = languages.filter((l) => text.languages[l]?.needs.length);
    if (asks.length) {
      const count = text.languages[asks[0]].needs.length;
      if (languages.some((l) => (text.languages[l]?.needs.length ?? 0) !== count)) missing.push(`${f.id}: "need" lines are not there in every language`);
      else {
        const before = why.length;
        for (const l of languages) for (const n of text.languages[l].needs) check(n, `a "need" line (${l})`);
        if (why.length === before) groups.need.push({ f, text });
        else missing.push(...why.splice(before).map((w) => `${f.id}: ${w}`));
      }
    }
    if (!group) continue;
    let picture = null;
    for (const l of languages) {
      const t = text.languages[l];
      check(t?.name, `name (${l})`);
      if (group !== 'ready') continue;
      check(t?.sentence, `sentence (${l})`);
      if (!t?.steps.length) why.push(`steps (${l}) are missing`);
      else for (const step of t.steps) check(step, `a step (${l})`);
    }
    if (group === 'ready') {
      if (!text.link || !LINK.test(text.link)) why.push(text.link ? 'the link is not a plain https address' : 'the link is missing');
      else check(text.link, 'the link');
      picture = pictureOf(root, f, text.picture);
      if (picture.why) why.push(picture.why);
    }
    if (why.length) missing.push(`${f.id} is left out: ${why.join('; ')}`);
    else groups[group].push({ f, text, picture });
  }
  return { groups, missing };
}

/** The parts of one language, in their order. The names say nothing about the features to whoever reads the file. */
function partsFor(lang, groups, sent, date) {
  const w = WORDS[lang];
  const names = (items) => items.map(({ text }) => `- ${safe(text.languages[lang].name)}`).join('\n') || w.nothing;
  const fresh = groups.ready.filter(({ f }) => !sent?.features.includes(f.id));
  const parts = [
    { name: 'head', body: `# ${w.title}\n\n${w.date}: ${date}` },
    { name: 'new', body: `## ${w.since}\n\n${sent ? names(fresh) : w.first}` },
    { name: 'ready', body: `## ${w.ready}${groups.ready.length ? '' : `\n\n${w.nothing}`}` },
  ];
  for (const { f, text, picture } of groups.ready) {
    const t = text.languages[lang];
    parts.push({ name: `f-${short(f.id)}`, body: [`### ${safe(t.name)}`, '', safe(t.sentence), '', `![${safe(t.name)}](report-pictures/${picture.name})`, '', `[${w.try}](${text.link})`, '',
      ...t.steps.map((s, i) => `${i + 1}. ${safe(s)}`)].join('\n') });
  }
  const needs = groups.need.flatMap(({ text }) => text.languages[lang].needs.map((n) => `- ${safe(n)}`));
  parts.push({ name: 'running', body: `## ${w.running}\n\n${names(groups.running)}` }, { name: 'next', body: `## ${w.next}\n\n${names(groups.next)}` },
    { name: 'need', body: `## ${w.need}\n\n${needs.join('\n') || w.nothing}` });
  return parts;
}

/** The index block in a folder page, so that the document check can reach the report. */
function index(change, page, links) {
  const now = change.read(page) ?? '';
  change.put(page, merge(now, [{ name: 'index', body: links.join('\n') }], {}, page).text);
}

/** The languages of the report, or a refusal that says what to add. */
export function reportLanguages(plan) {
  const { client, languages } = settingsOf(plan);
  if (!client) refuse('this project has no client (client: none in MASTER-PLAN.md): there is no client report');
  if (!languages.length) refuse('name the languages of the report in MASTER-PLAN.md, such as "languages: ar, en"');
  const unknown = languages.filter((l) => !WORDS[l]);
  if (unknown.length) refuse(`the report has no words for ${unknown.join(', ')}: add them to WORDS in scripts/report/client.mjs`);
  return languages;
}

/** Stops before anything is written when a report page has damaged markers. */
export function checkPages(root) {
  for (const lang of Object.keys(WORDS)) {
    const full = path.join(root, reportFile(lang));
    if (fs.existsSync(full)) segmentsOf(fs.readFileSync(full, 'utf8'), reportFile(lang));
  }
}

/** Puts the up-to-date report into `change`. Returns what was left out and which parts a person changed. */
export function report(root, change, { date, takeOut, putBack } = {}) {
  const plan = projectPlan(root);
  const languages = reportLanguages(plan);
  const state = stateOfReport(change);
  if (takeOut) { featureOf(plan, takeOut); state.takenOut = [...new Set([...state.takenOut, takeOut])].sort(); }
  if (putBack) {
    if (!state.takenOut.includes(putBack)) refuse(`${flat(putBack)} was not taken out`);
    state.takenOut = state.takenOut.filter((x) => x !== putBack);
  }
  const { groups, missing } = collect(root, plan, languages, state.takenOut);
  const sent = lastSent(root);
  // The date moves only when what the report says moves.
  const content = createHash('sha256').update(JSON.stringify(languages.map((l) => partsFor(l, groups, sent, '')))).digest('hex');
  state.date = content === state.content && !date ? state.date : dateOf(date);
  state.content = content;
  const changed = [];
  for (const lang of languages) {
    const file = reportFile(lang);
    const now = change.read(file);
    if (now?.trim() && !segmentsOf(now, file).some((s) => s.name)) refuse(`${file} has no built parts: it was not written by this command. Move it away first`);
    state.held[lang] ??= {};
    const merged = merge(now ?? '', partsFor(lang, groups, sent, state.date), state.held[lang], file);
    change.put(file, merged.text);
    changed.push(...merged.changed.map((name) => `${file}: ${name}`));
  }
  for (const { picture } of groups.ready) change.put(`${HOME}/report-pictures/${picture.name}`, picture.bytes);
  change.put(STATE, `${JSON.stringify(state, null, 2)}\n`);
  index(change, `${HOME}/README.md`, languages.map((l) => `- [REPORT-${l}.md](REPORT-${l}.md)`));
  return { plan, languages, groups, missing, changed };
}

/** What the owner should know before sending: what was not looked at, open faults, and what is left out. */
function beforeSending({ plan, groups, missing, changed }) {
  const notLooked = groups.ready.filter(({ f }) => !f.head.looked).map(({ f }) => `${f.id} ${flat(f.title)}`);
  const faults = plan.features.flatMap((f) => notesOf(plan.root, f).filter((n) => n.kind === 'fault' && plan.tasks.find((t) => t.id === n.task)?.status !== 'done')
    .map((n) => `${f.id} note ${n.number} (${n.status}${n.task ? `, ${n.task}` : ''})`));
  const lines = [`Ready and not looked at by you: ${notLooked.join(', ') || 'none'}`, `Open faults: ${faults.join(', ') || 'none'}`];
  if (missing.length) lines.push(`Not in the report:\n${missing.map((m) => `- ${m}`).join('\n')}`);
  if (changed.length) lines.push(`Changed by a person and left as it is:\n${changed.map((c) => `- ${c}`).join('\n')}`);
  console.log(lines.join('\n'));
}

/** Keeps the report as it was sent, in a folder of its date that is never written twice. */
function sentOn(root, date, preview) {
  const plan = projectPlan(root);
  const languages = reportLanguages(plan);
  checkPages(root);
  const fresh = new Change(root);
  const result = report(root, fresh);
  const copy = new Change(root);
  const dir = `${COPIES}/${date}`;
  const shown = result.groups.ready;
  const stale = languages.filter((l) => fresh.read(reportFile(l)) !== copy.read(reportFile(l)));
  const done = fs.existsSync(path.join(root, dir, 'sent.json'))
    && languages.every((l) => copy.read(reportFile(l)) === copy.read(`${dir}/REPORT-${l}.md`));
  if (done) { console.log(`the report of ${date} is kept already: nothing to do`); return 0; }
  if (fs.existsSync(path.join(root, dir))) refuse(`${dir} exists: a sent report is never overwritten`);
  if (stale.length) refuse(`the report is out of date (${stale.join(', ')}): run "client.mjs update", read it, then send it`);
  for (const lang of languages) copy.put(`${dir}/REPORT-${lang}.md`, copy.read(reportFile(lang)));
  for (const { picture } of shown) copy.put(`${dir}/report-pictures/${picture.name}`, picture.bytes);
  copy.put(`${dir}/sent.json`, `${JSON.stringify({ date, features: shown.map(({ f }) => f.id) }, null, 2)}\n`);
  const kept = [...(fs.existsSync(path.join(root, COPIES)) ? fs.readdirSync(path.join(root, COPIES)) : []), date];
  index(copy, 'docs/14-releases/README.md', [...new Set(kept)].sort().flatMap((d) => languages.map((l) => `- [Report sent ${d}, ${l}](reports/${d}/REPORT-${l}.md)`)));
  if (shown.length) record(root, 'sent', shown.map(({ f }) => f.id), date, copy);
  beforeSending(result);
  if (copy.apply(preview).length && !preview) build(root);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  command((argv) => {
    const { opts, rest } = parseArgs(argv, { options: ['root', 'date'], flags: ['preview'] });
    const [verb = 'update', arg] = rest;
    const takes = { update: 0, check: 0, 'take-out': 1, 'put-back': 1, sent: 1 };
    if (!Object.hasOwn(takes, verb) || rest.length > takes[verb] + 1 || (takes[verb] && !arg)) throw new Usage('unknown command');
    if (verb === 'sent') return sentOn(opts.root, dateOf(arg), opts.preview);
    checkPages(opts.root);
    const change = new Change(opts.root);
    const result = report(opts.root, change, { date: opts.date && dateOf(opts.date), takeOut: verb === 'take-out' ? arg : undefined, putBack: verb === 'put-back' ? arg : undefined });
    if (verb !== 'check') change.apply(opts.preview);
    beforeSending(result);
    return 0;
  }, USAGE);
}
