// `errors`: the warnings and errors that are new since the last run, grouped by code, each with an ID to
// give to `trace`. It remembers the time of the newest line that it has shown, in a small file.
//   node errors.mjs [--all] [--state <file>] [file or folder of logs ...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { loadCatalogue } from './catalogue.mjs';
import { clean, isFailure, parse, read } from './logs.mjs';

const STATE = '.scratch/debug-kit/errors.state';

/** The report on the failures written after `since` (milliseconds), and the time to remember. */
export function report(text, since, catalogue) {
  const { lines, broken } = parse(text);
  // By the time of writing, not of the event: a line sent late by a page or a device is still new.
  const fresh = lines.filter((line) => Date.parse(line.time) > since);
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
    out.push(clean(`${count} x ${key}   newest: ${line.time}  trace ${line.traceId}`));
    if (entry) out.push(`      ${entry.meaning}. First step: ${entry.firstStep}`);
    else if (line.error) out.push(clean(`      ${line.error.name}: ${line.error.message}`).slice(0, 200));
  }
  if (!out.length) out.push(since ? 'Nothing new.' : 'No warning and no error.');
  if (broken) out.push(`${broken} broken line(s) could not be read.`);
  const newest = fresh.reduce((latest, line) => Math.max(latest, Date.parse(line.time) || 0), since);
  return { text: out.join('\n'), newest };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { all: { type: 'boolean' }, state: { type: 'string', default: STATE } },
  });
  const since = !values.all && existsSync(values.state) ? Number(readFileSync(values.state, 'utf8')) || 0 : 0;
  const { text, newest } = report(read(positionals), since, await loadCatalogue());
  process.stdout.write(`${text}\n`);
  mkdirSync(dirname(values.state), { recursive: true });
  writeFileSync(values.state, String(newest));
}
