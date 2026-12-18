/**
 * daily-report — an exclusive lock for `worklog.md` and atomic file replacement.
 *
 * Several Claude sessions run against this machine at once, and two of them rewriting the same markdown file with
 * read-modify-write would interleave or lose a line. Append-only JSONL needs no lock (a single `O_APPEND` write is
 * atomic), but the human worklog is grouped under date headings, so writing it means reading it first.
 *
 * `wx` (exclusive create) is the primitive. The lockfile records the holder's pid. A lock is reclaimed only when
 * its holder is provably gone (the pid no longer exists), never because of its age: a suspended holder keeps its
 * lock (Codex review 5, R-101). A caller that cannot get the lock within MAX_WAIT_MS gets `{ ok: false }` and its
 * callback is NOT run: a mutating callback never runs without exclusive ownership.
 *
 * writeAtomic() replaces a file by writing a temporary file in the same directory, flushing it, and renaming it
 * over the target, so a crash or ENOSPC can never leave a truncated worklog or archive (R-88, R-100).
 */
import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, statSync, writeSync } from "node:fs";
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

/** True when the lock's holder is provably gone. */
function abandoned(lockPath) {
  let text = "";
  try { text = readFileSync(lockPath, "utf8").trim(); } catch { return false; }
  const pid = Number(text);
  if (Number.isInteger(pid) && pid > 0) return !alive(pid);
  try { return Date.now() - statSync(lockPath).mtimeMs > NO_PID_TTL_MS; } catch { return false; }
}

/**
 * Run `fn` holding the lock. Returns `{ ok: true, value }`, or `{ ok: false }` when the lock could not be acquired
 * within MAX_WAIT_MS; then `fn` was not run.
 */
export function withLock(lockPath, fn) {
  mkdirSync(dirname(lockPath), { recursive: true });
  const deadline = Date.now() + MAX_WAIT_MS;
  let fd = null;
  while (fd === null) {
    try {
      fd = openSync(lockPath, "wx", 0o600);
      writeSync(fd, `${process.pid}\n`);
      fsyncSync(fd);
    } catch (e) {
      if (fd !== null) { try { closeSync(fd); } catch { /* ignore */ } rmSync(lockPath, { force: true }); throw e; }
      if (e?.code !== "EEXIST") throw e;
      if (abandoned(lockPath)) {
        // Reclaim by rename, so two reclaimers cannot both delete a lock a third process just created.
        const grave = `${lockPath}.stale.${process.pid}.${randomBytes(4).toString("hex")}`;
        try { renameSync(lockPath, grave); rmSync(grave, { force: true }); } catch { /* another process won */ }
        continue;
      }
      if (Date.now() >= deadline) return { ok: false };
      sleep(RETRY_MS);
    }
  }
  try {
    return { ok: true, value: fn() };
  } finally {
    try { closeSync(fd); } catch { /* already closed */ }
    try { rmSync(lockPath, { force: true }); } catch { /* already gone */ }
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
