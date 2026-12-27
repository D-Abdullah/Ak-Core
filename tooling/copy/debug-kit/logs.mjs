// Reads log lines in the one format (one JSON object per line) from files, folders or Compose, and picks out
// what belongs to one story. It changes nothing and sends nothing. A line that is not in the format is
// counted, never guessed at.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';

/** Compose writes `api-1  | ` before a line unless it is told not to. */
const PREFIX = /^[\w.-]+\s+\|\s?/;
/** Warnings that report a measure or a habit, not something that went wrong. */
const NOT_A_FAILURE = new Set(['CLIENT_API_SLOW', 'CLIENT_SLOW_PAGE', 'DEVICE_CLOCK_SKEW', 'FRAMEWORK_WARNING']);

/** The lines of a text, with the numbers of broken lines and of lines of another format. */
export function parse(text) {
  const lines = [];
  let broken = 0;
  let other = 0;
  for (const raw of text.split('\n')) {
    const body = raw.replace(PREFIX, '').trim();
    if (!body) continue;
    if (!body.startsWith('{')) {
      other += 1;
      continue;
    }
    try {
      const line = JSON.parse(body);
      // Another program may write JSON of its own (a proxy, a database): that is not a broken line.
      if (typeof line?.time === 'string' && typeof line.level === 'string' && typeof line.event === 'string') lines.push(line);
      else other += 1;
    } catch {
      // A record begins with a brace and a quoted name. Other programs print a bare brace in their own text.
      if (body.startsWith('{"')) broken += 1;
      else other += 1;
    }
  }
  return { lines, broken, other };
}

function filesOf(path) {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path)
    .filter((name) => /\.(log|jsonl)$/.test(name))
    .sort()
    .map((name) => join(path, name));
}

/** Each given file, and each log file of a given folder, or the Compose project of the current folder. */
export function inputs(paths) {
  if (paths.length) return [...new Set(paths.flatMap(filesOf).map((file) => resolve(file)))].map((name) => ({ name, text: readFileSync(name, 'utf8') }));
  const text = execFileSync('docker', ['compose', 'logs', '--no-color', '--no-log-prefix'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  return [{ name: `docker compose logs in ${process.cwd()}`, text }];
}

/** The text of all of them together. */
export const read = (paths) => inputs(paths).map(({ text }) => text).join('\n');

/** When the thing happened. Lines from a page or a device say so themselves, corrected to the server's clock. */
export const when = (line) => Date.parse(line.occurredAt ?? line.time) || 0;

export function isFailure(line) {
  if (NOT_A_FAILURE.has(line.code)) return false;
  // The line that ends a request only repeats the status; the failure itself has its own line and code.
  return ['warn', 'error', 'fatal'].includes(line.level) || (line.event !== 'request.done' && line.status >= 500);
}

/** A page and a device say their own name and time, so their lines are their word only. */
export const claimed = (line) => line.service === 'web' || line.service === 'device-sim';

const IDS = ['traceId', 'businessId', 'messageId', 'eventId', 'jobId', 'deviceId'];

/**
 * Every line of the story of an ID, in time order. The ID may be a trace (also the error ID that a user sees),
 * a business ID, a message, an event, a job or a device; for the others, all traces that they touch are added.
 */
export function story(lines, id) {
  const direct = lines.filter((line) => IDS.some((name) => line[name] === id));
  const traces = new Set(direct.map((line) => line.traceId).filter(Boolean));
  // A device sends many messages: asking for the device shows its lines, not every trace it ever touched.
  const whole = direct.some((line) => line.deviceId === id)
    ? direct
    : lines.filter((line) => traces.has(line.traceId) || IDS.some((name) => line[name] === id));
  return whole.toSorted((a, b) => when(a) - when(b));
}

/** Lines of the API that belong to its process or to a loop, and not to a request. */
const OUTSIDE_REQUEST = /^(api|database|framework|queue|sweep|client)\.|^outbox\.(failed|published)$/;

/** What should be in a story and is not. These are the places where a chain stops without any error. */
export function missingParts(lines) {
  const has = (test) => lines.some(test);
  const found = [];
  const fromServer = (line) => line.service === 'api' || line.service === 'worker';
  if (has((l) => l.code === 'CLIENT_API_FAILED') && !has(fromServer)) {
    found.push('The page reports a failed call, but there is no server line: the request did not arrive, or the server log is not in the input.');
  }
  const inRequest = lines.filter((l) => l.service === 'api' && l.event !== 'request.done' && !OUTSIDE_REQUEST.test(l.event));
  for (const traceId of new Set(inRequest.map((l) => l.traceId))) {
    if (!has((l) => l.event === 'request.done' && l.traceId === traceId)) {
      found.push(`The request of trace ${traceId} did not end: the API stopped or hangs, the caller went away before the answer, or the log ends here.`);
    }
  }
  for (const added of lines.filter((l) => l.event === 'outbox.added')) {
    if (!has((l) => l.event === 'outbox.published' && l.eventId === added.eventId)) {
      found.push(`Event ${added.eventId} (${added.topic}) was written but never published: the worker or the queue is away, or the transaction was rolled back.`);
    } else if (!has((l) => l.event === 'job.started' && l.jobId === added.eventId)) {
      found.push(`Event ${added.eventId} (${added.topic}) was published but no job started: no worker took it, or its log is not in the input.`);
    }
  }
  for (const started of lines.filter((l) => l.event === 'job.started')) {
    const ended = (l) => l.jobId === started.jobId && ['job.done', 'job.failed'].includes(l.event) && l.attempt === started.attempt;
    if (!has(ended)) found.push(`Job ${started.jobId} (${started.topic}), attempt ${started.attempt}, started and did not end: the worker stopped or hangs.`);
  }
  for (const sent of lines.filter((l) => l.event === 'message.sent')) {
    if (!has((l) => l.event === 'device.message' && l.messageId === sent.messageId)) {
      found.push(`Message ${sent.messageId} left device ${sent.deviceId} and no receiver logged it.`);
    }
  }
  return found;
}

const SHOWN = ['code', 'status', 'method', 'path', 'ms', 'topic', 'attempt', 'businessId', 'outcome', 'deviceId', 'messageId', 'seq', 'skewMs', 'page', 'component', 'measure', 'value', 'release', 'device', 'browser', 'online', 'count'];

/** Control characters are removed, so that nothing in a log line can steer the terminal that shows it. */
export const clean = (text) => String(text).replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g, ' ');

/** One line of the timeline, without the time. */
export function summary(line) {
  const fields = SHOWN.filter((name) => line[name] !== undefined && line[name] !== null).map((name) => `${name}=${line[name]}`);
  if (line.error) fields.push(`error=${line.error.name}: ${line.error.message}`);
  if (line.detail) fields.push(`detail=${line.detail}`);
  if (Array.isArray(line.steps) && line.steps.length) fields.push(`steps=${line.steps.join(' > ')}`);
  return clean(`${String(line.service).padEnd(14)}${claimed(line) ? '*' : ' '} ${line.level.padEnd(5)} ${line.event.padEnd(20)} ${fields.join(' ')}`).slice(0, 600);
}

/** Where an error was thrown: the first frames of its stack. */
export function frames(line) {
  return String(line.error?.stack ?? '')
    .split('\n')
    .filter((part) => /^\s*at |^[^\s]+:\d+:\d+$|\(.+:\d+:\d+\)/.test(part))
    .slice(0, 5)
    .map((part) => clean(part).trim());
}
