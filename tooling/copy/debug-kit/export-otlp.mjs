// Sends log lines to the local view (stack.compose.yaml) over HTTP with JSON, using nothing but Node: the
// lines as OpenTelemetry logs, and the spans and metrics that it builds from the timed ones. It samples
// nothing, so every error and slow request that is still in the log is kept. It sends only when you run it.
// It ends with 1 and counts them when the view rejects some of the records.
//   node export-otlp.mjs [--url http://127.0.0.1:47831] [--worktree <name>] [file or folder of logs ...]
import { createHash } from 'node:crypto';
import { basename } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { clean, parse, read } from './logs.mjs';

const BATCH = 200;
const SEVERITY = { trace: 1, debug: 5, info: 9, warn: 13, error: 17, fatal: 21 };
const text = (value) => ({ stringValue: typeof value === 'string' ? value : JSON.stringify(value) });

/** The request body of OTLP for these lines, grouped by service. */
export function toOtlp(lines, worktree) {
  const services = Map.groupBy(lines, (line) => String(line.service ?? 'unknown'));
  return {
    resourceLogs: [...services].map(([service, own]) => ({
      resource: {
        attributes: [
          { key: 'service.name', value: text(service) },
          { key: 'worktree', value: text(worktree) },
        ],
      },
      scopeLogs: [
        {
          scope: { name: 'debug-kit' },
          logRecords: own.map(({ time, level, event, traceId, service: _, ...fields }) => ({
            timeUnixNano: `${Date.parse(time) || 0}000000`,
            severityNumber: SEVERITY[level] ?? 9,
            severityText: level,
            body: text(event),
            ...(/^[0-9a-f]{32}$/.test(traceId) && { traceId }),
            attributes: Object.entries(fields).map(([key, value]) => ({ key, value: text(value) })),
          })),
        },
      ],
    })),
  };
}

const TRACE = /^[0-9a-f]{32}$/;
/** Upper limits in milliseconds of the buckets of the duration histogram. */
const BOUNDS = [10, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
/** The timed events, and what each is. */
const TIMED = { 'request.done': 'request', 'job.done': 'job', 'job.failed': 'job', 'db.transaction': 'transaction', 'provider.call': 'provider' };
/** OTLP span kinds: internal, server, client, consumer. */
const KINDS = { transaction: 1, request: 2, provider: 3, job: 5 };

/** One operation for each timed line: its end is the time of the line. */
function operations(lines) {
  return lines
    .filter((line) => TIMED[line.event] && Number.isFinite(line.ms) && TRACE.test(line.traceId) && Date.parse(line.time))
    .map((line) => {
      const kind = TIMED[line.event];
      // An ID in a path would make a new series for every record.
      const about = kind === 'request' ? `${line.method} ${String(line.path).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, ':id')}` : (line.topic ?? line.component);
      const failed = line.event === 'job.failed' || line.outcome === 'failed' || line.status >= 500;
      const end = Date.parse(line.time);
      const id = createHash('sha256').update(JSON.stringify(line)).digest('hex').slice(0, 16);
      return { line, kind, name: `${kind} ${about}`, failed, start: end - line.ms, end, id };
    });
}

const nanos = (ms) => `${ms}000000`;
const attributes = (entries) =>
  Object.entries(entries)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => ({ key, value: text(value) }));
/** The operations of each service as one OTLP resource with what `body` makes of them. */
const byService = (all, worktree, scope, items, body) =>
  [...Map.groupBy(all, (o) => String(o.line.service))].map(([service, own]) => ({
    resource: { attributes: attributes({ 'service.name': service, worktree }) },
    [scope]: [{ scope: { name: 'debug-kit' }, [items]: body(own) }],
  }));

/** The request body of OTLP traces. A step is the child of the shortest step around it, else of the request. */
export function toTraces(lines, worktree) {
  const all = operations(lines);
  // Looked up by trace, so that a long log does not cost the square of its length.
  const near = Map.groupBy(all, (o) => `${o.line.traceId} ${o.line.service}`);
  const requests = new Map();
  for (const o of all.filter((o) => o.kind === 'request')) if (!requests.has(o.line.traceId)) requests.set(o.line.traceId, o);
  const parentOf = (own) => {
    const around = near
      .get(`${own.line.traceId} ${own.line.service}`)
      .filter((o) => o !== own)
      .filter((o) => o.start <= own.start && o.end >= own.end && o.end - o.start > own.end - own.start)
      .toSorted((a, b) => a.end - a.start - (b.end - b.start))[0];
    return around ?? (own.kind === 'request' ? undefined : requests.get(own.line.traceId));
  };
  const spans = (own) =>
    own.map((o) => {
      const parent = parentOf(o);
      const { time: _time, level: _level, event: _event, traceId, service: _service, ms: _ms, ...fields } = o.line;
      return {
        traceId,
        spanId: o.id,
        ...(parent && { parentSpanId: parent.id }),
        name: o.name,
        kind: KINDS[o.kind],
        startTimeUnixNano: nanos(o.start),
        endTimeUnixNano: nanos(o.end),
        status: { code: o.failed ? 2 : 0 },
        attributes: attributes(fields),
      };
    });
  return { resourceSpans: byService(all, worktree, 'scopeSpans', 'spans', spans) };
}

/** The request body of OTLP metrics: counts and durations of the operations that are in these lines. */
export function toMetrics(lines, worktree, now = Date.now()) {
  const all = operations(lines);
  const start = nanos(all.reduce((first, o) => Math.min(first, o.start), now));
  const metrics = (own) => {
    const points = [...Map.groupBy(own, (o) => `${o.name}|${o.failed}`).values()].map((same) => ({
      same,
      at: {
        attributes: attributes({ operation: same[0].name, outcome: same[0].failed ? 'failed' : 'ok' }),
        startTimeUnixNano: start,
        timeUnixNano: nanos(now),
      },
    }));
    const duration = ({ same, at }) => {
      const counts = Array(BOUNDS.length + 1).fill(0);
      for (const o of same) counts[BOUNDS.filter((bound) => o.line.ms > bound).length] += 1;
      const sum = same.reduce((total, o) => total + o.line.ms, 0);
      return { ...at, count: String(same.length), sum, explicitBounds: BOUNDS, bucketCounts: counts.map(String) };
    };
    return [
      { name: 'app.operations', sum: { aggregationTemporality: 2, isMonotonic: true, dataPoints: points.map(({ same, at }) => ({ ...at, asInt: String(same.length) })) } },
      { name: 'app.operation.duration', unit: 'ms', histogram: { aggregationTemporality: 2, dataPoints: points.map(duration) } },
    ];
  };
  return { resourceMetrics: byService(all, worktree, 'scopeMetrics', 'metrics', metrics) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      url: { type: 'string', default: 'http://127.0.0.1:47831' },
      worktree: { type: 'string', default: basename(process.cwd()) },
    },
  });
  const { lines } = parse(read(positionals));
  // What was sent and what the view refused, for each signal. It answers 200 also when it keeps only a part.
  const tally = {
    logs: { of: 'log line(s)', field: 'rejectedLogRecords', sent: 0, rejected: 0, why: '' },
    traces: { of: 'span(s)', field: 'rejectedSpans', sent: 0, rejected: 0, why: '' },
    metrics: { of: 'data point(s)', field: 'rejectedDataPoints', sent: 0, rejected: 0, why: '' },
  };
  const send = async (signal, body, records) => {
    const response = await fetch(`${values.url}/v1/${signal}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => {
      throw new Error(`No local view at ${values.url}: start it with stack.compose.yaml.`);
    });
    if (!response.ok) throw new Error(`The view answered ${response.status} for ${signal}.`);
    let answer;
    try {
      answer = JSON.parse((await response.text()) || '{}');
    } catch {
      throw new Error(`The view did not answer as an OTLP receiver for ${signal}.`);
    }
    const total = tally[signal];
    total.sent += records;
    total.rejected += Number(answer?.partialSuccess?.[total.field] ?? 0);
    total.why ||= clean(answer?.partialSuccess?.errorMessage ?? '').slice(0, 200);
  };
  for (let start = 0; start < lines.length; start += BATCH) {
    const batch = lines.slice(start, start + BATCH);
    await send('logs', toOtlp(batch, values.worktree), batch.length);
  }
  const spans = toTraces(lines, values.worktree);
  const count = spans.resourceSpans.reduce((sum, resource) => sum + resource.scopeSpans[0].spans.length, 0);
  if (count) {
    await send('traces', spans, count);
    const metrics = toMetrics(lines, values.worktree);
    const points = metrics.resourceMetrics.flatMap((r) => r.scopeMetrics[0].metrics).reduce((sum, m) => sum + (m.sum ?? m.histogram).dataPoints.length, 0);
    await send('metrics', metrics, points);
  }
  if (Object.values(tally).some((total) => total.rejected)) {
    process.stdout.write('The view did not keep everything.\n');
    for (const { of, sent, rejected, why } of Object.values(tally)) {
      process.stdout.write(`${of}: ${sent - rejected} accepted, ${rejected} rejected${rejected && why ? ` (${why})` : ''}\n`);
    }
    process.exitCode = 1;
  } else {
    process.stdout.write(`${lines.length} line(s) and ${count} span(s) sent.\n`);
  }
}
