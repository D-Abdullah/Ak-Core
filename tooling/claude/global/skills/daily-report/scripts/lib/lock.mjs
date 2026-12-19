/**
 * daily-report — an exclusive lock for `worklog.md` and atomic file replacement.
 *
 * Several Claude sessions run against this machine at once, and two of them rewriting the same markdown file with
 * read-modify-write would interleave or lose a line. Append-only JSONL needs no lock (a single `O_APPEND` write is
 * atomic), but the human worklog is grouped under date headings, so writing it means reading it first.
 *
 * `wx` (exclusive create) is the primitive. The lockfile records the holder's pid and process start time. A lock is
 * reclaimed only when its holder is provably gone, never because of its age: a suspended holder keeps its lock
 * (Codex review 5, R-101). Reclamation is single-winner per observed lockfile (R-107, see reclaim()). A caller that cannot get the lock within MAX_WAIT_MS gets `{ ok: false }` and its
 * callback is NOT run: a mutating callback never runs without exclusive ownership.
 *
 * writeAtomic() replaces a file by writing a temporary file in the same directory, flushing it, and renaming it
 * over the target, so a crash or ENOSPC can never leave a truncated worklog or archive (R-88, R-100).
 */
import { closeSync, existsSync, fstatSync, fsyncSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, statSync, unlinkSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { randomBytes } from "node:crypto";

const MAX_WAIT_MS = Number(process.env.DAILY_REPORT_LOCK_WAIT_MS) > 0 ? Number(process.env.DAILY_REPORT_LOCK_WAIT_MS) : 3_000;
const RETRY_MS = 40;
// A lockfile without a readable pid (the holder died between create and write) is reclaimed after this long.
const NO_PID_TTL_MS = 10_000;

const sleep = (ms) => {
  // Synchronous by design: hooks are short-lived processes. Atomics.wait blocks without spinning the CPU.
  const shared = new Int32Array(new SharedArrayBuffer(4));
  Atomics.wait(shared, 0, 0, ms);
};

function alive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e?.code === "EPERM"; }
}

/** A process's start time (Linux /proc, clock ticks since boot), so a reused pid is not mistaken for the owner. */
function startOf(pid) {
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
    return stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19] ?? null;
  } catch { return null; }
}
const OWNER = () => `${process.pid} ${startOf(process.pid) ?? "-"}\n`;

/** True when the owner recorded in `text` is provably gone. */
function ownerGone(text, mtimeMs) {
  const [pidText, start] = String(text).trim().split(/\s+/);
  const pid = Number(pidText);
  if (!(Number.isInteger(pid) && pid > 0)) return Date.now() - mtimeMs > NO_PID_TTL_MS;
  if (!alive(pid)) return true;
  const now = startOf(pid);
  return Boolean(start && start !== "-" && now && now !== start);
}

const ident = (st) => `${st.dev}-${st.ino}-${st.ctimeNs}`;

/**
 * Remove an abandoned lockfile without ever removing a live one (Codex review 6, R-107).
 *
 * Two reclaimers can observe the same dead owner. Only one may act on that observation: each must first create a
 * marker named after the exact lockfile it observed (device, inode and change time) with O_EXCL. The single winner
 * re-checks that the path still names that same file and unlinks it. A late reclaimer finds the marker and does
 * nothing, so it can never remove a newer lock that a live process created after the first reclamation. Markers
 * are small and are pruned after a day.
 */
function reclaim(lockPath) {
  let fd;
  try { fd = openSync(lockPath, "r"); } catch { return; }
  let st, text;
  try { st = fstatSync(fd, { bigint: true }); text = readFileSync(fd, "utf8"); } finally { closeSync(fd); }
  if (!ownerGone(text, Number(st.mtimeMs))) return;
  const marker = `${lockPath}.reclaim.${ident(st)}`;
  let m;
  try { m = openSync(marker, "wx", 0o600); } catch { return; } // another reclaimer owns this observation
  closeSync(m);
  try {
    const now = statSync(lockPath, { bigint: true });
    if (ident(now) === ident(st)) unlinkSync(lockPath);
  } catch { /* already gone */ }
  try {
    const dir = dirname(lockPath), base = `${basename(lockPath)}.reclaim.`;
    for (const n of readdirSync(dir)) {
      if (n.startsWith(base) && Date.now() - statSync(join(dir, n)).mtimeMs > 86_400_000) rmSync(join(dir, n), { force: true });
    }
  } catch { /* pruning is best effort */ }
}

/** True when a lockfile exists and its owner is not provably gone. */
function abandoned(lockPath) {
  try { return ownerGone(readFileSync(lockPath, "utf8"), statSync(lockPath).mtimeMs); } catch { return false; }
}

/**
 * Run `fn` holding the lock. Returns `{ ok: true, value }`, or `{ ok: false }` when the lock could not be acquired
 * within MAX_WAIT_MS; then `fn` was not run. Release removes the lockfile only if the path still names the file this
 * call created.
 */
export function withLock(lockPath, fn) {
  mkdirSync(dirname(lockPath), { recursive: true });
  const deadline = Date.now() + MAX_WAIT_MS;
  let fd = null;
  while (fd === null) {
    try {
      fd = openSync(lockPath, "wx", 0o600);
      writeSync(fd, OWNER());
      fsyncSync(fd);
    } catch (e) {
      if (fd !== null) { try { closeSync(fd); } catch { /* ignore */ } fd = null; throw e; }
      if (e?.code !== "EEXIST") throw e;
      reclaim(lockPath);
      if (existsSync(lockPath)) {
        if (Date.now() >= deadline) return { ok: false };
        sleep(RETRY_MS);
      }
    }
  }
  const mine = fstatSync(fd, { bigint: true });
  try {
    return { ok: true, value: fn() };
  } finally {
    try {
      const now = statSync(lockPath, { bigint: true });
      if (now.dev === mine.dev && now.ino === mine.ino) unlinkSync(lockPath);
    } catch { /* already gone */ }
    try { closeSync(fd); } catch { /* already closed */ }
  }
}

/** Replace `path` with `data` atomically: temp file in the same directory, fsync, rename, fsync the directory. */
export function writeAtomic(path, data, mode = 0o644) {
  const dir = dirname(path);
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.${basename(path)}.${process.pid}.${randomBytes(6).toString("hex")}.tmp`);
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(String(data), "utf8");
  let fd = null;
  try {
    fd = openSync(tmp, "wx", mode);
    let off = 0;
    while (off < buf.length) off += writeSync(fd, buf, off, buf.length - off);
    fsyncSync(fd);
    closeSync(fd); fd = null;
    renameSync(tmp, path);
  } catch (e) {
    if (fd !== null) { try { closeSync(fd); } catch { /* ignore */ } }
    rmSync(tmp, { force: true });
    throw e;
  }
  try { const d = openSync(dir, "r"); try { fsyncSync(d); } finally { closeSync(d); } } catch { /* best effort */ }
}

/** True when a lockfile exists and its holder is alive — used by doctor.mjs to report a wedged lock. */
export function locked(lockPath) {
  return existsSync(lockPath) && !abandoned(lockPath);
}

/** The pid recorded in the lockfile, for diagnostics. */
export function lockHolder(lockPath) {
  try { return readFileSync(lockPath, "utf8").trim(); } catch { return null; }
}
