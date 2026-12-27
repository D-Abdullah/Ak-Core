// `trace <id>`: the story of one request, record, job or device message as a short timeline, with the first
// failure marked and what is missing. The ID is the one that the user sees in an error message.
//   node trace.mjs <id> [file or folder of logs ...]     without a file: `docker compose logs` of this folder
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { catalogueOrNone } from './catalogue.mjs';
import { claimed, clean, frames, isFailure, missingParts, parse, read, story, summary, when } from './logs.mjs';
import { mapsFolder, sourceOf } from './source.mjs';

/** The text that the command prints. `notes` are added to its own at the end. */
export function timeline(text, id, catalogue, notes = [], maps = undefined) {
  // Everything passes `clean` here, at the one way out: names and IDs of a line come from outside too.
  return linesOf(text, id, catalogue, notes, maps).map(clean).join('\n');
}

function linesOf(text, id, catalogue, more, maps) {
  const { lines, broken, other } = parse(text);
  const found = story(lines, id);
  const notes = [...more];
  if (!lines.length) notes.push('No line of the input is in the log format.');
  if (broken) notes.push(`${broken} broken line(s) could not be read: the story may have holes.`);
  if (other) notes.push(`${other} line(s) are not in the log format and were not searched.`);
  if (!found.length) return [`No line with ${id}.`, ...notes];

  // A client chooses its own time, so its line comes first only when no server line reports a failure.
  const first = found.find((line) => isFailure(line) && !claimed(line)) ?? found.find(isFailure);
  const start = when(found[0]);
  const out = [`${id}: ${found.length} line(s) from ${[...new Set(found.map((l) => l.service))].join(', ')}. (* says who it is; not verified)`, ''];
  for (const line of found) {
    const mark = line === first ? '>>' : isFailure(line) ? ' !' : '  ';
    const at = new Date(when(line)).toISOString().slice(11, 23);
    out.push(`${mark} ${at} ${`+${when(line) - start}ms`.padStart(9)}  ${summary(line)}`);
  }
  out.push('');
  if (first) {
    out.push(`First failure (>>): ${first.service}${claimed(first) ? '*' : ''} ${first.event}${first.code ? ` ${first.code}` : ''}`);
    for (const frame of frames(first)) out.push(`    ${frame}`);
    const entry = catalogue[first.code];
    if (entry) out.push(`  Meaning: ${entry.meaning}`, `  Likely cause: ${entry.cause}`, `  First step: ${entry.firstStep}`);
  } else {
    out.push('No line reports a failure.');
  }
  for (const part of missingParts(found)) out.push(`Missing: ${part}`);
  out.push(...sourceLines(found, maps));
  return [...out, ...notes];
}

/** The source of the first frame of each browser error, or how to get it. */
function sourceLines(found, maps) {
  const stacks = new Set(found.filter((line) => line.service === 'web').map((line) => frames(line)[0]).filter(Boolean));
  return [...stacks].flatMap((frame) => {
    let source;
    try {
      source = sourceOf(frame, maps);
    } catch (error) {
      // One damaged map costs its own frame only, never the story.
      return [error.message];
    }
    return source ? [`Source of ${frame}`, `    ${source}`] : [`No source map for ${frame}: copy the maps of this build (README of the kit).`];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [id, ...paths] = process.argv.slice(2);
  if (!id) {
    process.stderr.write('Use: node trace.mjs <trace, record, job, message or device ID> [log file or folder ...]\n');
    process.exit(2);
  }
  const { catalogue, notes } = await catalogueOrNone();
  process.stdout.write(`${timeline(read(paths), id, catalogue, notes, mapsFolder())}\n`);
}
