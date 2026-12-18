#!/usr/bin/env node
/**
 * daily-report — report.mjs
 *
 * Assembles the daily email from the worklog + the evidence ledger, validates it, and (only on `--send`)
 * archives what it reported.
 *
 * Division of labour, on purpose:
 *   • THIS SCRIPT owns evidence, structure and validation. It never invents prose and never prints an unsourced
 *     number.
 *   • THE MODEL owns the language: SKILL.md instructs it to rewrite the bullets into manager-grade prose, then
 *     run `report.mjs validate-text <file>` so the rewritten wording faces the same V3/V5 checks.
 *
 * `--draft` never archives. Only `--send` does, because the cron fires at 20:00 whether or not you have read
 * anything, and a scheduled job that clears an unread log is a data-loss bug with a calendar entry.
 *
 * Usage:
 *   report.mjs --draft [--date=YYYY-MM-DD] [--project=NAME] [--no-next] [--json] [--from-archive]
 *   report.mjs --send  [--date=...]                     # writes the file, then archives what it reported
 *   report.mjs validate-text <file>                     # check prose the model rewrote
 *   report.mjs --demo-bad-sha | --demo-unsourced | --demo-secret | --demo-lossy-archive   # controls: MUST fail
 */
import { redactSecrets } from "./lib/redact.mjs";
import { closeSync, constants as fsConstants, existsSync, fstatSync, lstatSync, mkdirSync, openSync, readFileSync } from "node:fs";
import { writeAtomic } from "./lib/lock.mjs";
import { join } from "node:path";

import { CLAUDE_DIR, REPORTS_DIR, discoverProjects, worklogPaths } from "./lib/paths.mjs";
import { read as readLedger, today } from "./lib/ledger.mjs";
import { validateReport } from "./lib/validate.mjs";
import { archive as archiveDays, parseEntry, readWorklog } from "./worklog.mjs";

const CONFIG = JSON.parse(readFileSync(new URL("../config.json", import.meta.url), "utf8"));

const arg = (name, fallback = null) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const flag = (name) => process.argv.includes(`--${name}`);

/* ------------------------------------------------------------- collection */

/**
 * Every unarchived day across every project that still exists as a git repo.
 *
 * The isRepo filter is what keeps a stale slug out of your manager's inbox: `~/.claude/projects` accumulates
 * directories for transient paths (a `/tmp` scratch, a deleted clone), and one of them held 41 lines of junk.
 */
function collect({ date = null, projectFilter = null, fromArchive = false } = {}) {
  const projects = discoverProjects().filter((p) => p.isRepo);
  const out = [];
  for (const p of projects) {
    if (projectFilter && !p.name.toLowerCase().includes(projectFilter.toLowerCase())) continue;
    const paths = worklogPaths(p.path);
    // `--from-archive` re-derives a day that was already reported. Read-only by construction: the archive is
    // history and `--send` is refused in this mode, so a re-run can never move a line twice.
    const wl = fromArchive ? readWorklog({ ...paths, worklog: paths.archive }) : readWorklog(paths);
    const events = readLedger(paths.ledger);
    for (const [day, lines] of wl.days) {
      if (date && day !== date) continue;
      const entries = lines
        .filter((l) => l.trim().startsWith("-"))
        .map((l, i) => ({ ...parseEntry(l), day, project: p.name, projectPath: p.path, index: i + 1 }));
      if (entries.length) out.push({ project: p, day, entries, events });
    }
  }
  return out.sort((a, b) => (a.day === b.day ? a.project.name.localeCompare(b.project.name) : b.day.localeCompare(a.day)));
}

const label = (name) => CONFIG.projectLabels?.[name] ?? name;

/* ---------------------------------------------------------------- compose */

/**
 * The structured draft. Bullets are the logged text, grouped by project then area, with the evidence appended in
 * a compact suffix so the model can see what it is allowed to quantify.
 */
function compose(groups, { includeNext }) {
  const days = [...new Set(groups.map((g) => g.day))];
  const multiDay = days.length > 1;
  const date = days[0] ?? today();

  const shipped = [];
  const next = [];
  const drafts = [];

  for (const g of groups) {
    const heading = multiDay ? `${label(g.project.name)} — ${g.day}` : label(g.project.name);
    // `unpushed` belongs in BOTH: the work is done (it is committed) and the push is still pending. Putting it
    // only in Next hid finished work from the Shipped list, which references/worklog-format.md already said.
    const doneish = g.entries.filter((e) => !e.autoDraft && ["done", "gates-green", "unpushed"].includes(e.status ?? "done"));
    const openish = g.entries.filter((e) => !e.autoDraft && ["open", "blocked", "unpushed"].includes(e.status ?? ""));
    drafts.push(...g.entries.filter((e) => e.autoDraft).map((e) => ({ heading, e })));

    if (doneish.length) shipped.push({ heading, entries: doneish });
    if (openish.length) next.push({ heading, entries: openish });
  }

  const lines = [];
  lines.push(`Subject: ${CONFIG.subject.replace("{date}", date)}`, "", CONFIG.greeting, "");
  lines.push(
    `Summary of ${multiDay ? "recent work" : "today's work"} on ${CONFIG.areaLabel}. ` +
      `<one line: scope + gate/push status — rewrite this>`,
    "",
  );

  lines.push("Shipped:");
  for (const group of shipped) {
    if (shipped.length > 1 || group.heading !== CONFIG.areaLabel) lines.push("", `${group.heading}`);
    for (const e of group.entries) lines.push(`- ${e.area ? `${e.area}: ` : ""}${e.text}${evidenceSuffix(e)}`);
  }

  if (includeNext && next.length) {
    lines.push("", "Next:");
    for (const group of next) {
      for (const e of group.entries) {
        // An `unpushed` item is already in Shipped; repeating its sentence here reads as duplication. State the
        // pending ACTION instead, derived from the same evidence.
        if (e.status === "unpushed") {
          const n = e.shas.length;
          lines.push(`- push the ${e.area ?? "pending"} work (${n} commit${n === 1 ? "" : "s"} on the branch, awaiting your word)`);
        } else {
          lines.push(`- ${e.text} (${e.status})${evidenceSuffix(e)}`);
        }
      }
    }
  }

  lines.push("", "Best,", ...CONFIG.signOff);
  return { text: lines.join("\n"), date, days, shipped, next, drafts, multiDay };
}

const evidenceSuffix = (e) => {
  const bits = [];
  if (e.shas.length) bits.push(`${e.shas.length} commit${e.shas.length === 1 ? "" : "s"}`);
  if (e.cmds.length) bits.push(`gates: ${e.cmds.join(", ")}`);
  if (e.metrics.length) bits.push(e.metrics.join(" "));
  return bits.length ? `  [${bits.join(" · ")}]` : "";
};

/* -------------------------------------------------------------- controls */

/**
 * Each control forges exactly one violation and asserts the validator catches it. Exit 1 means the control
 * behaved (the run is a deliberate failure); exit 2 means the rule is broken and would let the defect through.
 */
function runControl(kind) {
  const base = { day: today(), project: "control", projectPath: process.cwd(), area: "control", status: "done", shas: [], cmds: [], files: [], metrics: [], autoDraft: false, hasEvidence: true, line: "- control" };
  let entries = [];
  let text = null;
  let archiveStats = null;
  let expect = "";

  if (kind === "bad-sha") {
    expect = "V1";
    entries = [{ ...base, shas: ["deadbeef1"], text: "cited a commit that does not exist" }];
  } else if (kind === "unsourced") {
    expect = "V3";
    entries = [{ ...base, hasEvidence: false, text: "fixed 4,271 findings across 93 screens" }];
  } else if (kind === "secret") {
    expect = "V5";
    entries = [{ ...base, text: "deployed with PGPASSWORD=SuperSecret123 in the env" }];
    text = "Summary: deployed with PGPASSWORD=SuperSecret123 in the env";
  } else if (kind === "lossy-archive") {
    expect = "V6";
    entries = [{ ...base, text: "archived the day" }];
    archiveStats = { movedLines: 12, archiveGained: 9 };
  } else {
    console.error(`unknown control "${kind}"`);
    process.exit(2);
  }

  const r = validateReport({ entries, events: [], text, archive: archiveStats, today: today() });
  const caught = r.failures.filter((f) => f.rule === expect);
  console.log(`[control ${kind}] expected ${expect} · failures: ${r.failures.map((f) => f.rule).join(", ") || "none"}`);
  for (const f of r.failures) console.log(redactSecrets(`  ✗ ${f.rule}: ${f.message}`));
  if (caught.length === 0) {
    console.log(`[control ${kind}] BROKEN — ${expect} did not fire, so this rule cannot detect its own defect`);
    process.exit(2);
  }
  console.log(`[control ${kind}] OK — ${expect} fired, as it must`);
  process.exit(1);
}

/* ------------------------------------------------------------------- cli */

function main() {
  for (const kind of ["bad-sha", "unsourced", "secret", "lossy-archive"]) {
    if (flag(`demo-${kind}`)) return runControl(kind);
  }

  if (process.argv[2] === "validate-text") {
    const file = process.argv[3];
    if (!file || !existsSync(file)) { console.error("usage: report.mjs validate-text <file>"); process.exit(2); }
    const text = readFileSync(file, "utf8");
    const groups = collect({ date: arg("date"), fromArchive: flag("from-archive") });
    const entries = groups.flatMap((g) => g.entries);
    const events = groups.flatMap((g) => g.events);
    const r = validateReport({ entries, events, text, today: today() });
    report(r);
    process.exit(r.ok ? 0 : 1);
  }

  const send = flag("send");
  const draft = flag("draft") || !send;
  const includeNext = !flag("no-next") && CONFIG.nextSection !== "never";

  const fromArchive = flag("from-archive");
  if (fromArchive && send) {
    console.error("[report] --send is refused with --from-archive: those days are already archived");
    process.exit(2);
  }
  const groups = collect({ date: arg("date"), projectFilter: arg("project"), fromArchive });
  if (!groups.length) {
    console.log("[report] nothing unarchived to report — the worklog is empty for that scope");
    process.exit(0);
  }

  const composed = compose(groups, { includeNext });
  const entries = groups.flatMap((g) => g.entries);
  const events = groups.flatMap((g) => g.events);

  const v = validateReport({ entries, events, text: composed.text, today: today() });
  report(v);
  if (!v.ok) {
    console.log("\n[report] BLOCKED — nothing emitted. Fix the entries above (or add their evidence) and re-run.");
    process.exit(1);
  }

  if (flag("json")) {
    console.log(JSON.stringify({ date: composed.date, days: composed.days, shipped: composed.shipped, next: composed.next, drafts: composed.drafts.length }, null, 2));
    return;
  }

  console.log(`\n${composed.text}\n`);

  const out = writeReportFile(`${composed.date}${composed.multiDay ? "-rollup" : ""}`, `${composed.text}\n`);
  console.log(`[report] draft written to ${out.replace(CLAUDE_DIR, "~/.claude")}`);

  if (composed.drafts.length) {
    const n = composed.drafts.length;
    console.log(`\n[report] ${n} auto-draft entr${n === 1 ? "y" : "ies"} ${n === 1 ? "was" : "were"} EXCLUDED from Shipped and need${n === 1 ? "s" : ""} review:`);
    for (const d of composed.drafts) console.log(`  · ${d.heading}: ${d.e.text}`);
  }

  if (!send) {
    console.log("[report] draft only — nothing archived. Re-run with --send once you have taken the mail.");
    return;
  }

  // --send: archive per project, then assert V6 on the real numbers rather than trusting the move.
  // R-102: archive exactly the validated snapshot (project -> day -> lines); later appends stay live.
  let movedLines = 0;
  let archiveGained = 0;
  let alreadyArchived = 0;
  const byProject = new Map();
  for (const g of groups) {
    if (!byProject.has(g.project.path)) byProject.set(g.project.path, new Map());
    byProject.get(g.project.path).set(g.day, g.entries.map((e) => e.line));
  }
  for (const [path, snapshot] of byProject) {
    const r = archiveDays([...snapshot.keys()], path, snapshot);
    movedLines += r.movedLines;
    archiveGained += r.archiveGained;
    alreadyArchived += r.alreadyArchived ?? 0;
  }
  const post = validateReport({ entries: [], events, archive: { movedLines, archiveGained, alreadyArchived }, today: today() });
  if (!post.ok) {
    report(post);
    console.log("[report] ARCHIVE INTEGRITY FAILED — inspect worklog-archive.md before trusting it");
    process.exit(1);
  }
  console.log(`[report] archived ${movedLines} line(s) across ${byProject.size} project(s); worklogs cleared`);
}

/**
 * R-109: write a report without ever following or truncating an existing file. The reports dir must be a real
 * directory owned by this user. An existing path that is a symlink, a hard link (nlink > 1) or not a regular file is
 * refused and nothing is written. An existing regular file with other content (an owner edit, or an earlier draft)
 * is kept, and the new draft gets the next free versioned name (`<date>-2.md`, ...). New files are written to a temp
 * file in the reports dir and renamed into place.
 */
function writeReportFile(base, text) {
  mkdirSync(REPORTS_DIR, { recursive: true, mode: 0o700 });
  const d = lstatSync(REPORTS_DIR);
  if (!d.isDirectory() || d.isSymbolicLink() || (typeof process.getuid === "function" && d.uid !== process.getuid())) {
    console.error("[report] refusing: the reports directory is not a real directory you own; nothing was written");
    process.exit(1);
  }
  for (let v = 1; v <= 99; v++) {
    const path = join(REPORTS_DIR, `${base}${v === 1 ? "" : `-${v}`}.md`);
    let fd;
    try {
      fd = openSync(path, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW);
    } catch (e) {
      if (e?.code === "ENOENT") { writeAtomic(path, text, 0o600); return path; }
      console.error(`[report] refusing: ${path.replace(CLAUDE_DIR, "~/.claude")} is a link or unreadable; nothing was written`);
      process.exit(1);
    }
    try {
      const st = fstatSync(fd);
      if (!st.isFile() || st.nlink > 1) {
        console.error(`[report] refusing: ${path.replace(CLAUDE_DIR, "~/.claude")} is not a single regular file; nothing was written`);
        process.exit(1);
      }
      if (readFileSync(fd, "utf8") === text) return path; // identical draft already there
    } finally {
      closeSync(fd);
    }
  }
  console.error("[report] refusing: no free versioned report name; nothing was written");
  process.exit(1);
}

function report(v) {
  console.log(`[report] validator: ${v.failures.length} failure(s), ${v.notes.length} note(s)`);
  // R-103: every diagnostic passes through the secret mask before it reaches stdout or cron.log.
  for (const f of v.failures) console.log(redactSecrets(`  ✗ ${f.rule}: ${f.message}${f.where ? `\n      at ${f.where}` : ""}`));
  for (const n of v.notes) console.log(redactSecrets(`  · ${n.rule}: ${n.message}${n.where ? ` (at ${n.where})` : ""}`));
}

if (import.meta.url === `file://${process.argv[1]}`) main();
