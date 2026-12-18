/**
 * daily-report — the validator (V1…V7).
 *
 * This is the reason the skill exists in this shape. On 2026-08-11 an audit deliverable shipped 13 wrong figures,
 * one overstating a data volume by 50×, because prose was allowed to carry numbers that nothing had measured. An
 * email to a manager is a worse place for that than a tracker, so the rule here is stricter: a number that cannot
 * be traced to evidence does not get printed, and the run FAILS rather than degrading quietly.
 *
 * Every rule is paired with a control (`report.mjs --demo-*`) that must make it fire. A validator whose controls
 * pass is not a validator.
 */
import { shaExists, subjectOf } from "./git.mjs";
import { successfulCommandIds } from "./ledger.mjs";

/** V3 — units that turn a bare number into a claim. */
const UNIT_WORDS =
  "files?|lines?|commits?|errors?|warnings?|findings?|routes?|screens?|cells?|tests?|rules?|metrics?|endpoints?|" +
  "roles?|rows?|days?|hours?|minutes?|%|KB|MB|GB|ms|s\\b|x\\b|×";

/**
 * V3 — numbers a report may print without evidence.
 * Dates, times, versions, ordinals and the small counting words are narrative, not measurement.
 */
const NARRATIVE = [
  /\b\d{4}-\d{2}-\d{2}\b/g,          // a date
  /\b\d{1,2}:\d{2}\b/g,              // a time
  /\bv?\d+\.\d+(?:\.\d+)?\b/g,       // a version
  /\b(?:1st|2nd|3rd|\d+th)\b/g,      // an ordinal
  /\bP\d\b/g,                        // a phase label
  /\bV\d\b/g,                        // a validator rule id
  /\bD\d{1,2}\b/g,                   // a decision id
  /\b(?:AD|FA|DF|REQ|U)-\d+\b/g,     // a finding id
];

/** V5 — secret shapes. A credential reaching a manager's inbox is unrecoverable. */
const SECRET_PATTERNS = [
  [/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, "AWS access key id"],
  [/\bghp_[A-Za-z0-9]{20,}\b/g, "GitHub personal access token"],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}\b/g, "GitHub token"],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, "Slack token"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/g, "private key block"],
  [/\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/g, "bearer token"],
  [/\b(?:password|passwd|pwd|secret|api[_-]?key|token)\s*[:=]\s*\S{6,}/gi, "inline credential"],
  [/\bPGPASSWORD=\S+/g, "postgres password"],
  [/\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^\s:]+:[^\s@]+@/g, "connection string with a password"],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, "JWT"],
];

/** Strip the things V3 must not treat as measurements, plus every evidence tag. */
function narrativeStripped(text) {
  let t = text
    .replace(/\bsha:[0-9a-f]{7,40}\b/g, " ")
    .replace(/\bcmd:[\w:./-]+/g, " ")
    .replace(/\bfile:[\w./@-]+/g, " ")
    .replace(/\bmetric:[\w.=+-]+/g, " ")
    .replace(/\bstatus:[\w-]+/g, " ");
  for (const re of NARRATIVE) t = t.replace(re, " ");
  return t;
}

/**
 * @param {object} input
 * @param {Array} input.entries   parsed worklog entries, each `{ line, text, status, shas, cmds, autoDraft, hasEvidence, project }`
 * @param {Array} input.events    ledger events for the days being reported
 * @param {string} [input.text]   the FINAL email text, when validating prose the model rewrote
 * @param {object} [input.archive] `{ movedLines, archiveGained }` from worklog.archive(), for V6
 * @param {string} input.today
 */
export function validateReport({ entries, events, text = null, archive = null, today }) {
  const failures = [];
  const notes = [];
  const fail = (rule, message, where = null) => failures.push({ rule, message, where });

  /* V1 — every cited sha exists, and still describes what the entry says it does. */
  for (const e of entries) {
    for (const sha of e.shas) {
      if (!e.projectPath) { fail("V1", `entry cites sha:${sha} but no project path is known`, e.line); continue; }
      if (!shaExists(e.projectPath, sha)) {
        fail("V1", `sha:${sha} does not exist in ${e.projectPath} (rebased away, or never existed)`, e.line);
        continue;
      }
      const subject = subjectOf(e.projectPath, sha);
      if (subject && e.text && !looselyMatches(subject, e.text)) {
        notes.push({ rule: "V1", message: `sha:${sha} subject "${subject}" reads differently from the entry text`, where: e.line });
      }
    }
  }

  /* V2 — a `cmd:` claim needs a recorded run that exited 0. */
  const passed = successfulCommandIds(events);
  for (const e of entries) {
    for (const id of e.cmds) {
      if (!passed.has(id)) {
        fail("V2", `cmd:${id} is cited but the ledger has no successful run of it — "gates green" needs a recorded exit 0`, e.line);
      }
    }
  }

  /* V3 — a metric-shaped number needs evidence on its entry. */
  const numberish = new RegExp(`(?<![\\w.])(\\d{2,}|\\d+\\s*(?:${UNIT_WORDS}))`, "gi");
  for (const e of entries) {
    if (e.hasEvidence) continue;
    const hits = [...new Set((narrativeStripped(e.text ?? "").match(numberish) ?? []).map((s) => s.trim()))];
    if (hits.length) {
      fail("V3", `unsourced number(s) ${hits.map((h) => `"${h}"`).join(", ")} — add sha:/cmd:/file:/metric: evidence or remove the figure`, e.line);
    }
  }
  if (text) {
    // The script's own `[1 commit · gates: … · metric:…]` suffix is EVIDENCE, not prose — scanning it made V3
    // report the report's own rendering as an unsourced claim. Strip it before reading the prose.
    const prose = text.replace(/\s{2}\[[^\]]*\]/g, " ");
    const hits = [...new Set((narrativeStripped(prose).match(numberish) ?? []).map((s) => s.trim()))];

    // A number is sourced when it appears in ANY digit run of an entry's evidence or text, or in the ledger.
    // Comparing whole tokens was wrong: `metric:ruled=117` sources "117", and a bare set-membership test on the
    // tag value could never see that.
    const digits = (s) => String(s).match(/\d+/g) ?? [];
    const sourced = new Set(
      entries.flatMap((e) => [
        ...(e.metrics ?? []).flatMap(digits),
        ...digits(e.text ?? ""),
        String((e.shas ?? []).length),
        String((e.cmds ?? []).length),
      ]),
    );
    const orphans = hits.filter((h) => {
      const ds = digits(h);
      if (ds.length === 0) return false;
      return !ds.every((d) => sourced.has(d) || numberAppearsInEvents(d, events));
    });
    if (orphans.length) {
      fail("V3", `the email prose prints ${orphans.map((h) => `"${h}"`).join(", ")}, which no worklog entry or ledger event supports`, "(email body)");
    }
  }

  /* V4 — the days being reported are real and not in the future. */
  for (const day of new Set(entries.map((e) => e.day))) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) fail("V4", `day "${day}" is not a calendar date`);
    else if (day > today) fail("V4", `day ${day} is in the future (machine date ${today})`);
  }

  /* V5 — no secret shapes anywhere in what would be sent. */
  const haystack = [text ?? "", ...entries.map((e) => e.line)].join("\n");
  for (const [re, label] of SECRET_PATTERNS) {
    const m = haystack.match(re);
    if (m) fail("V5", `${label} detected (${m.length} match(es)) — this text is going to a person's inbox`);
  }

  /* V6 — the archive gained exactly what the worklog lost. */
  if (archive && archive.movedLines !== archive.archiveGained) {
    fail("V6", `archive integrity: ${archive.movedLines} line(s) removed from the worklog but ${archive.archiveGained} gained in the archive`);
  }

  /* V7 — auto-drafts are surfaced, never counted as reviewed work. */
  const drafts = entries.filter((e) => e.autoDraft);
  if (drafts.length) {
    notes.push({ rule: "V7", message: `${drafts.length} auto-draft entr${drafts.length === 1 ? "y" : "ies"} must be reviewed or deleted before sending; they are listed separately and excluded from Shipped` });
  }

  return { ok: failures.length === 0, failures, notes };
}

/** Do a commit subject and an entry text describe the same change? Word-overlap, not equality. */
function looselyMatches(subject, text) {
  const norm = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3));
  const a = norm(subject);
  const b = norm(text);
  if (a.size === 0 || b.size === 0) return true;
  let hit = 0;
  for (const w of a) if (b.has(w)) hit++;
  return hit / a.size >= 0.3;
}

/** Is this figure present in the ledger (a diffstat, a file count, a command)? */
function numberAppearsInEvents(token, events) {
  const n = Number(String(token).replace(/[^\d]/g, ""));
  if (!Number.isFinite(n) || n === 0) return false;
  return events.some((e) =>
    e.fileCount === n || e.insertions === n || e.deletions === n || e.movedLines === n ||
    e.dirtyFiles === n || e.commandsPassed === n || e.commits === n);
}

export const SECRET_LABELS = SECRET_PATTERNS.map(([, l]) => l);
