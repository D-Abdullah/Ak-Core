#!/usr/bin/env node
/**
 * Regression tests for the daily-report blockers of Codex review 6 (R-106..R-109, R-111, R-112) and the automated
 * security notes SEC-08..SEC-13 (SEC-09 also covers R-113; SEC-10..13 come from the review of 732ff56).
 *
 * Usage: node tooling/tests/test-daily-report-review6.mjs [<skill-dir>]
 *   <skill-dir> defaults to tooling/claude/global/skills/daily-report in this repository. Pass the skill from an
 *   older tree (for example `git archive d4130b5`) to show that each test fails there.
 *
 * Every case runs in its own child process with HOME set to a private home under a fresh temporary directory, and
 * the child refuses to run otherwise. Nothing outside that directory is touched.
 */
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { appendFileSync, chmodSync, cpSync, linkSync, symlinkSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const REPO = resolve(dirname(SELF), "../..");

/* ------------------------------------------------------------------ helpers */

const childEnv = () => Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
const gitEnv = (extra = {}) => ({ ...childEnv(), GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", ...extra });
function sh(cwd, args, extra = {}) {
  return execFileSync("git", args, { cwd, env: gitEnv(extra), encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
}
function repo(dir, subject = "feat(x): base", extra = {}) {
  mkdirSync(dir, { recursive: true });
  sh(dir, ["init", "-q"]); sh(dir, ["config", "user.email", "t@t"]); sh(dir, ["config", "user.name", "t"]);
  writeFileSync(join(dir, "a"), `${Math.random()}\n`);
  sh(dir, ["add", "a"]); sh(dir, ["commit", "-qm", subject], extra);
  return dir;
}
function hook(ctx, payload, env = {}) {
  return spawnSync("node", [join(ctx.skill, "scripts/hooks/on-commit.mjs")], {
    input: JSON.stringify(payload), encoding: "utf8", cwd: payload.cwd ?? ctx.root,
    env: { ...childEnv(), HOME: ctx.home, ...env }, timeout: 20_000,
  });
}
const ok = (cwd, command) => ({ tool_input: { command }, cwd, session_id: "s1", tool_response: { exitCode: 0 } });
const memDir = (ctx, project) => join(ctx.home, ".claude/projects", project.replace(/\//g, "-"), "memory");
function events(ctx, project) {
  const p = join(memDir(ctx, project), ".worklog/events.jsonl");
  return existsSync(p) ? readFileSync(p, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
}
function grepTree(dir, re) {
  const hits = [];
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (st.isFile() && re.test(readFileSync(p, "latin1"))) hits.push(p);
    }
  };
  if (existsSync(dir)) walk(dir);
  return hits;
}
const today = () => { const d = new Date(); const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const daysAgo = (n) => { const d = new Date(Date.now() - n * 86_400_000); const p = (x) => String(x).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
const mod = (ctx, rel) => import(pathToFileURL(join(ctx.skill, "scripts", rel)).href);
const CANARY = `ghp_${"Q7".repeat(18)}`;

/* -------------------------------------------------------------------- cases */

const CASES = {
  "R-106: an append keeps an owner preamble and an undated entry above the first date heading": (ctx) => {
    const r = repo(join(ctx.root, "p"));
    const md = memDir(ctx, r);
    mkdirSync(md, { recursive: true });
    const orig = `# Worklog\n\nOwner note: keep this paragraph.\n- 08:00 · x — an undated entry · status:done\n\n## ${daysAgo(1)}\n\n- 09:00 · x — yesterday · status:done · sha:abcdef1\n`;
    writeFileSync(join(md, "worklog.md"), orig);
    sh(r, ["commit", "-q", "--allow-empty", "-m", "feat(x): next"]);
    hook(ctx, ok(r, "git commit -m x"));
    const now = readFileSync(join(md, "worklog.md"), "utf8");
    for (const l of orig.split("\n").filter((x) => x.trim())) assert(now.includes(l), `the line "${l.slice(0, 40)}" was lost`);
  },

  "R-107: two reclaimers of the same dead lock never run callbacks concurrently": (ctx) => {
    const lockDir = join(ctx.root, "lk"); mkdirSync(lockDir);
    const lock = join(lockDir, "worklog.lock"), log = join(ctx.root, "lock.log"), barrier = join(ctx.root, "barrier");
    const dead = spawnSync("true", [], { env: childEnv() }).pid;
    writeFileSync(lock, `${dead}\n`);
    const old = new Date(Date.now() - 120_000); utimesSync(lock, old, old);
    const env = { ...childEnv(), DAILY_REPORT_LOCK_WAIT_MS: "8000" };
    const b = spawn("node", [SELF, "--lock-child", "B", ctx.skill, lock, log, barrier], { env, stdio: "ignore" });
    const t0 = Date.now();
    while (!existsSync(`${barrier}.paused`) && Date.now() - t0 < 10_000) sleepMs(20);
    assert(existsSync(`${barrier}.paused`), "the second reclaimer never reached reclamation");
    const a = spawnSync("node", [SELF, "--lock-child", "A", ctx.skill, lock, log, barrier], { env, encoding: "utf8", timeout: 20_000 });
    assert(a.status === 0, `child A failed: ${a.stderr.slice(-200)}`);
    const t1 = Date.now();
    while (b.exitCode === null && Date.now() - t1 < 15_000) sleepMs(20);
    const seq = readFileSync(log, "utf8").trim().split("\n").map((l) => l.split(" ").slice(0, 2).join(" "));
    assert(seq.length === 4, `expected two complete callbacks, got: ${seq.join(" | ")}`);
    assert(seq[0].startsWith("enter") && seq[1].startsWith("exit") && seq[0].split(" ")[1] === seq[1].split(" ")[1],
      `callbacks overlapped: ${seq.join(" | ")}`);
  },

  "PRB-SD-201: a crashed reclaimer and an aged legacy marker both permit recovery": (ctx) => {
    const lock = join(ctx.root, "worklog.lock");
    const dead = spawnSync("true", [], { env: childEnv() }).pid;
    const env = { ...childEnv(), DAILY_REPORT_LOCK_WAIT_MS: "200" };
    const args = [SELF, "--lock-child", "crash", ctx.skill, lock];
    writeFileSync(lock, `${dead}\n`);
    const crashed = spawnSync("node", args, { env, encoding: "utf8", timeout: 5000 });
    assert(crashed.status === 42, `reclaimer did not crash at unlink (exit=${crashed.status})`);
    assert(existsSync(lock), "the crash fixture removed the lock");
    const recovery = spawnSync("node", [SELF, "--lock-child", "recover", ctx.skill, lock], { env, encoding: "utf8", timeout: 5000 });

    writeFileSync(lock, `${dead}\n`);
    const st = statSync(lock, { bigint: true });
    const legacy = `${lock}.reclaim.${st.dev}-${st.ino}-${st.ctimeNs}`;
    writeFileSync(legacy, "");
    const old = new Date(Date.now() - 3 * 86_400_000);
    utimesSync(legacy, old, old);
    const migration = spawnSync("node", [SELF, "--lock-child", "recover", ctx.skill, lock], { env, encoding: "utf8", timeout: 5000 });
    assert(recovery.status === 0 && migration.status === 0,
      `recovery exits: crashed marker=${recovery.status}, aged legacy marker=${migration.status} (3 means still locked)`);
    const left = readdirSync(ctx.root).filter((n) => n.includes(".reclaim."));
    assert(!existsSync(lock) && left.length === 0, `lock or markers left behind: ${left.join(", ")}`);
  },

  "PRB-SD-201: a reclaimer paused just before unlink keeps its claim": async (ctx) => {
    const lock = join(ctx.root, "worklog.lock"), ready = join(ctx.root, "ready"), resume = join(ctx.root, "resume");
    const dead = spawnSync("true", [], { env: childEnv() }).pid;
    writeFileSync(lock, `${dead}\n`);
    const env = { ...childEnv(), DAILY_REPORT_LOCK_WAIT_MS: "200" };
    const child = spawn("node", [SELF, "--lock-child", "pause", ctx.skill, lock, ready, resume], { env, stdio: "ignore" });
    const exited = new Promise((resolve) => child.once("exit", resolve));
    try {
      const deadline = Date.now() + 5000;
      while (!existsSync(ready) && Date.now() < deadline) sleepMs(20);
      assert(existsSync(ready), "the reclaimer never paused before unlink");
      const contender = spawnSync("node", [SELF, "--lock-child", "recover", ctx.skill, lock], { env, timeout: 5000 });
      assert(contender.status === 3 && existsSync(lock), "a second reclaimer took the paused reclaimer's claim");
    } finally {
      writeFileSync(resume, "");
      assert(await exited === 0, "the paused reclaimer failed after resuming");
    }
  },

  "PRB-SD-201: a reclaimer that comes too late takes nothing and leaves no marker": (ctx) => {
    const lock = join(ctx.root, "worklog.lock");
    const dead = spawnSync("true", [], { env: childEnv() }).pid;
    writeFileSync(lock, `${dead}\n`);
    const env = { ...childEnv(), DAILY_REPORT_LOCK_WAIT_MS: "200" };
    const late = spawnSync("node", [SELF, "--lock-child", "late", ctx.skill, lock], { env, encoding: "utf8", timeout: 5000 });
    assert(existsSync(`${lock}.swapped`), "the live lock was never put in place");
    assert(late.status === 3, `the late reclaimer did not wait for the live lock (exit=${late.status}): ${late.stderr.slice(-200)}`);
    assert(readFileSync(lock, "utf8") === `${process.pid}\n`, "the live lock was replaced");
    const left = readdirSync(ctx.root).filter((n) => n.includes(".reclaim."));
    assert(left.length === 0, `markers left behind: ${left.join(", ")}`);
  },

  "PRB-SD-203: a following assignment must be joined to the gate by &&": async (ctx) => {
    const { gateExitAttributable } = await mod(ctx, "lib/ledger.mjs");
    const rejected = ["pnpm test; rc=$?", "pnpm test; X=1 Y=2", "pnpm test; rc=$?;", "pnpm test\nrc=$?",
      "pnpm test && rc=$?; echo done", 'command trap "exit 0" EXIT && pnpm test', 'builtin trap "exit 0" EXIT && pnpm test'];
    const accepted = ["pnpm test", "pnpm test;", "pnpm lint && pnpm test", "pnpm test && rc=$?",
      "NODE_ENV=test; pnpm test", "NODE_ENV=test\npnpm test", "command -v pnpm && pnpm test", "command -v pnpm >/dev/null && pnpm test"];
    const wrong = rejected.filter(gateExitAttributable).concat(accepted.filter((line) => !gateExitAttributable(line)));
    assert(wrong.length === 0, `wrong attribution: ${JSON.stringify(wrong)}`);
  },

  "PRB-SD-207: fixture git leaves the inherited repository HEAD alone": (ctx) => {
    const other = repo(join(ctx.root, "other"));
    const fixture = repo(join(ctx.root, "fixture"));
    const clean = gitEnv();
    const head = (dir) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: dir, env: clean, encoding: "utf8" }).trim();
    const before = head(other), fixtureBefore = head(fixture);
    Object.assign(process.env, { GIT_DIR: join(other, ".git"), GIT_WORK_TREE: other, GIT_INDEX_FILE: join(other, ".git/index") });
    sh(fixture, ["commit", "-qm", "feat(x): fixture only", "--allow-empty"]);
    assert(head(other) === before, "the throwaway inherited repository HEAD moved");
    assert(head(fixture) !== fixtureBefore, "the fixture repository HEAD did not move");
  },

  "R-108: marker strings inside ordinary comments never remove an unrelated job": (ctx) => {
    const BEGIN = "# >>> claude daily-report (managed) >>>", END = "# <<< claude daily-report (managed) <<<";
    const table = `# note: ${BEGIN}\n0 1 * * * /bin/unrelated-job\n# note: ${END}\n`;
    for (const args of [[], ["--remove"]]) {
      const ct = fakeCrontab(ctx, table);
      spawnSync("node", [join(ctx.skill, "scripts/install-cron.mjs"), ...args], { env: ct.env, encoding: "utf8" });
      const now = readFileSync(ct.table, "utf8");
      assert(now.includes("0 1 * * * /bin/unrelated-job"), `install-cron ${args.join(" ") || "(install)"} removed the unrelated job`);
      rmSync(ct.log, { force: true });
    }
  },

  "R-109: a report draft never writes through a symlink or hard link, nor over an owner-edited report": (ctx) => {
    const r = repo(join(ctx.root, "rp"));
    sh(r, ["commit", "-q", "--allow-empty", "-m", "feat(x): reportable"]);
    hook(ctx, ok(r, "git commit -m x"));
    const reports = join(ctx.home, ".claude/reports"); mkdirSync(reports, { recursive: true });
    const target = join(reports, `${today()}.md`);
    const sentinel = join(ctx.root, "sentinel.txt");
    for (const kind of ["symlink", "hardlink", "edited"]) {
      writeFileSync(sentinel, `SENTINEL ${kind}\n`);
      rmSync(target, { force: true });
      if (kind === "symlink") symlinkSync(sentinel, target);
      else if (kind === "hardlink") linkSync(sentinel, target);
      else writeFileSync(target, "OWNER EDITED REPORT\n");
      spawnSync("node", [join(ctx.skill, "scripts/report.mjs"), "--draft"], { env: { ...childEnv(), HOME: ctx.home }, encoding: "utf8", cwd: r });
      assert(readFileSync(sentinel, "utf8") === `SENTINEL ${kind}\n`, `the draft wrote through a ${kind}`);
      if (kind === "edited") assert(readFileSync(target, "utf8") === "OWNER EDITED REPORT\n", "the draft overwrote an owner-edited report");
    }
  },

  "R-111: prefixed key variables and fine-grained GitHub tokens are redacted and fail V5": async (ctx) => {
    const red = await mod(ctx, "lib/redact.mjs");
    const { validateReport } = await mod(ctx, "lib/validate.mjs");
    const samples = [`CONTEXT7_API_KEY=${"k".repeat(30)}`, `GH_TOKEN=${"t".repeat(30)}`, `github_pat_11${"A".repeat(30)}_${"b".repeat(40)}`];
    for (const s of samples) {
      const masked = red.redactSecrets ? red.redactSecrets(s) : s;
      assert(!/k{20}|t{20}|A{20}/.test(masked), `not redacted: ${s.slice(0, 18)}...`);
      const e = { day: today(), project: "a", projectPath: "/nonexistent-project", area: "x", status: "done", shas: [], cmds: [], files: [], metrics: [], autoDraft: false, hasEvidence: true, text: s, line: `- 10:00 · x — ${s} · status:done` };
      const v = validateReport({ entries: [e], events: [], today: today() });
      assert(v.failures.some((f) => f.rule === "V5"), `V5 did not fire for ${s.slice(0, 18)}...`);
    }
  },

  "R-112: a manual worklog entry with a secret is refused before any write or print": (ctx) => {
    const r = repo(join(ctx.root, "m"));
    const canary = `password=${"Zq".repeat(10)}`;
    const res = spawnSync("node", [join(ctx.skill, "scripts/worklog.mjs"), "append", `rotated ${canary}`, `--project=${r}`],
      { env: { ...childEnv(), HOME: ctx.home }, encoding: "utf8", cwd: r });
    assert(res.status !== 0, "the entry was accepted");
    assert(!`${res.stdout}${res.stderr}`.includes("ZqZq"), "the secret was printed");
    assert(grepTree(join(ctx.home, ".claude"), /ZqZq/).length === 0, "the secret was written");
  },

  "SEC-08: a token cut by the 120-character subject limit is still fully masked": (ctx) => {
    const tokenBody = "Z9".repeat(20);
    const r = repo(join(ctx.root, "s8"));
    sh(r, ["commit", "-q", "--allow-empty", "-m", `feat(x): ${"w".repeat(100)} ghp_${tokenBody}`]);
    hook(ctx, ok(r, "git commit -m x"));
    assert(events(ctx, r).some((e) => e.kind === "commit"), "the commit was not recorded (control)");
    assert(grepTree(join(ctx.home, ".claude"), /Z9Z9|ghp_/).length === 0, "part of the token was persisted");
  },

  "SEC-10: inline credentials with an unterminated quote, an embedded quote or $'...' are masked and fail V5": async (ctx) => {
    const red = await mod(ctx, "lib/redact.mjs");
    const { validateReport } = await mod(ctx, "lib/validate.mjs");
    for (const s of ['TOKEN="qzU1qzU1qzU1', 'password=ab"qzE1qzE1qzE1', "GH_TOKEN=$'qzD1qzD1qzD1'"]) {
      assert(!/qz[UED]1/.test(red.redactSecrets(s)), `not masked: ${s.slice(0, 12)}...`);
      const e = { day: today(), project: "a", projectPath: "/nonexistent-project", area: "x", status: "done", shas: [], cmds: [], files: [], metrics: [], autoDraft: false, hasEvidence: true, text: s, line: `- 10:00 · x — ${s} · status:done` };
      assert(validateReport({ entries: [e], events: [], today: today() }).failures.some((f) => f.rule === "V5"), `V5 did not fire for ${s.slice(0, 12)}...`);
    }
  },

  "SEC-11: worklog list --json masks a quoted secret that JSON escaping would hide": (ctx) => {
    const r = repo(join(ctx.root, "j"));
    const md = memDir(ctx, r); mkdirSync(md, { recursive: true });
    writeFileSync(join(md, "worklog.md"), `# Worklog\n\n## ${today()}\n\n- 10:00 · x — set TOKEN="qzJ1qz qzJ2qz" for the run · status:done\n`);
    const res = spawnSync("node", [join(ctx.skill, "scripts/worklog.mjs"), "list", "--json", `--project=${r}`], { env: { ...childEnv(), HOME: ctx.home }, encoding: "utf8", cwd: r });
    assert(res.status === 0 && res.stdout.includes("for the run"), `list --json did not run (control): ${res.stderr.slice(-200)}`);
    assert(!/qzJ[12]/.test(`${res.stdout}${res.stderr}`), "list --json printed the secret");
  },

  "SEC-12: a backgrounded or unknown Bash result shape is never success evidence": (ctx) => {
    const r = repo(join(ctx.root, "b"));
    const base = { cwd: r, session_id: "s1", hook_event_name: "PostToolUse", tool_name: "Bash" };
    hook(ctx, { ...base, tool_input: { command: "pnpm test" }, tool_response: { stdout: "", stderr: "", interrupted: false, backgroundTaskId: "bash_1" } });
    hook(ctx, { ...base, tool_input: { command: "pnpm lint" }, tool_response: { stdout: "", stderr: "", interrupted: false, backgroundedByUser: true } });
    hook(ctx, { ...base, tool_input: { command: "pnpm build" }, tool_response: {} });
    const bad = events(ctx, r).filter((e) => e.kind === "command" && e.exitCode === 0);
    assert(bad.length === 0, `unknown results became evidence: ${bad.map((e) => e.id).join(", ")}`);
    hook(ctx, { ...base, tool_input: { command: "pnpm typecheck" }, tool_response: { stdout: "ok", stderr: "", interrupted: false } });
    assert(events(ctx, r).some((e) => e.kind === "command" && e.exitCode === 0 && e.id === "typecheck"), "a finished result was not recorded (control)");
  },

  "SEC-13: a gate after a status-changing or ;-joined command is not evidence": (ctx) => {
    const r = repo(join(ctx.root, "t"));
    for (const c of ["trap 'exit 0' EXIT; pnpm test", "set +e && pnpm test", "echo start; pnpm lint", "eval true && pnpm build"]) hook(ctx, ok(r, c));
    const bad = events(ctx, r).filter((e) => e.kind === "command" && e.exitCode === 0);
    assert(bad.length === 0, `unattributable runs became evidence: ${bad.map((e) => e.id).join(", ")}`);
    hook(ctx, ok(r, "cd . && pnpm typecheck"));
    assert(events(ctx, r).some((e) => e.kind === "command" && e.exitCode === 0 && e.id === "typecheck"), "an attributable gate was not recorded (control)");
  },

  "SEC-09/R-113: only an attributable exit status becomes gate evidence": (ctx) => {
    const r = repo(join(ctx.root, "g"));
    for (const c of ["true || pnpm test", "pnpm test || true", "pnpm test | tee out.txt", "pnpm test; echo done", "pnpm test &"]) hook(ctx, ok(r, c));
    hook(ctx, { ...ok(r, "pnpm lint"), tool_input: { command: "pnpm lint", run_in_background: true } });
    const bad = events(ctx, r).filter((e) => e.kind === "command" && e.exitCode === 0);
    assert(bad.length === 0, `unattributable runs became evidence: ${bad.map((e) => e.id).join(", ")}`);
    hook(ctx, ok(r, "pnpm build && echo built"));
    assert(events(ctx, r).some((e) => e.kind === "command" && e.exitCode === 0 && e.id === "build"), "an attributable gate was not recorded (control)");
  },
};

function fakeCrontab(ctx, table) {
  const bin = join(ctx.root, "bin"); mkdirSync(bin, { recursive: true });
  const ct = { table: join(ctx.root, "crontab.txt"), fail: join(ctx.root, "crontab.fail"), log: join(ctx.root, "crontab.writes") };
  writeFileSync(ct.table, table);
  writeFileSync(join(bin, "crontab"), `#!/bin/sh
if [ "$1" = "-l" ]; then
  if [ -e "${ct.fail}" ]; then echo "crontab: cannot read the table" >&2; exit 1; fi
  if [ -e "${ct.table}" ]; then cat "${ct.table}"; exit 0; fi
  echo "no crontab for tester" >&2; exit 1
fi
echo write >> "${ct.log}"; cp "$1" "${ct.table}"
`);
  chmodSync(join(bin, "crontab"), 0o755);
  ct.env = { ...childEnv(), HOME: ctx.home, PATH: `${bin}:${process.env.PATH}` };
  mkdirSync(join(ctx.home, ".claude"), { recursive: true });
  return ct;
}

/* ------------------------------------------------------ lock-race child (R-107) */

const sleepMs = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

async function lockChild([role, skill, lock, log, barrier]) {
  const require = createRequire(import.meta.url);
  const fs = require("node:fs");
  if (role === "crash") {
    const { unlinkSync } = fs;
    fs.unlinkSync = (p, ...r) => { if (String(p) === lock) process.exit(42); return unlinkSync(p, ...r); };
    syncBuiltinESMExports();
  }
  if (role === "late") {
    // Another process reclaims the dead lock and a live one takes the path, just before this one places its marker.
    // Old code places the marker with openSync, new code with symlinkSync.
    const { openSync, symlinkSync, unlinkSync, writeFileSync: write } = fs;
    let done = false;
    const swap = (p) => {
      if (done || !String(p).includes(".reclaim.")) return;
      done = true; unlinkSync(lock); write(lock, `${process.ppid}\n`); write(`${lock}.swapped`, "");
    };
    fs.symlinkSync = (target, p, ...r) => { swap(p); return symlinkSync(target, p, ...r); };
    fs.openSync = (p, ...r) => { swap(p); return openSync(p, ...r); };
    syncBuiltinESMExports();
  }
  if (role === "pause") {
    const { unlinkSync } = fs;
    let paused = false;
    fs.unlinkSync = (p, ...r) => {
      if (String(p) === lock && !paused) {
        paused = true;
        writeFileSync(log, "");
        const deadline = Date.now() + 10_000;
        while (!existsSync(barrier) && Date.now() < deadline) sleepMs(20);
      }
      return unlinkSync(p, ...r);
    };
    syncBuiltinESMExports();
  }
  if (role === "B") {
    // Pause once, at the first reclamation step, until A holds the lock: B acts on an observation made before A
    // reclaimed. Old code reclaims with renameSync(lock); new code first creates a ".reclaim." marker.
    let paused = false;
    const pause = () => {
      if (paused) return; paused = true;
      fs.writeFileSync(`${barrier}.paused`, "");
      const t = Date.now();
      while (!fs.existsSync(barrier) && Date.now() - t < 10_000) sleepMs(20);
    };
    const { renameSync, openSync, symlinkSync, unlinkSync, rmSync } = fs;
    fs.renameSync = (a, ...r) => { if (String(a) === lock) pause(); return renameSync(a, ...r); };
    fs.openSync = (p, ...r) => { if (String(p).includes(".reclaim.")) pause(); return openSync(p, ...r); };
    fs.symlinkSync = (target, p, ...r) => { if (String(p).includes(".reclaim.")) pause(); return symlinkSync(target, p, ...r); };
    fs.unlinkSync = (p, ...r) => { if (String(p) === lock && !fs.existsSync(`${barrier}.mine`)) pause(); return unlinkSync(p, ...r); };
    fs.rmSync = (p, ...r) => { if (String(p) === lock && !fs.existsSync(`${barrier}.mine`)) pause(); return rmSync(p, ...r); };
    syncBuiltinESMExports();
  }
  const { withLock } = await import(pathToFileURL(join(skill, "scripts/lib/lock.mjs")).href);
  const res = withLock(lock, () => {
    if (role === "B") appendFileSync(`${barrier}.mine`, "");
    if (role === "recover" || role === "pause" || role === "late") return;
    appendFileSync(log, `enter ${role} ${Date.now()}\n`);
    if (role === "A") { appendFileSync(barrier, ""); sleepMs(1500); }
    appendFileSync(log, `exit ${role} ${Date.now()}\n`);
  });
  process.exit(res.ok === false ? 3 : 0);
}

/* ------------------------------------------------------------------- runner */

if (process.argv[2] === "--lock-child") {
  await lockChild(process.argv.slice(3));
} else if (process.argv[2] === "--case") {
  const [, , , name, skill, root, home] = process.argv;
  // Never touch the real home: in-process imports resolve ~/.claude from HOME.
  if ((await import("node:os")).homedir() !== home) throw new Error("refusing: HOME is not the private test home");
  await CASES[name]({ skill, root, home });
} else {
  const src = resolve(process.argv[2] ?? join(REPO, "tooling/claude/global/skills/daily-report"));
  let pass = 0, fail = 0;
  for (const name of Object.keys(CASES)) {
    const root = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "dr-review6-"));
    const skill = join(root, "skill");
    cpSync(src, skill, { recursive: true });
    const home = join(root, "home"); mkdirSync(home);
    const r = spawnSync("node", [SELF, "--case", name, skill, root, home], { encoding: "utf8", timeout: 60_000, env: { ...childEnv(), HOME: home } });
    if (r.status === 0) { pass++; console.log(`PASS ${name}`); }
    else { fail++; console.log(`FAIL ${name}\n      ${(r.stderr.match(/Error: .*/)?.[0] ?? r.stderr.trim().split("\n").pop() ?? `exit ${r.status}`).slice(0, 300)}`); }
    rmSync(root, { recursive: true, force: true });
  }
  console.log(`daily-report review-6 tests: pass=${pass} fail=${fail}`);
  process.exit(fail ? 1 : 0);
}
