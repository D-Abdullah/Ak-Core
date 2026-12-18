/**
 * daily-report — the evidence ledger.
 *
 * `worklog.md` is prose for a human. This file is the machine record underneath it, and it is what makes the
 * report's hard block possible: a bullet may claim "gates green" only if a `command` event with exit 0 is here,
 * and may cite a sha only if a `commit` event recorded it and git still resolves it.
 *
 * Append-only JSONL, one event per line. A single `appendFileSync` of a line ending in "\n" is atomic for the
 * sizes involved (well under PIPE_BUF), so concurrent sessions need no lock to append — only the human worklog,
 * which is read-modify-write, needs one.
 *
 * A malformed line is SKIPPED, never fatal: the ledger is diagnostic infrastructure, and one bad line must not
 * take down the reporting for a whole day.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";

/** Event kinds. Keep this closed — the validator switches on it. */
export const KINDS = ["commit", "command", "session", "entry", "report"];

/** Local calendar day (not UTC): the report groups by the day you actually worked. */
export function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function append(ledgerPath, event) {
  const line = JSON.stringify({
    at: new Date().toISOString(),
    day: today(),
    ...event,
  });
  mkdirSync(dirname(ledgerPath), { recursive: true });
  appendFileSync(ledgerPath, `${line}\n`);
  return line;
}

export function read(ledgerPath) {
  if (!existsSync(ledgerPath)) return [];
  const out = [];
  for (const line of readFileSync(ledgerPath, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line));
    } catch {
      // A truncated final line (power loss mid-write) or a hand-edit. Skip it and keep going.
    }
  }
  return out;
}

export const byKind = (events, kind) => events.filter((e) => e.kind === kind);
export const byDay = (events, day) => events.filter((e) => e.day === day);

/** Has this commit already been recorded? The idempotency guard for the commit hook. */
export const hasCommit = (events, sha) => events.some((e) => e.kind === "commit" && e.sha === sha);

/** Has this session already been flushed? Stops a SessionEnd hook double-writing on a retry. */
export const hasSessionFlush = (events, sessionId) =>
  events.some((e) => e.kind === "session" && e.phase === "flush" && e.sessionId === sessionId);

/**
 * Gate-shaped commands only.
 *
 * Recording every Bash call would make the ledger a shell history and bury the evidence that matters. A command
 * earns a `command` event when it is the kind of thing a report would CLAIM: a build, a typecheck, a lint, a
 * test, a migration, or one of this repo's audit gates. Everything else is noise.
 */
const GATE_PATTERNS = [
  /\bturbo\s+run\b/,
  /\bpnpm\s+(?:run\s+)?(?:build|lint|typecheck|test|gates?|migrate|format)\b/,
  /\bpnpm\s+(?:run\s+)?audit:/,
  /\bnode\s+(?:tools|scripts)\/[\w./-]*(?:gate|audit|verify|score|print-pdf|measure)[\w./-]*\.mjs/,
  /\bnpx?\s+(?:tsc|eslint|vitest|playwright)\b/,
  /\bgit\s+(?:push|merge|rebase)\b/,
];
export const isGateCommand = (cmd) => GATE_PATTERNS.some((re) => re.test(cmd ?? ""));
const GATE_NAMES = ["turbo", "pnpm-gate", "pnpm-audit", "node-gate", "npx-tool", "git-publish"];
/** The name of the first gate pattern a command matches (stored instead of the command text, SEC-03). */
export const gateName = (cmd) => GATE_NAMES[GATE_PATTERNS.findIndex((re) => re.test(cmd ?? ""))] ?? null;

/**
 * A short stable id for a command, so a worklog bullet can cite it as `cmd:<id>`.
 * `pnpm turbo run lint typecheck` → `turbo-run-lint-typecheck`.
 */
export function commandId(cmd) {
  return (cmd ?? "")
    .replace(/^\s*(?:sudo|PGPASSWORD=\S+|\w+=\S+)\s+/g, "")
    .replace(/^pnpm\s+(?:run\s+)?/, "")
    .replace(/[^\w:./-]+/g, "-")
    .replace(/[-.]+$/, "")
    .slice(0, 48)
    .toLowerCase();
}

/** Every distinct successful command id on a day — what V2 checks a `cmd:` tag against. */
export function successfulCommandIds(events, day = null) {
  const scoped = day ? byDay(events, day) : events;
  return new Set(
    byKind(scoped, "command")
      .filter((e) => e.exitCode === 0)
      .map((e) => e.id),
  );
}

/** Every sha recorded on a day, with its subject — the raw material for V1. */
export function commitsOf(events, day = null) {
  const scoped = day ? byDay(events, day) : events;
  return byKind(scoped, "commit");
}
