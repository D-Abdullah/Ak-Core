#!/usr/bin/env node
/**
 * daily-report — install (or remove) the durable 20:00 daily draft.
 *
 * WHY THE SYSTEM CRONTAB AND NOT CronCreate: Claude Code's own cron is session-only — the job lives in memory,
 * is gone when Claude exits, and auto-expires after 7 days. A daily report that only fires while a chat happens
 * to be open is not automation. The user's crontab survives reboots and needs nothing running.
 *
 * What the job does at 20:00 every day: run `report.mjs --draft`, which validates and writes
 * `~/.claude/reports/YYYY-MM-DD.md`. It NEVER archives — archiving is `--send`, i.e. the moment you have actually
 * taken the mail. A scheduled job that clears an unread log is a data-loss bug with a calendar entry.
 *
 * Idempotent: the block is delimited by markers, so re-running replaces rather than duplicates.
 *
 * Safety (Codex review 5, R-87, R-97): a crontab read that fails for any reason other than "no crontab for <user>"
 * aborts with nothing written; a malformed managed block aborts; --dry-run (with or without --remove) prints only
 * the proposed managed block and performs zero writes; the runner is replaced atomically.
 *
 * Usage: install-cron.mjs [--at=20:07] [--remove] [--dry-run]
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { writeAtomic } from "./lib/lock.mjs";

const HOME = process.env.HOME;
const SKILL = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const BEGIN = "# >>> claude daily-report (managed) >>>";
const END = "# <<< claude daily-report (managed) <<<";

const arg = (n, d = null) => {
  const hit = process.argv.find((a) => a.startsWith(`--${n}=`));
  return hit ? hit.slice(n.length + 3) : d;
};
const flag = (n) => process.argv.includes(`--${n}`);
const die = (msg) => { console.error(`[cron] ${msg}; nothing was changed`); process.exit(1); };
const dryRun = flag("dry-run");

// Default 20:07, not 20:00: an off-minute keeps this off the same instant every scheduled job on the planet picks,
// and the owner asked for "20:00" as a time of day rather than a to-the-second deadline.
const at = arg("at", "20:07");
const [hh, mm] = at.split(":").map((s) => s.trim());
if (!/^\d{1,2}$/.test(hh ?? "") || !/^\d{1,2}$/.test(mm ?? "") || Number(hh) > 23 || Number(mm) > 59) {
  console.error(`[cron] --at must be HH:MM, got "${at}"`);
  process.exit(2);
}

const logDir = join(HOME, ".claude", "reports");
const runner = join(SKILL, "scripts", "daily-draft.sh");

// R-87: only a confirmed absent crontab reads as empty. Every other failure aborts before anything is written.
const listed = spawnSync("crontab", ["-l"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 16 * 1024 * 1024 });
let current;
if (listed.error) die(`could not run crontab -l (${listed.error.code ?? "error"})`);
else if (listed.status === 0) current = listed.stdout;
else if (/^no crontab for /im.test(listed.stderr ?? "")) current = "";
else die(`crontab -l failed (exit ${listed.status})`);

// R-108: markers count only as exact, whole lines, and the managed block must have exactly the shape this script
// writes (the two markers, comment lines, one daily-draft.sh schedule line). Anything else aborts; every byte
// outside the block is preserved.
const rows = current.split("\n");
const bi = rows.flatMap((l, i) => (l === BEGIN ? [i] : []));
const ei = rows.flatMap((l, i) => (l === END ? [i] : []));
const begins = bi.length;
if (bi.length !== ei.length || bi.length > 1 || (bi.length === 1 && ei[0] < bi[0])) {
  die("the crontab has a malformed daily-report managed block; fix it by hand with crontab -e");
}
if (begins) {
  const inner = rows.slice(bi[0] + 1, ei[0]);
  const schedules = inner.filter((l) => /^\d{1,2} \d{1,2} \* \* \* \S*\/daily-draft\.sh$/.test(l));
  if (schedules.length !== 1 || inner.some((l) => !(l.startsWith("# ") || schedules.includes(l)))) {
    die("the daily-report managed block holds unexpected lines; fix it by hand with crontab -e");
  }
}
const stripped = begins ? [...rows.slice(0, bi[0]), ...rows.slice(ei[0] + 1)].join("\n") : current;

if (flag("remove")) {
  if (dryRun) {
    console.log(begins ? "[cron] dry run: would remove the managed block" : "[cron] dry run: no managed block to remove");
    process.exit(0);
  }
  if (begins) apply(stripped.trimEnd() ? `${stripped.trimEnd()}\n` : "");
  console.log(begins ? "[cron] removed the managed block" : "[cron] no managed block was installed");
  process.exit(0);
}

// A tiny wrapper script rather than a one-liner in the crontab: cron runs with a minimal PATH and no profile, so
// node has to be located explicitly, and a failure needs somewhere to go other than a mail spool nobody reads.
const nodeBin = process.execPath;
const runnerText = `#!/usr/bin/env bash
# Managed by ~/.claude/skills/daily-report/scripts/install-cron.mjs — edit that, not this.
# Runs the daily DRAFT. It validates and writes ~/.claude/reports/<date>.md. It never archives; only --send does.
set -uo pipefail
LOG="${logDir}/cron.log"
{
  echo "=== $(date -Is) daily-report draft ==="
  "${nodeBin}" "${SKILL}/scripts/report.mjs" --draft
  echo "exit=$?"
} >> "$LOG" 2>&1

# Best-effort desktop notification; absent on a headless box, which is fine.
if command -v notify-send >/dev/null 2>&1; then
  TODAY="$(date +%F)"
  if [ -f "${logDir}/$TODAY.md" ]; then
    notify-send "Daily report" "Draft ready: ~/.claude/reports/$TODAY.md" 2>/dev/null || true
  fi
fi
`;

const block = [
  BEGIN,
  `# Daily report draft at ${at} local. Writes ~/.claude/reports/<date>.md; never archives.`,
  `${Number(mm)} ${Number(hh)} * * * ${runner}`,
  END,
].join("\n");

if (dryRun) {
  // R-97: computed in memory only; unrelated crontab lines are not printed (they may hold sensitive arguments).
  console.log(`[cron] dry run: would write ${runner.replace(HOME, "~")} and install this managed block:\n${block}`);
  process.exit(0);
}

const next = `${stripped.trimEnd()}${stripped.trim() ? "\n\n" : ""}${block}\n`;
mkdirSync(logDir, { recursive: true });
if (!existsSync(runner) || readFileSync(runner, "utf8") !== runnerText) writeAtomic(runner, runnerText, 0o755);
apply(next);
console.log(`[cron] installed: draft at ${at} daily → ${runner.replace(HOME, "~")}`);
console.log(`[cron] log: ${join(logDir, "cron.log").replace(HOME, "~")}`);
console.log("[cron] verify with: crontab -l");

function apply(text) {
  const dir = join(HOME, ".claude");
  const tmp = join(dir, `.crontab.daily-report.${process.pid}.tmp`);
  writeAtomic(tmp, text, 0o600);
  const r = spawnSync("crontab", [tmp], { stdio: "inherit" });
  rmSync(tmp, { force: true });
  if (r.error || r.status !== 0) die("crontab could not install the new table");
}
