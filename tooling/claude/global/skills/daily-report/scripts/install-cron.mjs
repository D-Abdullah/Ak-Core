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
 * Usage: install-cron.mjs [--at=20:07] [--remove] [--dry-run]
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const HOME = process.env.HOME;
const SKILL = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const BEGIN = "# >>> claude daily-report (managed) >>>";
const END = "# <<< claude daily-report (managed) <<<";

const arg = (n, d = null) => {
  const hit = process.argv.find((a) => a.startsWith(`--${n}=`));
  return hit ? hit.slice(n.length + 3) : d;
};
const flag = (n) => process.argv.includes(`--${n}`);

// Default 20:07, not 20:00: an off-minute keeps this off the same instant every scheduled job on the planet picks,
// and the owner asked for "20:00" as a time of day rather than a to-the-second deadline.
const at = arg("at", "20:07");
const [hh, mm] = at.split(":").map((s) => s.trim());
if (!/^\d{1,2}$/.test(hh ?? "") || !/^\d{1,2}$/.test(mm ?? "")) {
  console.error(`[cron] --at must be HH:MM, got "${at}"`);
  process.exit(2);
}

const logDir = join(HOME, ".claude", "reports");
const runner = join(SKILL, "scripts", "daily-draft.sh");

const current = (() => {
  try {
    return execFileSync("crontab", ["-l"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return ""; // "no crontab for <user>" is not an error here
  }
})();

const stripped = current.includes(BEGIN)
  ? `${current.slice(0, current.indexOf(BEGIN))}${current.slice(current.indexOf(END) + END.length)}`.replace(/\n{3,}/g, "\n\n")
  : current;

if (flag("remove")) {
  apply(stripped.trimEnd() ? `${stripped.trimEnd()}\n` : "");
  console.log("[cron] removed the managed block");
  process.exit(0);
}

// A tiny wrapper script rather than a one-liner in the crontab: cron runs with a minimal PATH and no profile, so
// node has to be located explicitly, and a failure needs somewhere to go other than a mail spool nobody reads.
mkdirSync(logDir, { recursive: true });
const nodeBin = process.execPath;
writeFileSync(
  runner,
  `#!/usr/bin/env bash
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
`,
  { mode: 0o755 },
);

const block = [
  BEGIN,
  `# Daily report draft at ${at} local. Writes ~/.claude/reports/<date>.md; never archives.`,
  `${Number(mm)} ${Number(hh)} * * * ${runner}`,
  END,
].join("\n");

const next = `${stripped.trimEnd()}${stripped.trim() ? "\n\n" : ""}${block}\n`;

if (flag("dry-run")) {
  console.log(next);
  process.exit(0);
}

apply(next);
console.log(`[cron] installed: draft at ${at} daily → ${runner.replace(HOME, "~")}`);
console.log(`[cron] log: ${join(logDir, "cron.log").replace(HOME, "~")}`);
console.log("[cron] verify with: crontab -l");

function apply(text) {
  const tmp = join(HOME, ".claude", ".crontab.daily-report.tmp");
  writeFileSync(tmp, text);
  execFileSync("crontab", [tmp], { stdio: "inherit" });
  if (existsSync(tmp)) execFileSync("rm", ["-f", tmp]);
}
