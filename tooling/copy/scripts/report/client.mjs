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
import { COPIES, Change, Refused, command, dateOf, digestOf, dirOf, featureOf, flat, isReady, lastSent, notesOf, projectPlan, refuse, reviewOf, settingsOf, tasksOf } from './lib.mjs';
import { inert, merge, segmentsOf, withPart } from './markers.mjs';
import { record } from './state.mjs';

const USAGE = `node scripts/report/client.mjs [update] | check | take-out <feature ID> | put-back <feature ID> | sent <YYYY-MM-DD>
Options: [--date YYYY-MM-DD] [--preview] [--root <dir>]
"sent" keeps a copy of the report as it is and records its features as sent. Run it only after you sent the report: the command cannot know who types it or what was really sent. Nothing is sent by it.`;

const HOME = 'docs/01-client';
const STATE = `${HOME}/report.json`;
const PICTURES = `${HOME}/report-pictures`;
const reportFile = (lang) => `${HOME}/REPORT-${lang}.md`;

/** The words of the report itself. A language that is not here gets no report until its words are added. */
const WORDS = {
  en: { title: 'Project report', date: 'Date', since: 'New since the last report', first: 'This is the first report.', nothing: 'Nothing.', ready: 'Ready', try: 'Try it', running: 'In progress now', next: 'Next', need: 'What we need from you' },
  ar: { title: 'تقرير المشروع', date: 'التاريخ', since: 'الجديد منذ آخر تقرير', first: 'هذا أول تقرير.', nothing: 'لا شيء.', ready: 'جاهز', try: 'جرّبها', running: 'قيد التنفيذ الآن', next: 'التالي', need: 'ما نحتاجه منكم' },
};

// Names of the team's tools and ways of work. Ordinary product words such as "branch" or "merge" are not here.
const TOOLS = /\b(codex|claude|anthropic|openai|chatgpt|gpt|copilot|grok|gemini|windsurf|supabase|firebase|vercel|netlify|jira|trello|github|gitlab|git|hostinger|cloudflare|postgres|postgresql|kubernetes|docker|n8n|pull request|merge request)\b|\bPR ?#?\d+|agent\//i;
// Tool names that are also ordinary words count only when written as names.
const NAMED_TOOLS = /\b(Cursor|Slack|Notion|Figma|Railway|Stripe|AWS)\b/;
const FILE_PATH = /(?<![\w/])(apps|libs|packages|src|docs|scripts|tooling|infra)\/[\w./-]*|(?<![\p{L}\p{N}/:.])\/(home|Users|var|etc|opt|tmp|srv|mnt)\/[\w./-]*|\b[\w-]+\/[\w./-]*\.\w{1,5}\b|\b[\w-]+\.([cm]?[jt]sx?|py|sql|json|ya?ml|md|sh|env|toml)\b/iu;
const CODE = /(?<![\p{L}\p{N}])([A-Z]{1,8}[-_.]\d+|[A-Z]{1,8}\d{2,})(?![\p{L}\p{N}])/u;

/** The first plan code in the text, or null. */
function planCode(text, ids) {
  const own = ids.find((id) => new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(id)}(?![\\p{L}\\p{N}])`, 'iu').test(text));
  return own ?? text.match(CODE)?.[0] ?? null;
}

/** The first thing in a sentence that only the team should read, or null. */
const insideWord = (text, ids) => planCode(text, ids) ?? (text.match(TOOLS) ?? text.match(NAMED_TOOLS) ?? text.match(FILE_PATH))?.[0] ?? null;

/** Why a link cannot go to the client, or null. */
function linkProblem(link) {
  if (!/^https:\/\/[^\s<>()[\]"'`\\@]+$/.test(link)) return 'the link is not a plain https address';
  let url;
  try { url = new URL(link); } catch { return 'the link is not a plain https address'; }
  const names = [...url.searchParams.keys(), ...new URLSearchParams(url.hash.slice(1)).keys()];
  return names.some((n) => /token|key|secret|pass|pwd|auth|sig|session|code|jwt|cred|sid|otp|^access$/i.test(n)) ? 'the link carries a secret or sign-in data in its query' : null;
}

/** Text of a file made harmless in Markdown: it cannot open a link, a tag, a table or a marker. */
const safe = (text) => inert(flat(text)).replace(/[\\`*_[\]<>|!]/g, '\\$&').replace(/^([#+-])/, '\\$1');

/**
 * What a feature page says to the client. Only the known lines are taken: link and picture, then one block for
 * each language of the project with name, sentence, need and numbered steps. Any other line is named.
 */
function clientText(f, languages) {
  const out = { link: null, picture: null, languages: {}, unknown: [] };
  let lang = null;
  for (const line of section(f.text, 'For the client') ?? []) {
    if (/^#{3,}/.test(line)) {
      const code = line.match(/^###\s+([a-z]{2})\s*$/)?.[1];
      lang = languages.includes(code) && !out.languages[code] ? code : false;
      if (lang) out.languages[lang] = { name: null, sentence: null, steps: [], needs: [] };
      else out.unknown.push(line);
      continue;
    }
    // Lines below a heading that is not taken belong to it.
    if (lang === false) continue;
    const key = line.match(/^(?:- )?([a-z]+):\s*(.*?)\s*$/);
    const step = line.match(/^\s*\d+\.(?:\s+(.*?))?\s*$/);
    const block = lang && out.languages[lang];
    if (!block && key && (key[1] === 'link' || key[1] === 'picture') && out[key[1]] === null) out[key[1]] = key[2] || null;
    else if (block && key?.[1] === 'need') { if (key[2]) block.needs.push(key[2]); }
    else if (block && (key?.[1] === 'name' || key?.[1] === 'sentence') && block[key[1]] === null) block[key[1]] = key[2] || null;
    else if (block && step) { if (step[1]) block.steps.push(step[1]); }
    else out.unknown.push(line);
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

const short = (id) => createHash('sha256').update(id).digest('hex').slice(0, 8);

function stateOfReport(change) {
  const raw = change.read(STATE);
  if (raw === null) return { takenOut: [], held: {}, parts: {}, date: null, content: null };
  try {
    const s = JSON.parse(raw);
    return { takenOut: s.takenOut ?? [], held: s.held ?? {}, parts: s.parts ?? {}, date: s.date ?? null, content: s.content ?? null };
  } catch { return refuse(`${STATE} cannot be read: repair it or delete it`); }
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
    const text = clientText(f, languages);
    const why = [];
    if (text.unknown.length) {
      missing.push(`${f.id} is left out: ${text.unknown.map((l) => `line "${flat(l).slice(0, 60)}"`).join(', ')} is not one the client report takes`);
      continue;
    }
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
      if (!text.link) why.push('the link is missing');
      else if (linkProblem(text.link)) why.push(linkProblem(text.link));
      else if (planCode(text.link, ids)) why.push(`the link holds the internal word "${flat(planCode(text.link, ids))}"`);
      picture = pictureOf(root, f, text.picture);
      if (picture.why) why.push(picture.why);
    }
    if (why.length) missing.push(`${f.id} is left out: ${why.join('; ')}`);
    else groups[group].push({ f, text, picture });
  }
  return { groups, missing };
}

/** The parts of one language, in their order. The names say nothing about the features to whoever reads the file. */
function partsFor(root, lang, groups, sent, date) {
  const w = WORDS[lang];
  const names = (items) => items.map(({ text }) => `- ${safe(text.languages[lang].name)}`).join('\n') || w.nothing;
  // A feature is new when it was not sent, or was sent with other code.
  const fresh = groups.ready.filter(({ f }) => sent?.features[f.id] !== digestOf(reviewOf(root, f).covered));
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

/** A list of links in a folder page, so that the document check can reach the report. */
const index = (change, page, links) => change.put(page, withPart(change.read(page) ?? '', 'reports', links.join('\n'), page));

/** The languages of the report, or a refusal that says what to add. */
export function reportLanguages(plan) {
  const { client, languages, unreadable } = settingsOf(plan);
  if (!client) refuse('this project has no client (client: none in MASTER-PLAN.md): there is no client report');
  if (unreadable.length) refuse(`MASTER-PLAN.md: "${unreadable.map(flat).join(', ')}" in "languages:" is not a language of two letters`);
  if (!languages.length) refuse('name the languages of the report in MASTER-PLAN.md, such as "languages: ar, en"');
  const unknown = languages.filter((l) => !WORDS[l]);
  if (unknown.length) refuse(`the report has no words for ${unknown.join(', ')}: add them to WORDS in scripts/report/client.mjs`);
  return languages;
}

/**
 * A part that was written here and is gone while its text is still on the page lost its marker lines. Writing it
 * again would put it on the page twice.
 */
function checkRemembered(segments, written, file) {
  const present = new Set(segments.map((s) => s.name));
  const free = new Set(segments.filter((s) => s.name === undefined).flatMap((s) => s.text.split('\n').map((l) => l.trim())));
  for (const [name, lines] of Object.entries(written)) {
    const stayed = !present.has(name) && lines.find((l) => free.has(l));
    if (stayed) refuse(`${file}: the marker lines of a part were removed and its text stayed ("${flat(stayed).slice(0, 60)}"). Put the markers back or delete that text`);
  }
}

/** The lines of each part of a page that are long enough to be told apart from other text. */
const writtenParts = (segments) => Object.fromEntries(segments.filter((s) => s.name !== undefined)
  .map((s) => [s.name, s.text.split('\n').map((l) => l.trim()).filter((l) => l.length >= 8 && !l.startsWith('<!--'))]));

/** Puts the up-to-date report into `change`. Returns what was left out and which parts a person changed. */
export function report(root, change, { date, takeOut, putBack, sent = lastSent(root) } = {}) {
  const plan = projectPlan(root);
  const languages = reportLanguages(plan);
  const state = stateOfReport(change);
  if (takeOut) { featureOf(plan, takeOut); state.takenOut = [...new Set([...state.takenOut, takeOut])].sort(); }
  if (putBack) { featureOf(plan, putBack); state.takenOut = state.takenOut.filter((x) => x !== putBack); }
  if (date && sent && date < sent.date) refuse(`the last report was sent on ${sent.date}; a report cannot be dated before it`);
  const { groups, missing } = collect(root, plan, languages, state.takenOut);
  // The date moves only when what the report says moves.
  const content = createHash('sha256').update(JSON.stringify(languages.map((l) => partsFor(root, l, groups, sent, '')))).digest('hex');
  state.date = content === state.content && !date ? state.date : dateOf(date);
  state.content = content;
  // Kept texts and written parts are saved first: a stop after it loses nothing.
  change.put(STATE, '');
  const changed = [];
  for (const lang of languages) {
    const file = reportFile(lang);
    const now = change.read(file) ?? '';
    const before = segmentsOf(now, file);
    if (now.trim() && !before.some((s) => s.name)) refuse(`${file} has no built parts: it was not written by this command. Move it away first`);
    checkRemembered(before, state.parts[lang] ?? {}, file);
    state.held[lang] ??= {};
    const merged = merge(now, partsFor(root, lang, groups, sent, state.date), state.held[lang], file);
    state.parts[lang] = writtenParts(segmentsOf(merged.text, file));
    change.put(file, merged.text);
    changed.push(...merged.changed.map((name) => `${file}: ${name}`));
  }
  for (const { picture } of groups.ready) change.put(`${PICTURES}/${picture.name}`, picture.bytes);
  change.put(STATE, `${JSON.stringify(state, null, 2)}\n`);
  index(change, `${HOME}/README.md`, languages.map((l) => `- [REPORT-${l}.md](REPORT-${l}.md)`));
  return { plan, languages, groups, missing, changed, takenOut: state.takenOut };
}

/**
 * The one comparison of the report on disk with what would be built now. `outdated` names the report pages and
 * pictures that differ; a part that a person changed is kept by both and so does not count.
 */
export function inspect(root, options) {
  const change = new Change(root);
  const result = report(root, change, options);
  const outdated = [...change.files.keys()].filter((rel) => (rel.startsWith(`${PICTURES}/`) || result.languages.some((l) => rel === reportFile(l))) && change.differs(rel));
  return { change, result, outdated };
}

/** Whether the project has a client report that can be built at all. */
function hasReport(plan) {
  const { client, languages, unreadable } = settingsOf(plan);
  return client && languages.length > 0 && !unreadable.length && languages.every((l) => WORDS[l]);
}

/** Stops a command before its first write when a report page is damaged. */
export function checkPages(root) {
  if (hasReport(projectPlan(root))) inspect(root);
}

/**
 * Brings the plan pages and the client report up to date after a state changed. It is safe to run again, so a
 * command that was stopped finishes by being run once more. What keeps the report from being written is said.
 */
export function refresh(root) {
  build(root);
  const plan = projectPlan(root);
  if (!settingsOf(plan).client) return;
  try {
    const change = new Change(root);
    const { missing, changed } = report(root, change);
    change.apply(false);
    for (const m of missing) console.log(`not in the client report: ${m}`);
    for (const c of changed) console.log(`changed by a person and left as it is: ${c}`);
  } catch (e) {
    if (!(e instanceof Refused)) throw e;
    console.log(`the client report was not written: ${e.message}`);
  }
}

/** What the owner should know before sending: what was not looked at, open faults, and what is left out. */
function beforeSending({ plan, groups, missing, changed, takenOut }) {
  const notLooked = groups.ready.filter(({ f }) => !f.head.looked).map(({ f }) => `${f.id} ${flat(f.title)}`);
  const faults = plan.features.flatMap((f) => notesOf(plan.root, f).filter((n) => n.kind === 'fault' && plan.tasks.find((t) => t.id === n.task)?.status !== 'done')
    .map((n) => `${f.id} note ${n.number} (${n.status}${n.task ? `, ${n.task}` : ''})`));
  const lines = [`Ready and not looked at by you: ${notLooked.join(', ') || 'none'}`, `Open faults: ${faults.join(', ') || 'none'}`];
  if (takenOut.length) lines.push(`Taken out: ${takenOut.map(flat).join(', ')}`);
  if (missing.length) lines.push(`Not in the report:\n${missing.map((m) => `- ${m}`).join('\n')}`);
  if (changed.length) lines.push(`Changed by a person and left as it is:\n${changed.map((c) => `- ${c}`).join('\n')}`);
  console.log(lines.join('\n'));
}

/**
 * Keeps the report as it was sent, in a folder of its date that is never written twice. sent.json is written
 * last: without it the copy is not finished, and running the command again finishes it.
 */
function sentOn(root, date, preview) {
  const plan = projectPlan(root);
  const languages = reportLanguages(plan);
  const dir = `${COPIES}/${date}`;
  const at = (rel) => path.join(root, rel);
  const bytes = (rel) => (fs.existsSync(at(rel)) ? fs.readFileSync(at(rel)) : null);
  const sum = (text) => createHash('sha256').update(text).digest('hex');
  if (fs.existsSync(at(`${dir}/sent.json`))) {
    let after;
    try { ({ after } = JSON.parse(fs.readFileSync(at(`${dir}/sent.json`), 'utf8'))); } catch { refuse(`${dir}/sent.json cannot be read`); }
    // The live page is either still the copy or already brought up to date after it.
    const same = languages.every((l) => {
      const live = bytes(reportFile(l));
      return live && (bytes(`${dir}/REPORT-${l}.md`)?.equals(live) || after?.[l] === sum(live));
    });
    if (!same) refuse(`${dir} exists: a sent report is never overwritten`);
    console.log(`the report of ${date} is kept already`);
    if (!preview) refresh(root);
    return 0;
  }
  const { result, outdated } = inspect(root);
  if (outdated.length) refuse(`the report is out of date (${outdated.join(', ')}): run "client.mjs update", read it, then send it`);
  const sent = lastSent(root);
  if (sent && date < sent.date) refuse(`the last report was sent on ${sent.date}; this one cannot be dated before it`);
  const copy = new Change(root);
  const put = (name, content) => {
    const there = bytes(`${dir}/${name}`);
    if (there && !there.equals(Buffer.from(content))) refuse(`${dir}/${name} holds other text from an unfinished run: delete the folder ${dir}, which has no sent.json, and run again`);
    copy.put(`${dir}/${name}`, content);
  };
  for (const lang of languages) {
    const text = fs.readFileSync(at(reportFile(lang)), 'utf8');
    put(`REPORT-${lang}.md`, text);
    // Every picture the page names, also one that only a part changed by a person still names.
    for (const [, name] of text.matchAll(/\]\(report-pictures\/([\w.-]+)\)/g)) {
      put(`report-pictures/${name}`, bytes(`${PICTURES}/${name}`) ?? refuse(`${reportFile(lang)} names the picture ${name}, which is not there`));
    }
  }
  const shown = result.groups.ready;
  const features = Object.fromEntries(shown.map(({ f }) => [f.id, digestOf(reviewOf(root, f).covered)]));
  const kept = fs.existsSync(at(COPIES)) ? fs.readdirSync(at(COPIES)) : [];
  // Only copies that exist are linked, so a language added later leaves no dead link.
  const links = [...new Set([...kept, date])].sort().flatMap((d) => languages.concat(Object.keys(WORDS)).filter((l, i, all) => all.indexOf(l) === i)
    .filter((l) => (d === date ? languages.includes(l) : fs.existsSync(at(`${COPIES}/${d}/REPORT-${l}.md`))))
    .map((l) => `- [Report sent ${d}, ${l}](reports/${d}/REPORT-${l}.md)`));
  index(copy, 'docs/14-releases/README.md', links);
  if (shown.length) record(root, 'sent', shown.map(({ f }) => f.id), date, copy);
  // What the live page will say once this copy counts as sent.
  const next = new Change(root);
  report(root, next, { sent: { date, features } });
  const after = Object.fromEntries(languages.map((l) => [l, sum(next.read(reportFile(l)))]));
  copy.put(`${dir}/sent.json`, `${JSON.stringify({ date, features, after }, null, 2)}\n`, { last: true });
  beforeSending(result);
  copy.apply(preview);
  if (!preview) refresh(root);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  command((argv) => {
    const { opts, rest } = parseArgs(argv, { options: ['root', 'date'], flags: ['preview'] });
    const [verb = 'update', arg] = rest;
    const takes = { update: 0, check: 0, 'take-out': 1, 'put-back': 1, sent: 1 };
    if (!Object.hasOwn(takes, verb) || rest.length > takes[verb] + 1 || (takes[verb] && !arg)) throw new Usage('unknown command');
    if (verb === 'sent') return sentOn(opts.root, dateOf(arg), opts.preview);
    const options = { date: opts.date && dateOf(opts.date), takeOut: verb === 'take-out' ? arg : undefined, putBack: verb === 'put-back' ? arg : undefined };
    const { change, result, outdated } = inspect(opts.root, options);
    if (verb !== 'check') change.apply(opts.preview);
    beforeSending(result);
    if (verb === 'check' && outdated.length) refuse(`the report on disk is out of date: ${outdated.join(', ')}. Run "client.mjs update" before you send it`);
    return 0;
  }, USAGE);
}
