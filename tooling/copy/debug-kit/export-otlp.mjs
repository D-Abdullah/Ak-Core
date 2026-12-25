// Sends log lines to the local view (stack.compose.yaml) as OpenTelemetry logs over HTTP with JSON, using
// nothing but Node. It sends logs only: no spans and no metrics, which need the OpenTelemetry packages.
//   node export-otlp.mjs [--url http://127.0.0.1:47831] [--worktree <name>] [file or folder of logs ...]
import { basename } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { parse, read } from './logs.mjs';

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

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      url: { type: 'string', default: 'http://127.0.0.1:47831' },
      worktree: { type: 'string', default: basename(process.cwd()) },
    },
  });
  const { lines } = parse(read(positionals));
  for (let start = 0; start < lines.length; start += BATCH) {
    const response = await fetch(`${values.url}/v1/logs`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(toOtlp(lines.slice(start, start + BATCH), values.worktree)),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`The view answered ${response.status}.`);
  }
  process.stdout.write(`${lines.length} line(s) sent.\n`);
}
