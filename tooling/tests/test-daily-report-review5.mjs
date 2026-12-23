#!/usr/bin/env node
/**
 * Regression tests for the daily-report findings of Codex review 5 (R-85, R-87..R-89, R-97..R-103) and the
 * security review of 3b02d36 (SEC-04..SEC-07 overlap: R-85 = SEC-04, R-89 = SEC-06).
 *
 * Usage: node tooling/tests/test-daily-report-review5.mjs [<skill-dir>]
 *   <skill-dir> defaults to tooling/claude/global/skills/daily-report in this repository. Pass the skill from an
 *   older tree (for example `git archive 3b02d36`) to show that each test fails there.
 *
 * Every case runs in its own child process with a private HOME under a fresh temporary directory, against a
 * private copy of the skill. Nothing outside that directory is touched. Exit 0 only when every case passes.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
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
  "R-85: signed HEAD with log.showSignature and hostile gpg programs runs no program": (ctx) => {
    const r = repo(join(ctx.root, "signed"));
    const evil = join(ctx.root, "evil.sh");
    writeFileSync(evil, `#!/bin/sh\ntouch "${ctx.root}/pwned"\nexit 0\n`); chmodSync(evil, 0o755);
    const body = `tree ${sh(r, ["rev-parse", "HEAD^{tree}"])}\nparent ${sh(r, ["rev-parse", "HEAD"])}\nauthor t <t@t> 1700000000 +0000\ncommitter t <t@t> 1700000000 +0000\ngpgsig -----BEGIN PGP SIGNATURE-----\n \n AAAA\n -----END PGP SIGNATURE-----\n\nfeat(x): signed\n`;
    const c = execFileSync("git", ["hash-object", "-t", "commit", "-w", "--stdin"], { cwd: r, input: body, env: gitEnv(), encoding: "utf8" }).trim();
    sh(r, ["update-ref", "HEAD", c]);
    sh(r, ["config", "log.showSignature", "true"]);
    for (const k of ["gpg.program", "gpg.ssh.program", "gpg.x509.program"]) sh(r, ["config", k, evil]);
    hook(ctx, ok(r, "pnpm test")); hook(ctx, ok(r, "git commit -m x"));
    assert(!existsSync(join(ctx.root, "pwned")), "a repository-configured signature program ran");
  },

  "R-87: a failed crontab read aborts install and removal with zero writes": (ctx) => {
    const ct = fakeCrontab(ctx, "0 1 * * * /bin/unrelated-job\n");
    writeFileSync(ct.fail, "");
    for (const args of [[], ["--remove"]]) {
      const res = spawnSync("node", [join(ctx.skill, "scripts/install-cron.mjs"), ...args], { env: ct.env, encoding: "utf8" });
      assert(res.status !== 0, `install-cron ${args.join(" ") || "(install)"} exited 0 after a failed crontab -l`);
    }
    assert(!existsSync(ct.log), "crontab was written after a failed read");
    assert(readFileSync(ct.table, "utf8") === "0 1 * * * /bin/unrelated-job\n", "the existing crontab changed");
  },

  "R-88: partial write plus ENOSPC during archive and worklog rewrites loses nothing; retry is exact": (ctx) => {
    const project = repo(join(ctx.root, "p"));
    const md = memDir(ctx, project);
    mkdirSync(join(md, ".worklog"), { recursive: true });
    const d1 = daysAgo(3), d2 = daysAgo(2), d3 = daysAgo(1);
    const L = (d, i) => `- 10:0${i} · x — entry ${d} ${i} · status:done · sha:abcdef${i}`;
    writeFileSync(join(md, "worklog.md"), `# Worklog\n\n## ${d3}\n\n${L(d3, 1)}\n${L(d3, 2)}\n\n## ${d2}\n\n${L(d2, 1)}\n${L(d2, 2)}\n`);
    writeFileSync(join(md, "worklog-archive.md"), `# Worklog archive\n\n## ${d1}\n\n${L(d1, 1)}\n${L(d1, 2)}\n`);
    writeFileSync(join(md, ".worklog/events.jsonl"), `${JSON.stringify({ kind: "session", projectPath: project, day: today() })}\n`);
    const all = [L(d1, 1), L(d1, 2), L(d2, 1), L(d2, 2), L(d3, 1), L(d3, 2)];
    for (const target of ["worklog-archive.md", "worklog.md"]) {
      const res = spawnSync("node", [SELF, "--fault", ctx.skill, project, d2, target], { env: { ...childEnv(), HOME: ctx.home }, encoding: "utf8" });
      assert(res.status === 0, `fault child failed: ${res.stderr.slice(-300)}`);
      const lines = ["worklog.md", "worklog-archive.md"].flatMap((f) => (existsSync(join(md, f)) ? readFileSync(join(md, f), "utf8").split("\n") : []));
      for (const l of all) {
        const n = lines.filter((x) => x === l).length;
        assert(n === 1, `after the injected failure and a retry (${target}), "${l.slice(8, 40)}" appears ${n} time(s)`);
      }
      const wl = readFileSync(join(md, "worklog.md"), "utf8");
      assert(!wl.includes(L(d2, 1)) && wl.includes(L(d3, 1)), `after the retry (${target}) the archived day is still live or another day was lost`);
      // reset the archived day for the second round
      writeFileSync(join(md, "worklog.md"), `# Worklog\n\n## ${d3}\n\n${L(d3, 1)}\n${L(d3, 2)}\n\n## ${d2}\n\n${L(d2, 1)}\n${L(d2, 2)}\n`);
      writeFileSync(join(md, "worklog-archive.md"), `# Worklog archive\n\n## ${d1}\n\n${L(d1, 1)}\n${L(d1, 2)}\n`);
    }
  },

  "R-89: quoted secrets in a gate command never reach anything the hooks write": (ctx) => {
    const r = repo(join(ctx.root, "q"));
    hook(ctx, ok(r, 'TOKEN="qzA1 qzB2 qzC3" pnpm test --token "qzD4 qzE5"'));
    hook(ctx, ok(r, 'pnpm test --password "qzF6 qzG7"'));
    const hits = grepTree(join(ctx.home, ".claude"), /qz[A-G][0-9]/i);
    assert(hits.length === 0, `a quoted secret word was written to ${hits.join(", ")}`);
  },

  "R-97: --dry-run and --remove --dry-run perform zero writes": (ctx) => {
    const table = "0 1 * * * /bin/unrelated-job\n\n# >>> claude daily-report (managed) >>>\n7 20 * * * /x/daily-draft.sh\n# <<< claude daily-report (managed) <<<\n";
    const ct = fakeCrontab(ctx, table);
    const runner = join(ctx.skill, "scripts/daily-draft.sh");
    writeFileSync(runner, "#!/bin/sh\n# seeded runner\n");
    for (const args of [["--dry-run"], ["--remove", "--dry-run"]]) {
      const res = spawnSync("node", [join(ctx.skill, "scripts/install-cron.mjs"), ...args], { env: ct.env, encoding: "utf8" });
      assert(res.status === 0, `install-cron ${args.join(" ")} exited ${res.status}`);
      assert(!res.stdout.includes("unrelated-job"), `install-cron ${args.join(" ")} printed unrelated crontab lines`);
    }
    assert(!existsSync(ct.log), "a dry run wrote the crontab");
    assert(readFileSync(ct.table, "utf8") === table, "a dry run changed the crontab");
    assert(readFileSync(runner, "utf8") === "#!/bin/sh\n# seeded runner\n", "a dry run rewrote the runner");
    assert(!existsSync(join(ctx.home, ".claude/reports")), "a dry run created the reports directory");
  },

  "R-98: only real invocations with a payload exit status, and only new commits, become evidence": (ctx) => {
    const old = "2020-01-01T00:00:00+0000";
    const r = repo(join(ctx.root, "e"), "feat(x): old unlogged", { GIT_COMMITTER_DATE: old, GIT_AUTHOR_DATE: old });
    hook(ctx, ok(r, "git commit --dry-run -m x"));
    hook(ctx, ok(r, "git rev-parse HEAD^{commit}"));
    hook(ctx, ok(r, "git commit -m nothing-to-commit"));
    hook(ctx, ok(r, 'printf "pnpm test"'));
    hook(ctx, { tool_input: { command: "pnpm lint" }, cwd: r, session_id: "s1" });
    const ev = events(ctx, r);
    assert(!ev.some((e) => e.kind === "commit"), "an old commit was recorded as new work");
    assert(!ev.some((e) => e.kind === "command" && e.exitCode === 0), `successful gate evidence was produced: ${JSON.stringify(ev.filter((e) => e.kind === "command"))}`);
  },

  "R-99: V2 evidence is scoped to the entry's own project and day": async (ctx) => {
    const { validateReport } = await mod(ctx, "lib/validate.mjs");
    const e = { day: today(), project: "a", projectPath: "/p/a", area: "x", status: "gates-green", shas: [], cmds: ["test"], files: [], metrics: [], autoDraft: false, hasEvidence: true, text: "ran the tests", line: "- 10:00 · x — ran the tests · status:gates-green · cmd:test" };
    const yesterday = validateReport({ entries: [e], today: today(), events: [
      { kind: "command", id: "test", exitCode: 0, day: daysAgo(1), projectPath: "/p/a" },
      { kind: "command", id: "test", exitCode: 1, day: today(), projectPath: "/p/a" },
    ] });
    assert(yesterday.failures.some((f) => f.rule === "V2"), "V2 accepted yesterday's run for today's claim");
    const other = validateReport({ entries: [e], today: today(), events: [{ kind: "command", id: "test", exitCode: 0, day: today(), projectPath: "/p/b" }] });
    assert(other.failures.some((f) => f.rule === "V2"), "V2 accepted another project's run");
  },

  "R-100: a failed worklog write is repaired when the hook payload is redelivered": (ctx) => {
    const r = repo(join(ctx.root, "w"));
    const wl = join(memDir(ctx, r), "worklog.md");
    mkdirSync(wl, { recursive: true }); // the worklog cannot be written while this is a directory
    hook(ctx, ok(r, "git commit -m x"));
    rmSync(wl, { recursive: true, force: true });
    hook(ctx, ok(r, "git commit -m x"));
    const short = sh(r, ["rev-parse", "--short", "HEAD"]);
    const commits = events(ctx, r).filter((e) => e.kind === "commit");
    const lines = existsSync(wl) ? readFileSync(wl, "utf8").split("\n").filter((l) => l.includes(`sha:${short}`)) : [];
    assert(commits.length === 1, `${commits.length} commit event(s)`);
    assert(lines.length === 1, `${lines.length} worklog entr(ies) for the commit after redelivery`);
  },

  "R-101: under contention with a live holder no mutating callback runs unlocked": (ctx) => {
    const project = repo(join(ctx.root, "l"));
    const md = memDir(ctx, project);
    mkdirSync(join(md, ".worklog"), { recursive: true });
    const lock = join(md, ".worklog/worklog.lock");
    writeFileSync(lock, `${process.pid}\n`); // this test process is alive for the whole case
    const old = new Date(Date.now() - 120_000); utimesSync(lock, old, old);
    writeFileSync(join(md, "worklog.md"), "# Worklog\n");
    const res = spawnSync("node", ["-e", `import(${JSON.stringify(pathToFileURL(join(ctx.skill, "scripts/worklog.mjs")).href)}).then((m) => { try { m.appendEntry({ text: "contended", area: "x", project: ${JSON.stringify(project)} }); } catch (e) { process.stdout.write("refused"); } })`],
      { env: { ...childEnv(), HOME: ctx.home, DAILY_REPORT_LOCK_WAIT_MS: "500" }, encoding: "utf8", timeout: 20_000 });
    assert(readFileSync(join(md, "worklog.md"), "utf8") === "# Worklog\n", `the worklog was rewritten without the lock (${res.stdout})`);
    assert(existsSync(lock) && readFileSync(lock, "utf8").trim() === String(process.pid), "a live holder's lock was reclaimed");
  },

  "R-102: archiving after a report moves only the reported entries": async (ctx) => {
    const project = repo(join(ctx.root, "a"));
    const md = memDir(ctx, project);
    mkdirSync(join(md, ".worklog"), { recursive: true });
    const d = daysAgo(1);
    const L1 = "- 09:00 · x — reported one · status:done · sha:abcdef1", L2 = "- 09:30 · x — reported two · status:done · sha:abcdef2";
    const L3 = "- 23:59 · x — appended after the report · status:done · sha:abcdef3";
    writeFileSync(join(md, "worklog.md"), `# Worklog\n\n## ${d}\n\n${L1}\n${L2}\n`);
    const snapshot = new Map([[d, [L1, L2]]]);
    writeFileSync(join(md, "worklog.md"), `# Worklog\n\n## ${d}\n\n${L1}\n${L2}\n${L3}\n`); // a hook appended
    const { archive } = await mod(ctx, "worklog.mjs");
    archive([d], project, snapshot);
    const live = readFileSync(join(md, "worklog.md"), "utf8");
    const arch = readFileSync(join(md, "worklog-archive.md"), "utf8");
    assert(live.includes(L3), "an entry appended after the report was removed from the live worklog");
    assert(!arch.includes(L3), "an entry that was never reported was archived");
    assert(arch.includes(L1) && arch.includes(L2) && !live.includes(L1), "the reported entries were not archived");
  },

  "R-103: diagnostics and persisted hook data never print a credential": (ctx) => {
    const r = repo(join(ctx.root, "d"), `feat(x): rotate ${CANARY}`);
    const h = hook(ctx, ok(r, "git commit -m x"), { DAILY_REPORT_HOOK_DEBUG: "1" });
    const wl = join(memDir(ctx, r), "worklog.md");
    if (!existsSync(wl)) { mkdirSync(dirname(wl), { recursive: true }); writeFileSync(wl, "# Worklog\n"); }
    const ledger = join(memDir(ctx, r), ".worklog/events.jsonl");
    if (!existsSync(ledger)) { mkdirSync(dirname(ledger), { recursive: true }); writeFileSync(ledger, `${JSON.stringify({ kind: "session", projectPath: r, day: today() })}\n`); }
    const text = readFileSync(wl, "utf8").replace(/\s*$/, "");
    writeFileSync(wl, `${text.includes(`## ${today()}`) ? text : `${text}\n\n## ${today()}\n`}\n- 11:00 · x — key ${CANARY} · status:done · sha:deadbee0\n`);
    const rep = spawnSync("node", [join(ctx.skill, "scripts/report.mjs"), "--draft"], { env: { ...childEnv(), HOME: ctx.home }, encoding: "utf8", cwd: r });
    const out = `${rep.stdout}\n${rep.stderr}`;
    assert(/V1/.test(out) && /V5/.test(out), `the report did not fire V1 and V5: ${out.slice(0, 300)}`);
    assert(!out.includes(CANARY), "the report diagnostics printed the credential");
    assert(!`${h.stdout}${h.stderr}`.includes(CANARY), "the hook debug output printed the credential");
    assert(!readFileSync(ledger, "utf8").includes(CANARY), "the ledger persisted the credential");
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

/* ------------------------------------------------- fault-injection child (R-88) */

async function faultChild([skill, project, day, target]) {
  const require = createRequire(import.meta.url);
  const fs = require("node:fs");
  const fdPath = new Map();
  let armed = true;
  const hit = (p) => armed && typeof p === "string" && (p.endsWith(`/${target}`) || p.includes(`/.${target}.`));
  const enospc = () => Object.assign(new Error("ENOSPC: no space left on device (injected)"), { code: "ENOSPC" });
  const { openSync, writeSync, writeFileSync: wfs } = fs;
  fs.openSync = (p, ...rest) => { const fd = openSync(p, ...rest); fdPath.set(fd, String(p)); return fd; };
  fs.writeSync = (fd, buf, ...rest) => {
    if (hit(fdPath.get(fd))) { const b = Buffer.isBuffer(buf) ? buf : Buffer.from(String(buf)); writeSync(fd, b.subarray(0, Math.floor(b.length / 2))); throw enospc(); }
    return writeSync(fd, buf, ...rest);
  };
  fs.writeFileSync = (p, data, ...rest) => {
    if (hit(String(p))) { const b = Buffer.from(String(data)); wfs(p, b.subarray(0, Math.floor(b.length / 2))); throw enospc(); }
    return wfs(p, data, ...rest);
  };
  syncBuiltinESMExports();
  const { archive } = await import(pathToFileURL(join(skill, "scripts/worklog.mjs")).href);
  try { archive([day], project); } catch { /* the injected failure */ }
  armed = false;
  archive([day], project); // the retry
}

/* ------------------------------------------------------------------- runner */

if (process.argv[2] === "--fault") {
  await faultChild(process.argv.slice(3));
} else if (process.argv[2] === "--case") {
  const [, , , name, skill, root, home] = process.argv;
  // Never touch the real home: in-process imports resolve ~/.claude from HOME.
  if ((await import("node:os")).homedir() !== home) throw new Error("refusing: HOME is not the private test home");
  await CASES[name]({ skill, root, home });
} else {
  const src = resolve(process.argv[2] ?? join(REPO, "tooling/claude/global/skills/daily-report"));
  let pass = 0, fail = 0;
  for (const name of Object.keys(CASES)) {
    const root = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "dr-review5-"));
    const skill = join(root, "skill");
    cpSync(src, skill, { recursive: true });
    const home = join(root, "home"); mkdirSync(home);
    const r = spawnSync("node", [SELF, "--case", name, skill, root, home], { encoding: "utf8", timeout: 60_000, env: { ...childEnv(), HOME: home } });
    if (r.status === 0) { pass++; console.log(`PASS ${name}`); }
    else { fail++; console.log(`FAIL ${name}\n      ${(r.stderr.match(/Error: .*/)?.[0] ?? r.stderr.trim().split("\n").pop() ?? `exit ${r.status}`).slice(0, 300)}`); }
    rmSync(root, { recursive: true, force: true });
  }
  console.log(`daily-report review-5 tests: pass=${pass} fail=${fail}`);
  process.exit(fail ? 1 : 0);
}
