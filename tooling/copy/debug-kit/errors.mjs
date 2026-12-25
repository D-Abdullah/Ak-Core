// `errors`: the warnings and errors that are new since the last run, grouped by code, each with an ID to
// give to `trace`. For each log file (or Compose project) it remembers the time of the newest line that it has
// shown and a mark of the first line, in one small file. With another first line (the file was replaced, or its
// oldest lines were rotated away) all of it counts as new. It ends with 1 when it could read no line at all: silence is then no good news.
//   node errors.mjs [--all] [--state <file>] [file or folder of logs ...]
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { catalogueOrNone } from './catalogue.mjs';
import { clean, inputs, isFailure, parse } from './logs.mjs';

const STATE = '.scratch/debug-kit/errors.state';

/**
 * Tells one log from another under the same name: a hash of its earliest line. The place in the text does not
 * count, because Compose gives the lines of its services in any order.
 */
function markOf(lines) {
  let first;
  for (const line of lines) {
    const entry = { time: Date.parse(line.time), text: JSON.stringify(line) };
    // A line without a usable time comes after all others.
    if (Number.isNaN(entry.time)) entry.time = Infinity;
    if (!first || entry.time < first.time || (entry.time === first.time && entry.text < first.text)) first = entry;
  }
  return createHash('sha256').update(first.text).digest('hex').slice(0, 16);
}

/** The lines written after `since` (milliseconds), and the time to remember. */
function newLines(lines, since) {
  // By the time of writing, not of the event: a line sent late by a page or a device is still new.
  const newest = lines.reduce((latest, line) => Math.max(latest, Date.parse(line.time) || 0), 0);
  // Everything is older than what was shown: another log now has this name.
  const from = newest < since ? 0 : since;
  return {
    // A line without a usable time is always shown, rather than never.
    fresh: lines.filter((line) => !(Date.parse(line.time) <= from)),
    // One line with a time in the future must not hide what comes until then.
    newest: Math.min(newest, Date.now()),
  };
}

function describe(fresh, first, catalogue) {
  const groups = new Map();
  for (const line of fresh.filter(isFailure)) {
    const key = `${line.code ?? 'no code'} ${line.service} ${line.event}`;
    const group = groups.get(key) ?? { line, count: 0 };
    group.count += 1;
    group.line = line;
    groups.set(key, group);
  }
  const out = [];
  for (const [key, { line, count }] of groups) {
    const entry = catalogue[line.code];
    out.push(`${count} x ${key}   newest: ${line.time}  trace ${line.traceId}`);
    if (entry) out.push(`      ${entry.meaning}. First step: ${entry.firstStep}`);
    else if (line.error) out.push(`      ${line.error.name}: ${line.error.message}`.slice(0, 200));
  }
  return out.length ? out : [first ? 'No warning and no error.' : 'Nothing new.'];
}

/** The report on the failures of one text written after `since`, and the time to remember. */
export function report(text, since, catalogue) {
  const { fresh, newest } = newLines(parse(text).lines, since);
  return { text: describe(fresh, !since, catalogue).map(clean).join('\n'), newest };
}

/** The report on several logs. `state` holds `{ time, first }` of each by its name; the new one is returned. */
export function reportAll(logs, state, catalogue) {
  const next = { ...state };
  const fresh = [];
  const count = { read: 0, broken: 0, other: 0 };
  const unreadable = [];
  for (const { name, text } of logs) {
    const { lines, broken, other } = parse(text);
    count.read += lines.length;
    count.broken += broken;
    count.other += other;
    if (!lines.length) {
      unreadable.push(name);
      continue;
    }
    const first = markOf(lines);
    const found = newLines(lines, state[name]?.first === first ? state[name].time : 0);
    // One by one: a long log has more lines than a call may have arguments.
    for (const line of found.fresh) fresh.push(line);
    next[name] = { time: found.newest, first };
  }
  const first = logs.every(({ name }) => state[name] === undefined);
  const out = count.read ? describe(fresh, first, catalogue) : ['No line could be read: the input is empty or in another format. This does not mean that all is well.'];
  out.push(`Read ${count.read} line(s); skipped ${count.broken} broken and ${count.other} in another format.`);
  for (const name of unreadable) out.push(`Nothing readable in ${name}`);
  return { text: out.map(clean).join('\n'), state: next, readable: count.read > 0 };
}

/**
 * What was remembered. An entry of another form, such as the plain time of an older version, counts as nothing
 * remembered, so more is shown, never less.
 */
function remembered(file) {
  try {
    const state = JSON.parse(readFileSync(file, 'utf8'));
    if (state === null || typeof state !== 'object') return {};
    return Object.fromEntries(Object.entries(state).filter(([, entry]) => Number.isFinite(entry?.time) && typeof entry.first === 'string'));
  } catch {
    return {};
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { all: { type: 'boolean' }, state: { type: 'string', default: STATE } },
  });
  const before = existsSync(values.state) ? remembered(values.state) : {};
  const logs = inputs(positionals);
  // `--all` forgets the logs that it shows now, not the others.
  const known = values.all ? Object.fromEntries(Object.entries(before).filter(([name]) => !logs.some((log) => log.name === name))) : before;
  const { catalogue, notes } = await catalogueOrNone();
  const { text, state, readable } = reportAll(logs, known, catalogue);
  process.stdout.write(`${[text, ...notes].join('\n')}\n`);
  if (!readable) process.exitCode = 1;
  mkdirSync(dirname(values.state), { recursive: true });
  writeFileSync(values.state, JSON.stringify(state));
}
