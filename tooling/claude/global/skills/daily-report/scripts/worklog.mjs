#!/usr/bin/env node
/**
 * daily-report — worklog.mjs
 *
 * The human digest: append an entry, list a day, validate the file, archive what a report consumed.
 *
 * Format (one line per entry, grouped under `## YYYY-MM-DD`):
 *
 *   - HH:MM · <area> — <what changed and why> · status:done · sha:9ecc8d2 cmd:turbo-run-lint-typecheck
 *
 * The trailing evidence tags are what let the report print a number. An entry with no tags can still be
 * reported, but only its prose survives — the validator strips any figure it cannot source.
 *
 * Usage:
 *   worklog.mjs append "<text>" [--area=x] [--status=done] [--sha=...] [--cmd=...] [--auto-draft] [--project=PATH]
 *   worklog.mjs list [--date=YYYY-MM-DD] [--project=PATH] [--json]
 *   worklog.mjs validate [--project=PATH]
 *   worklog.mjs archive --dates=YYYY-MM-DD[,...] [--project=PATH]   # used by report.mjs --send
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";

import { ensureDirs, worklogPaths } from "./lib/paths.mjs";
import { append as appendEvent, read as readLedger, today } from "./lib/ledger.mjs";
import { withLock, writeAtomic } from "./lib/lock.mjs";
import { hasSecretShape, redactSecrets } from "./lib/redact.mjs";

const HEADER =
  "# Worklog (live) — appended per task, grouped by day; archived+cleared on daily report (skill: daily-report)";

export const STATUSES = ["done", "gates-green", "unpushed", "open", "blocked", "waived"];

const arg = (name, fallback = null) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const flag = (name) => process.argv.includes(`--${name}`);

const projectPath = () => arg("project", process.cwd());

/* ------------------------------------------------------------------ read */

export function readWorklog(paths) {
  if (!existsSync(paths.worklog)) return { header: HEADER, preamble: [], days: new Map(), source: "" };
  const text = readFileSync(paths.worklog, "utf8");
  const lines = text.split("\n");
  const hasHeader = lines[0]?.startsWith("#") && !DAY_HEADING.test(lines[0]);
  const header = hasHeader ? lines[0] : HEADER;
  const days = new Map();
  // R-106: anything above the first date heading (owner notes, an undated entry) is kept verbatim.
  const preamble = [];
  let current = null;
  lines.forEach((line, i) => {
    if (i === 0 && hasHeader) return;
    const h = DAY_HEADING.exec(line);
    if (h) {
      current = h[1];
      if (!days.has(current)) days.set(current, []);
      return;
    }
    if (!line.trim()) return;
    if (current) days.get(current).push(line);
    else preamble.push(line);
  });
  return { header, preamble, days, source: text };
}

const DAY_HEADING = /^##\s+(\d{4}-\d{2}-\d{2})\s*$/;

/**
 * R-106: a rewrite must keep every non-blank line of the file it replaces, except the lines this operation moves out
 * on purpose. Date headings are compared by presence (duplicates merge). Throws, and nothing is written, otherwise.
 */
function assertLossless(source, rendered, removed = []) {
  const count = (arr) => { const m = new Map(); for (const l of arr) m.set(l, (m.get(l) ?? 0) + 1); return m; };
  const norm = (l) => (DAY_HEADING.test(l) ? `## ${DAY_HEADING.exec(l)[1]}` : l.trimEnd());
  const have = count(rendered.split("\n").filter((l) => l.trim()).map(norm));
  const gone = count(removed.map(norm));
  const seenHeading = new Set();
  for (const l of source.split("\n").filter((x) => x.trim()).map(norm)) {
    if (DAY_HEADING.test(l)) { if (seenHeading.has(l)) continue; seenHeading.add(l); }
    if ((gone.get(l) ?? 0) > 0) { gone.set(l, gone.get(l) - 1); continue; }
    if ((have.get(l) ?? 0) > 0) { have.set(l, have.get(l) - 1); continue; }
    if (DAY_HEADING.test(l)) continue; // an emptied day loses only its heading
    throw new Error("worklog rewrite refused: it would drop existing content; the file was not changed");
  }
}

/** Render back to markdown, days newest-first so the top of the file is today. */
export function renderWorklog({ header, preamble = [], days }) {
  const out = [header, ""];
  if (preamble.length) out.push(...preamble, "");
  for (const day of [...days.keys()].sort().reverse()) {
    const entries = days.get(day).filter((l) => l.trim());
    if (!entries.length) continue;
    out.push(`## ${day}`, "");
    out.push(...entries, "");
  }
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}

/** Parse one entry line into its parts. Unparseable lines are kept as prose-only. */
export function parseEntry(line) {
  const raw = line.replace(/^-\s*/, "");
  const time = /^(\d{2}:\d{2})\s*·\s*/.exec(raw)?.[1] ?? null;
  const body = raw.replace(/^\d{2}:\d{2}\s*·\s*/, "");
  const status = /\bstatus:([\w-]+)/.exec(body)?.[1] ?? null;
  const shas = [...body.matchAll(/\bsha:([0-9a-f]{7,40})/g)].map((m) => m[1]);
  const cmds = [...body.matchAll(/\bcmd:([\w:./-]+)/g)].map((m) => m[1]);
  const files = [...body.matchAll(/\bfile:([\w./@-]+)/g)].map((m) => m[1]);
  // `+` and `/` are part of a metric value (`diff=+16/-8`); omitting them truncated every diffstat to `diff=`.
  const metrics = [...body.matchAll(/\bmetric:([\w.=+/-]+)/g)].map((m) => m[1]);
  const autoDraft = /\[auto-draft\]/.test(body);
  const areaMatch = /^([^—]+?)\s+—\s+/.exec(body);
  const area = areaMatch ? areaMatch[1].trim() : null;
  const text = body
    .replace(/·\s*status:[\w-]+.*$/, "")
    .replace(/^[^—]+—\s*/, "")
    .replace(/\[auto-draft\]\s*/, "")
    .trim();
  return { line, time, area, text, status, shas, cmds, files, metrics, autoDraft, hasEvidence: shas.length + cmds.length + files.length + metrics.length > 0 };
}

/* ---------------------------------------------------------------- append */

export function appendEntry({ text, area, status = "done", shas = [], cmds = [], files = [], metrics = [], autoDraft = false, project = process.cwd(), day = today() }) {
  // Reject at the door rather than writing a line `validate` will reject later: a log that contains known-bad
  // rows trains you to ignore the validator.
  if (!STATUSES.includes(status)) {
    throw new Error(`unknown status "${String(status).replace(/[^\w-]/g, "?").slice(0, 20)}" — allowed: ${STATUSES.join(" | ")}`);
  }
  // R-112: secret shapes are refused before anything is built, written or printed. The message is fixed text.
  if ([text, area, ...shas, ...cmds, ...files, ...metrics].some((v) => v != null && hasSecretShape(String(v)))) {
    throw new Error("entry refused: it contains a secret shape (V5); nothing was written");
  }
  const paths = ensureDirs(project);
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const tags = [
    ...shas.map((s) => `sha:${s.slice(0, 9)}`),
    ...cmds.map((c) => `cmd:${c}`),
    ...files.map((f) => `file:${f}`),
    ...metrics.map((m) => `metric:${m}`),
  ];
  const line =
    `- ${hhmm} · ${area ?? "general"} — ${autoDraft ? "[auto-draft] " : ""}${text} · status:${status}` +
    (tags.length ? ` · ${tags.join(" ")}` : "");

  const res = withLock(paths.lock, () => {
    const wl = readWorklog(paths);
    if (!wl.days.has(day)) wl.days.set(day, []);
    // Exact-duplicate guard: a hook retried by the harness must not double a line.
    if (wl.days.get(day).some((l) => stripTime(l) === stripTime(line))) return { added: false, line };
    wl.days.get(day).push(line);
    mkdirSync(paths.dir, { recursive: true });
    const rendered = renderWorklog(wl);
    assertLossless(wl.source, rendered);
    writeAtomic(paths.worklog, rendered);
    return { added: true, line };
  });
  // R-101: no lock, no write. The caller (a hook) records the failure; the commit hook reconciles on retry.
  if (!res.ok) throw new Error("worklog is locked by another live process; entry not written");

  if (res.value.added) {
    appendEvent(paths.ledger, {
      kind: "entry",
      projectPath: project,
      day,
      area: area ?? "general",
      status,
      autoDraft,
      cites: { shas, cmds, files, metrics },
      text: text.slice(0, 300),
    });
  }
  return { ...res.value, locked: res.ok, paths };
}

const stripTime = (l) => l.replace(/^-\s*\d{2}:\d{2}\s*·\s*/, "").trim();

/* -------------------------------------------------------------- validate */

/**
 * Structural validation of the file itself (the report's validator handles evidence).
 * Catches the things a hand-edit breaks: an unknown status, an entry outside any day heading, a future date.
 */
export function validate(project = process.cwd()) {
  const paths = worklogPaths(project);
  const problems = [];
  if (!existsSync(paths.worklog)) return { ok: true, problems, entries: 0 };

  const text = readFileSync(paths.worklog, "utf8");
  const lines = text.split("\n");
  if (!lines[0]?.startsWith("#")) problems.push("line 1: missing the file header");

  let day = null;
  let entries = 0;
  const now = today();
  lines.forEach((line, i) => {
    const at = `line ${i + 1}`;
    const h = /^##\s+(.+?)\s*$/.exec(line);
    if (h) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(h[1])) problems.push(`${at}: day heading is not YYYY-MM-DD: "${h[1]}"`);
      else if (h[1] > now) problems.push(`${at}: day heading is in the future: ${h[1]}`);
      day = h[1];
      return;
    }
    if (!line.trim() || line.startsWith("#")) return;
    if (!line.startsWith("-") && !line.startsWith("  ") && !line.startsWith("*") && !line.startsWith("**")) return;
    if (!day) { problems.push(`${at}: entry sits above any "## YYYY-MM-DD" heading`); return; }
    entries++;
    const e = parseEntry(line);
    if (e.status && !STATUSES.includes(e.status)) {
      problems.push(`${at}: unknown status:${e.status} (allowed: ${STATUSES.join(" | ")})`);
    }
  });

  return { ok: problems.length === 0, problems, entries };
}

/* --------------------------------------------------------------- archive */

/**
 * Move entries out of `worklog.md` into `worklog-archive.md`.
 *
 * `only` (R-102) is the exact snapshot that was reported: a Map of day -> entry lines. Only those lines move;
 * anything appended after the report was composed stays live. Without `only`, whole days move (CLI use).
 *
 * The invariant the caller must be able to prove: every entry line the worklog LOSES is in the archive exactly
 * once. Both files are replaced atomically, archive first (R-88). A retry after a failure between the two writes
 * finds the lines already archived (`alreadyArchived`) and only removes them from the worklog, so nothing is
 * duplicated or lost. V6 checks movedLines === archiveGained + alreadyArchived.
 */
export function archive(dates, project = process.cwd(), only = null) {
  const paths = ensureDirs(project);
  const res = withLock(paths.lock, () => {
    const wl = readWorklog(paths);
    const before = existsSync(paths.archive) ? readFileSync(paths.archive, "utf8") : "# Worklog archive\n";
    const archived = readWorklog({ worklog: paths.archive });
    const moved = [];
    let alreadyArchived = 0;
    for (const day of dates) {
      const live = (wl.days.get(day) ?? []).filter((l) => l.trim());
      const pick = only ? live.filter((l) => (only.get(day) ?? []).includes(l)) : live;
      if (!pick.length) continue;
      const have = archived.days.get(day) ?? [];
      const fresh = pick.filter((l) => !have.includes(l));
      alreadyArchived += pick.length - fresh.length;
      moved.push({ day, entries: fresh, removed: pick });
      wl.days.set(day, live.filter((l) => !pick.includes(l)));
    }
    if (!moved.length) return { movedDays: 0, movedLines: 0, archiveGained: 0, alreadyArchived: 0 };

    // Count ENTRY lines only. Counting every non-blank line made the `## YYYY-MM-DD` heading look like a moved
    // entry, so the first real `--send` reported "2 removed, 3 gained" and V6 blocked a correct archive. The
    // invariant that actually matters is: every entry line the worklog loses, the archive gains.
    const entryLines = (text) => text.split("\n").filter((l) => l.trim().startsWith("-")).length;
    const beforeLines = entryLines(before);
    const block = moved
      .filter((m) => m.entries.length)
      .sort((a, b) => (a.day < b.day ? -1 : 1))
      .map(({ day, entries }) => `\n## ${day}\n\n${entries.join("\n")}\n`)
      .join("");
    // R-106: prove the worklog rewrite is lossless BEFORE the archive changes.
    const rendered = renderWorklog(wl);
    assertLossless(wl.source, rendered, moved.flatMap((m) => m.removed));
    if (block) writeAtomic(paths.archive, `${before.replace(/\s*$/, "")}\n${block}`);
    const afterLines = entryLines(readFileSync(paths.archive, "utf8"));

    writeAtomic(paths.worklog, rendered);
    const movedLines = moved.reduce((n, m) => n + m.removed.length, 0);

    appendEvent(paths.ledger, {
      kind: "report",
      phase: "archive",
      projectPath: project,
      days: moved.map((m) => m.day),
      movedLines,
      archiveGained: afterLines - beforeLines,
      alreadyArchived,
    });

    return { movedDays: moved.length, movedLines, archiveGained: afterLines - beforeLines, alreadyArchived, days: moved.map((m) => m.day) };
  });
  // R-101: archiving without the lock is refused; nothing was modified.
  if (!res.ok) throw new Error("worklog is locked by another live process; nothing archived");
  return res.value;
}

/* ------------------------------------------------------------------- cli */

function main() {
  const [cmd] = process.argv.slice(2);
  const project = projectPath();

  if (cmd === "append") {
    const text = process.argv[3];
    if (!text || text.startsWith("--")) {
      console.error('usage: worklog.mjs append "<text>" [--area=x] [--status=done] [--sha=..] [--cmd=..]');
      process.exit(2);
    }
    const r = appendEntry({
      text,
      area: arg("area"),
      status: arg("status", "done"),
      shas: (arg("sha") ?? "").split(",").filter(Boolean),
      cmds: (arg("cmd") ?? "").split(",").filter(Boolean),
      files: (arg("file") ?? "").split(",").filter(Boolean),
      metrics: (arg("metric") ?? "").split(",").filter(Boolean),
      autoDraft: flag("auto-draft"),
      project,
    });
    console.log(r.added ? `[worklog] ${r.line}` : "[worklog] duplicate ignored");
    return;
  }

  if (cmd === "list") {
    const paths = worklogPaths(project);
    const wl = readWorklog(paths);
    const want = arg("date");
    const days = want ? [want] : [...wl.days.keys()].sort().reverse();
    if (flag("json")) {
      const out = days.map((d) => ({ day: d, entries: (wl.days.get(d) ?? []).map(parseEntry) }));
      // SEC-11: mask each string BEFORE JSON escaping; escaped quotes would hide a secret from the patterns.
      console.log(JSON.stringify(out, (k, v) => (typeof v === "string" ? redactSecrets(v) : v), 2));
      return;
    }
    for (const d of days) {
      const entries = wl.days.get(d) ?? [];
      console.log(`## ${d}  (${entries.length} entr${entries.length === 1 ? "y" : "ies"})`);
      for (const e of entries) console.log(`  ${redactSecrets(e)}`);
    }
    return;
  }

  if (cmd === "validate") {
    const r = validate(project);
    console.log(`[worklog] ${r.entries} entries · ${r.problems.length} problem(s)`);
    for (const p of r.problems) console.log(`  ✗ ${p}`);
    process.exit(r.ok ? 0 : 1);
  }

  if (cmd === "archive") {
    const dates = (arg("dates") ?? "").split(",").filter(Boolean);
    if (!dates.length) { console.error("usage: worklog.mjs archive --dates=YYYY-MM-DD[,...]"); process.exit(2); }
    const r = archive(dates, project);
    console.log(`[worklog] archived ${r.movedDays} day(s), ${r.movedLines} line(s); archive gained ${r.archiveGained}`);
    process.exit(r.movedLines === r.archiveGained ? 0 : 1);
  }

  console.error("usage: worklog.mjs append|list|validate|archive  (see the header of this file)");
  process.exit(2);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
