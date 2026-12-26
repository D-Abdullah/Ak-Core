// Four alerts, all for symptoms a user or the business feels, checked against the logs. Each that fires names
// its runbook and one trace to start with. It sends nothing and runs only when somebody, or a scheduler of the
// project, runs it. Ends with 0 when all is quiet, 1 when an alert fires, 2 when the logs could not be read, or
// not whole, and nothing fires. It judges one moment: lines later than that are not looked at.
//   node alerts.mjs [--now <ISO time>] [file or folder of logs ...]     for saved logs, give the time to judge
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { clean, parse, read, when } from './logs.mjs';

const MINUTE = 60_000;
/** Money or a critical step that failed counts for this long. */
const CRITICAL_MS = 15 * MINUTE;
const CRITICAL = new Set(['PAYMENT_UNKNOWN', 'PAYMENT_AMOUNT_DIFFERS', 'PAYMENT_REFUND_DUE', 'JOB_ABANDONED']);
/** An event that no worker has taken after this long is a backlog. */
const WAITING_MS = MINUTE;
const RATE_MS = 5 * MINUTE;
/** Both must be reached, so that one failure of a quiet system wakes nobody. */
const RATE_MIN = 3;
const RATE_SHARE = 0.05;
const BROKEN_PAGES = new Set(['CLIENT_UNCAUGHT', 'CLIENT_REJECTION', 'CLIENT_BLANK_SCREEN']);
const BROKEN_PAGES_MIN = 5;

/**
 * Says of a line of a new event whether a failed job took it back. That line names no job, so it is the job that
 * ran on its trace, in its process, when it was written. With none or several the lines cannot tell, and then the
 * answer is no: an alert that was not needed costs less than a stuck event that nobody hears of.
 */
function takenBackByJob(lines) {
  const attempt = (l) => `${l.service} ${l.jobId} ${l.attempt}`;
  const ends = new Map();
  for (const l of lines.filter((l) => l.event === 'job.done' || l.event === 'job.failed')) ends.set(attempt(l), l);
  const runs = Map.groupBy(lines.filter((l) => l.event === 'job.started'), (l) => `${l.traceId} ${l.service}`);
  return (added) => {
    const then = (runs.get(`${added.traceId} ${added.service}`) ?? []).filter((start) => {
      const end = ends.get(attempt(start));
      return when(start) <= when(added) && (!end || when(added) <= when(end));
    });
    return then.length === 1 && ends.get(attempt(then[0]))?.event === 'job.failed';
  };
}

const RULES = {
  'payment-failed': (lines, now) => lines.filter((l) => CRITICAL.has(l.code) && now - when(l) <= CRITICAL_MS),
  backlog: (lines, now) => {
    const ids = (event, name) => new Set(lines.filter((l) => l.event === event).map((l) => l[name]));
    const published = ids('outbox.published', 'eventId');
    const started = ids('job.started', 'jobId');
    // The line of a new event is written before the commit: after a failure it may never have existed.
    const lastFailure = new Map();
    for (const l of lines.filter((l) => l.event === 'request.failed')) lastFailure.set(l.traceId, Math.max(when(l), lastFailure.get(l.traceId) ?? 0));
    const byJob = takenBackByJob(lines);
    return lines.filter((l) => {
      if (l.event !== 'outbox.added' || now - when(l) <= WAITING_MS) return false;
      // A published event was committed, whatever else failed on its trace.
      if (published.has(l.eventId)) return !started.has(l.eventId);
      return !(lastFailure.get(l.traceId) >= when(l)) && !byJob(l);
    });
  },
  'silent-device': (lines) => {
    const heard = new Map();
    for (const l of lines.filter((l) => l.event === 'device.message')) heard.set(l.deviceId, Math.max(when(l), heard.get(l.deviceId) ?? 0));
    return lines.filter((l) => l.code === 'DEVICE_SILENT' && !(heard.get(l.deviceId) > when(l)));
  },
  'error-rate': (lines, now) => {
    const recent = lines.filter((l) => now - when(l) <= RATE_MS);
    const requests = recent.filter((l) => l.event === 'request.done');
    const failed = requests.filter((l) => l.status >= 500);
    if (failed.length >= RATE_MIN && failed.length / requests.length >= RATE_SHARE) return failed;
    const pages = recent.filter((l) => BROKEN_PAGES.has(l.code));
    return pages.length >= BROKEN_PAGES_MIN ? pages : [];
  },
};

/** What had happened at `now`. A line without a readable time cannot be placed, so it is not judged. */
const upTo = (lines, now) => lines.filter((l) => when(l) && when(l) <= now);

/** The alerts that fire for these lines at `now`, each with the lines that made it fire. All judge the same lines. */
export function firing(lines, now) {
  const seen = upTo(lines, now);
  return Object.entries(RULES).flatMap(([name, rule]) => {
    const found = rule(seen, now);
    return found.length ? [{ name, found, runbook: fileURLToPath(new URL(`runbooks/${name}.md`, import.meta.url)) }] : [];
  });
}

/** Prints what fires, and says when the logs could not be read whole: then silence is no good news. */
function report(paths, now) {
  let text;
  try {
    text = read(paths);
  } catch (error) {
    process.stdout.write(`${clean(`The logs could not be read: ${error.message}`)}\nThis does not mean that all is well.\n`);
    return 2;
  }
  const { lines, broken } = parse(text);
  const unread = broken + lines.filter((l) => !when(l)).length;
  if (unread) process.stdout.write(`${unread} line(s) could not be read: the result is incomplete.\n`);
  const judged = upTo(lines, now).length;
  if (!judged) {
    process.stdout.write('No line up to that time could be read. This does not mean that all is well.\n');
    return 2;
  }
  const alerts = firing(lines, now);
  for (const { name, found, runbook } of alerts) {
    const last = found.at(-1);
    process.stdout.write(`${clean(`ALERT ${name}: ${found.length} line(s), newest ${last.time}, trace ${last.traceId}`)}\n  Runbook: ${runbook}\n`);
  }
  if (alerts.length) return 1;
  if (unread) {
    process.stdout.write(`No alert in the ${judged} line(s) that were read.\n`);
    return 2;
  }
  process.stdout.write(`No alert. Read ${judged} line(s).\n`);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { now: { type: 'string' } } });
  const now = values.now ? Date.parse(values.now) : Date.now();
  if (Number.isNaN(now)) throw new Error('--now is not a time.');
  process.exitCode = report(positionals, now);
}
