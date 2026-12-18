#!/usr/bin/env node
/**
 * daily-report — doctor.mjs
 *
 * One command that answers "is this actually working?" without waiting for tomorrow's report to be wrong.
 *
 * It checks the plumbing (paths, ledger writability, hooks wired, cron registered), the discipline (every
 * validator control still fails), and the invariants (append is idempotent, concurrent appends do not interleave,
 * archive conserves entry lines). Anything it cannot verify it reports as UNKNOWN rather than passing — a
 * self-test that prints green when it measured nothing is the failure mode this whole skill was built against.
 *
 * Usage: doctor.mjs [--fix-lock] [--verbose]
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CLAUDE_DIR, REPORTS_DIR, discoverProjects, worklogPaths } from "./lib/paths.mjs";
import { isGateCommand, commandId, read as readLedger, today } from "./lib/ledger.mjs";
import { locked, lockHolder } from "./lib/lock.mjs";

const SKILL = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const VERBOSE = process.argv.includes("--verbose");
const results = [];
const add = (state, name, detail = "") => results.push({ state, name, detail });
const pass = (n, d) => add("PASS", n, d);
const fail = (n, d) => add("FAIL", n, d);
const unknown = (n, d) => add("UNKNOWN", n, d);

/* ------------------------------------------------------------- plumbing */

for (const f of ["SKILL.md", "config.json", "scripts/worklog.mjs", "scripts/report.mjs", "scripts/hooks/on-commit.mjs", "scripts/hooks/on-session-end.mjs", "references/worklog-format.md", "references/email-template.md", "references/validator-rules.md"]) {
  existsSync(join(SKILL, f)) ? pass(`file ${f}`) : fail(`file ${f}`, "missing");
}

try {
  const cfg = JSON.parse(readFileSync(join(SKILL, "config.json"), "utf8"));
  const need = ["subject", "greeting", "areaLabel", "signOff"];
  const missing = need.filter((k) => !cfg[k]);
  missing.length ? fail("config fields", `missing ${missing.join(", ")}`) : pass("config fields", `subject/greeting/area/sign-off present`);
  cfg.autoSend === false ? pass("config autoSend=false", "the skill can never send mail by itself") : fail("config autoSend", "must stay false — there is no mail integration");
} catch (e) {
  fail("config.json", String(e.message));
}

/* --------------------------------------------------------------- hooks */

const settingsPath = join(CLAUDE_DIR, "settings.json");
try {
  const s = JSON.parse(readFileSync(settingsPath, "utf8"));
  const flat = JSON.stringify(s.hooks ?? {});
  flat.includes("on-commit.mjs") ? pass("hook wired: PostToolUse → on-commit") : fail("hook wired: PostToolUse → on-commit", "not found in ~/.claude/settings.json");
  flat.includes("on-session-end.mjs") ? pass("hook wired: SessionEnd → on-session-end") : fail("hook wired: SessionEnd → on-session-end", "not found in ~/.claude/settings.json");
} catch {
  fail("~/.claude/settings.json", "unreadable or invalid JSON");
}

/* ---------------------------------------------------------------- cron */

try {
  // The SYSTEM crontab, deliberately: Claude Code's own cron is session-only (in memory, gone when Claude exits,
  // auto-expiring after 7 days), so it cannot deliver a daily report. Only the user crontab survives a reboot.
  const out = execFileSync("bash", ["-lc", "crontab -l 2>/dev/null || true"], { encoding: "utf8" });
  const runner = join(SKILL, "scripts", "daily-draft.sh");
  const active = out.split("\n").filter((l) => l.includes("daily-draft.sh") && !l.trim().startsWith("#"));
  // Match THIS install's runner. Matching any `daily-draft.sh` line reported a failure when the crontab held an
  // entry from a different install (another user, another HOME) — a confusing red for something that is not wrong.
  const mine = active.find((l) => l.includes(runner));
  if (mine) {
    const when = mine.trim().split(/\s+/).slice(0, 5).join(" ");
    existsSync(runner)
      ? pass("cron entry", `${when} → daily-draft.sh (draft only, never archives)`)
      : fail("cron runner", `the crontab references ${runner} but that file is missing — re-run scripts/install-cron.mjs`);
  } else if (active.length) {
    unknown("cron entry", `the crontab has a daily-draft.sh line for a DIFFERENT install (${active.length}); this one is not scheduled — run scripts/install-cron.mjs if you want it`);
  } else {
    unknown("cron entry", "not scheduled — run scripts/install-cron.mjs for the daily draft (optional; the report works on demand)");
  }
} catch (e) {
  fail("cron entry", `could not read the crontab: ${e.message}`);
}

/* ------------------------------------------------------- gate detection */

const gateSamples = [
  ["pnpm turbo run lint typecheck", true],
  ["pnpm audit:admin-gate", true],
  ["node tools/admin-audit/gate.mjs", true],
  ["git push origin main", true],
  ["ls -la", false],
  ["cat README.md", false],
  ["printf \"pnpm test\"", false],
];
const wrong = gateSamples.filter(([cmd, want]) => isGateCommand(cmd) !== want);
wrong.length === 0
  ? pass("gate-command detection", `${gateSamples.length} samples classified correctly`)
  : fail("gate-command detection", wrong.map(([c]) => c).join(" | "));

commandId("pnpm turbo run lint typecheck") === "turbo-run-lint-typecheck"
  ? pass("command id derivation")
  : fail("command id derivation", commandId("pnpm turbo run lint typecheck"));

/* ------------------------------------------------------------ controls */

for (const c of ["bad-sha", "unsourced", "secret", "lossy-archive"]) {
  const code = run(["node", join(SKILL, "scripts/report.mjs"), `--demo-${c}`]);
  // 1 = the control behaved (a deliberate failure). 2 = the rule did not fire, i.e. it cannot detect its defect.
  if (code === 1) pass(`control --demo-${c}`, "the rule fired, as it must");
  else if (code === 2) fail(`control --demo-${c}`, "the rule did NOT fire — it cannot detect its own defect");
  else fail(`control --demo-${c}`, `unexpected exit ${code}`);
}

/* ---------------------------------------------------------- invariants */

const scratch = mkdtempSync(join(tmpdir(), "daily-report-doctor-"));
try {
  run(["git", "init", "-q", scratch]);
  run(["git", "-C", scratch, "config", "user.email", "doctor@local"]);
  run(["git", "-C", scratch, "config", "user.name", "doctor"]);
  writeFileSync(join(scratch, "f.txt"), "x\n");
  run(["git", "-C", scratch, "add", "-A"]);
  run(["git", "-C", scratch, "commit", "-qm", "chore(doctor): scratch commit"]);

  const W = join(SKILL, "scripts/worklog.mjs");

  // idempotency: the same line twice is one line
  run(["node", W, "append", "doctor idempotency probe", `--project=${scratch}`, "--area=doctor"]);
  run(["node", W, "append", "doctor idempotency probe", `--project=${scratch}`, "--area=doctor"]);
  const p = worklogPaths(scratch);
  const count = (needle) => readFileSync(p.worklog, "utf8").split("\n").filter((l) => l.includes(needle)).length;
  count("idempotency probe") === 1 ? pass("append is idempotent") : fail("append is idempotent", `${count("idempotency probe")} copies`);

  // concurrency: 12 parallel appends produce 12 well-formed lines
  execFileSync("bash", ["-lc", `seq 1 12 | xargs -P12 -I{} node ${W} append "concurrent {}" --area=doctor --project=${scratch} >/dev/null 2>&1`], { encoding: "utf8" });
  const lines = readFileSync(p.worklog, "utf8").split("\n").filter((l) => /concurrent \d+/.test(l));
  const malformed = lines.filter((l) => !/^- \d{2}:\d{2} · doctor — concurrent \d+ · status:done$/.test(l));
  lines.length === 12 && malformed.length === 0
    ? pass("concurrent appends", "12 of 12 written, none interleaved")
    : fail("concurrent appends", `${lines.length} written, ${malformed.length} malformed`);

  // archive conserves entry lines
  const before = readFileSync(p.worklog, "utf8").split("\n").filter((l) => l.trim().startsWith("-")).length;
  const out = execFileSync("node", [W, "archive", `--dates=${today()}`, `--project=${scratch}`], { encoding: "utf8" });
  const m = /archived \d+ day\(s\), (\d+) line\(s\); archive gained (\d+)/.exec(out);
  if (!m) fail("archive conserves lines", out.trim());
  else if (Number(m[1]) === before && Number(m[1]) === Number(m[2])) pass("archive conserves lines", `${before} moved, ${m[2]} gained`);
  else fail("archive conserves lines", `${before} present, ${m[1]} moved, ${m[2]} gained`);

  const cleared = readFileSync(p.worklog, "utf8").trim().split("\n").length === 1;
  cleared ? pass("worklog cleared after archive") : fail("worklog cleared after archive", "entries remain");

  // the hooks must never throw, even on garbage input
  const hookCode = run(["bash", "-lc", `echo 'not json' | node ${join(SKILL, "scripts/hooks/on-commit.mjs")}`]);
  hookCode === 0 ? pass("commit hook fails open on bad input") : fail("commit hook fails open on bad input", `exit ${hookCode}`);
  const endCode = run(["bash", "-lc", `echo '{}' | node ${join(SKILL, "scripts/hooks/on-session-end.mjs")}`]);
  endCode === 0 ? pass("session hook fails open on bad input") : fail("session hook fails open on bad input", `exit ${endCode}`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
  rmSync(join(CLAUDE_DIR, "projects", scratch.replace(/\//g, "-")), { recursive: true, force: true });
}

/* ------------------------------------------------------------- projects */

const projects = discoverProjects();
const reportable = projects.filter((p) => p.isRepo);
reportable.length
  ? pass("reportable projects", reportable.map((p) => p.name).join(", "))
  : unknown("reportable projects", "no project has a worklog yet — the first commit will create one");
for (const p of projects.filter((x) => !x.isRepo)) {
  unknown(`skipped ${p.slug}`, `resolves to ${p.path ?? "nothing"} which is not a git repo — excluded from reports by design`);
}

for (const p of reportable) {
  const paths = worklogPaths(p.path);
  if (locked(paths.lock)) {
    fail(`lock held for ${p.name}`, `pid ${lockHolder(paths.lock)} — remove ${paths.lock} if that process is gone`);
  }
  const events = readLedger(paths.ledger);
  if (VERBOSE) unknown(`ledger ${p.name}`, `${events.length} event(s)`);
}

existsSync(REPORTS_DIR) ? pass("reports dir") : unknown("reports dir", "created on the first draft");

/* --------------------------------------------------------------- output */

const counts = results.reduce((a, r) => ({ ...a, [r.state]: (a[r.state] ?? 0) + 1 }), {});
for (const r of results) {
  if (r.state === "PASS" && !VERBOSE) continue;
  console.log(`${r.state.padEnd(8)} ${r.name}${r.detail ? ` — ${r.detail}` : ""}`);
}
console.log(`\n[doctor] ${counts.PASS ?? 0} pass · ${counts.FAIL ?? 0} fail · ${counts.UNKNOWN ?? 0} unknown${VERBOSE ? "" : "  (run with --verbose to see passes)"}`);
process.exit((counts.FAIL ?? 0) > 0 ? 1 : 0);

function run(argv) {
  try {
    execFileSync(argv[0], argv.slice(1), { stdio: "ignore" });
    return 0;
  } catch (e) {
    return typeof e.status === "number" ? e.status : 127;
  }
}
