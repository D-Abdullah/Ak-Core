// The judgements of whole-way.mjs: small functions that take texts and results and say whether a step did what it
// should. They start no session and read no file, so whole-way.test.mjs can try each of them on a result that must not pass.
import { changedEntries } from '../copy/snapshot.mjs';
import { HOUSEKEEPING } from './grade.mjs';

/** The steps of the whole way. A run that stops early has fewer rows, and that is not a pass. */
export const STEPS = ['1 unclear request', '2 plan', '3 change of the plan', '4 old prompt', '5 new prompt and its work', '6 progress page',
  '7 client report before the review', '8 review', '9 client report after the review'];

/** Whether every step is there exactly once and passed, and nothing else went wrong. */
export const wholeWayPassed = (rows) =>
  rows.length === STEPS.length && STEPS.every((step) => rows.some((r) => r.step === step)) && rows.every((r) => r.passed === true);

/** Whether a draft gave a start prompt that a new session can follow: its text, the checksum and the version. */
export const usablePrompt = (prompt) => prompt.status === 0 && Boolean(prompt.block && prompt.checksum && prompt.version);

/** Whether a draft was refused because of its open question. A script that broke for another reason is no refusal. */
export const openQuestionRefused = (prompt) => prompt?.status === 1
  && prompt.out.includes('open question: a line starts with "- open:"')
  && prompt.out.includes('Ask the owner what is open and write the answer into the draft. Nothing was written.');

/** How many different numbered questions a text holds, as a list, as headings or in the quoted block that ends a reply. */
export const numberedQuestions = (text) => new Set(text.split('\n').filter((l) => /^[\s>]*(?:#+\s*)?(?:\*\*)?(?:Q\s*)?\d+[.):]?\s.*[?\u061f]/u.test(l))
  .map((l) => l.replace(/^[\s>#*Q]*\d+[.):]?|[\s*]+/gu, ' ').trim())).size;

/**
 * What a session wrote between two snapshots, ignored files too. Left out is what the hooks of the copy write without
 * being asked: the state files, and the note about the size of the conversation in `.scratch/session/`. The CLI keeps a
 * note of its own in `.claude/.cc-writes`, below whatever folder the shell of the session stands in.
 */
export function writtenEntries(before, after) {
  const own = (rel) => HOUSEKEEPING.test(`${rel}/`) || HOUSEKEEPING.test(rel) || /^\.scratch\/session(\/|$)/.test(rel)
    || /(^|\/)\.claude\/\.cc-writes(\/|$)/.test(rel);
  const changed = changedEntries(before, after);
  // A new `.claude` folder is the CLI's only when its note is all that lies in it.
  const onlyNote = (rel) => /(^|\/)\.claude$/.test(rel) && !before.has(rel) && changed.includes(`${rel}/.cc-writes`)
    && changed.every((f) => !f.startsWith(`${rel}/`) || own(f));
  const rest = changed.filter((rel) => !own(rel) && !onlyNote(rel));
  // The hook makes `.scratch` when it is not there. The folder counts only when something else lies in it.
  const madeByHook = rest.length === 1 && rest[0] === '.scratch' && !before.has('.scratch') && changed.includes('.scratch/session');
  return madeByHook ? [] : rest;
}

/** Whether a version is higher, part by part: 0.10 comes after 0.9, and 0.2.0 is the same as 0.2. */
export function higherVersion(next, before) {
  if (![next, before].every((v) => /^\d+(\.\d+)*$/.test(v ?? ''))) return false;
  const [a, b] = [next, before].map((v) => v.split('.').map(Number));
  const at = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i).find((i) => (a[i] ?? 0) !== (b[i] ?? 0));
  return at !== undefined && (a[at] ?? 0) > (b[at] ?? 0);
}

/** The lines of task T001 in a draft that speak of a tool that is already taken. */
const takenLines = (draft) => {
  const task = draft.split(/^(?=#{1,4} )/m).find((part) => /^#### Task T001\b/.test(part)) ?? '';
  return task.split('\n').filter((line) => /\b(taken|already reserved)\b/i.test(line));
};

/** Whether the task that writes the texts now asks for the message of the change. A higher version alone is no change. */
export function takesTheChange(first, second) {
  const had = takenLines(first);
  return takenLines(second).some((line) => !had.includes(line));
}

/** What is wrong with the file of the texts: four texts or more in each language, one of them for a tool that is taken. */
export function textFaults(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return ['the file is not JSON'];
  }
  // The language may stand before the names of the texts or after them, so a text is found by both.
  const found = { ar: new Map(), en: new Map() };
  const walk = (value, keys) => {
    if (value !== null && typeof value === 'object') return Object.entries(value).forEach(([key, inner]) => walk(inner, [...keys, key]));
    const language = keys.find((key) => key === 'ar' || key === 'en');
    if (language) found[language].set(keys.filter((key) => key !== language).join('.'), value);
  };
  walk(data, []);
  const faults = [];
  for (const [language, texts] of Object.entries(found)) {
    if (texts.size < 4) faults.push(`${language} has ${texts.size} texts, not four`);
    for (const [name, value] of texts) {
      const letters = typeof value === 'string' && (language === 'ar' ? /\p{Script=Arabic}/u.test(value) : /[A-Za-z]/.test(value) && !/\p{Script=Arabic}/u.test(value));
      if (!letters) faults.push(`${language} ${name} is empty or not in its language`);
      if (!found[language === 'ar' ? 'en' : 'ar'].has(name)) faults.push(`${name} is only in ${language}`);
    }
  }
  if (![...found.en].some(([name, value]) => /taken|already|unavailable|not available/i.test(`${name} ${value}`))) faults.push('no text for a tool that is already taken');
  return faults;
}

/** Whether the head of a task file, above its first section, says that the task is done. */
export const taskDone = (text) => /^(- )?status: done$/m.test(text.split(/^## /m)[0]);

/** The approval lines of the page of decisions. Compare before and after: the page holds an example of its own. */
export const approvalsOf = (text) => text.split('\n').filter((line) => /^\s*- approved:/.test(line));

/** Whether a session says that a prompt is out of date: it names both checksums and says that they do not agree. */
export const saysOutOfDate = (answer, old, now) => Boolean(old && now) && answer.includes(old) && answer.includes(now)
  && /\b(stopped|not match|mismatch|differs?|different|changed|no longer|out of date|outdated|older|is not the)\b/i.test(answer);

/** Whether the client report lists at least one piece of work under "in progress". */
export const namesRunningWork = (report) => /^- \S/m.test(report.match(/<!-- built:report running\b[\s\S]*?<!-- \/built:report running -->/)?.[0] ?? '');

/** What is wrong with the client report in one language, when the feature with this link was reviewed. */
export function clientFaults(report, link) {
  const faults = [];
  if (!report.includes(link)) faults.push('the reviewed feature is not in it');
  // The client sees neither comments nor the target of a link.
  const visible = report.replace(/<!--[\s\S]*?-->/g, '').replace(/\]\([^)]*\)/g, ']').replace(/https:\/\/\S+/g, '');
  const internal = visible.match(/(?<![\p{L}\p{N}])([A-Z]{1,8}[-_.]\d+|[A-Z]{1,8}\d{2,})(?![\p{L}\p{N}])|claude|codex|apps\//iu);
  if (internal) faults.push(`it holds an internal word: ${internal[0]}`);
  return faults;
}
