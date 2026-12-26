// Four alerts, all for symptoms a user or the business feels, checked against the logs. Each that fires names
// its runbook and one trace to start with. It sends nothing and runs only when somebody, or a scheduler of the
// project, runs it. Ends with 0 when all is quiet, 1 when an alert fires, 2 when no line could be read.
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

const RULES = {
  'payment-failed': (lines, now) => lines.filter((l) => CRITICAL.has(l.code) && now - when(l) <= CRITICAL_MS),
  backlog: (lines, now) => {
    const has = (event, name, id) => lines.some((l) => l.event === event && l[name] === id);
    // The line of a new event is written before the commit: after a failed request it may never have existed.
    const rolledBack = new Set(lines.filter((l) => l.event === 'request.failed').map((l) => l.traceId));
    return lines.filter(
      (l) =>
        l.event === 'outbox.added' &&
        now - when(l) > WAITING_MS &&
        !rolledBack.has(l.traceId) &&
        !(has('outbox.published', 'eventId', l.eventId) && has('job.started', 'jobId', l.eventId)),
    );
  },
  'silent-device': (lines) =>
    lines.filter((l) => l.code === 'DEVICE_SILENT' && !lines.some((m) => m.event === 'device.message' && m.deviceId === l.deviceId && when(m) > when(l))),
  'error-rate': (lines, now) => {
    const recent = lines.filter((l) => now - when(l) <= RATE_MS);
    const requests = recent.filter((l) => l.event === 'request.done');
    const failed = requests.filter((l) => l.status >= 500);
    if (failed.length >= RATE_MIN && failed.length / requests.length >= RATE_SHARE) return failed;
    const pages = recent.filter((l) => BROKEN_PAGES.has(l.code));
    return pages.length >= BROKEN_PAGES_MIN ? pages : [];
  },
};

/** The alerts that fire for these lines at `now`, each with the lines that made it fire. */
export function firing(lines, now) {
  return Object.entries(RULES).flatMap(([name, rule]) => {
    const found = rule(lines, now);
    return found.length ? [{ name, found, runbook: fileURLToPath(new URL(`runbooks/${name}.md`, import.meta.url)) }] : [];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { now: { type: 'string' } } });
  const now = values.now ? Date.parse(values.now) : Date.now();
  if (Number.isNaN(now)) throw new Error('--now is not a time.');
  const { lines } = parse(read(positionals));
  const alerts = firing(lines, now);
  if (!lines.length) {
    process.stdout.write('No line could be read. This does not mean that all is well.\n');
    process.exitCode = 2;
  } else if (!alerts.length) {
    process.stdout.write(`No alert. Read ${lines.length} line(s).\n`);
  } else {
    for (const { name, found, runbook } of alerts) {
      const last = found.at(-1);
      process.stdout.write(`${clean(`ALERT ${name}: ${found.length} line(s), newest ${last.time}, trace ${last.traceId}`)}\n  Runbook: ${runbook}\n`);
    }
    process.exitCode = 1;
  }
}
