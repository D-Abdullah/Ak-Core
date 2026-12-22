// Do the records of AK Default 1.0.1 agree with each other and with the owner's decision? (RC101-03, RC101-06)
// The owner deferred 41 findings to before the 2.0 gate (PD-037: PRB-DS-214 to 252, extended by PD-104 to PRB-DS-254 and 255 only); PRB-DS-253 is fixed in 1.0.1 (PD-104).
// F3 (refresh of qa/results/latest.json) counts as fixed only when the final gate passed on the expected commit with a clean tree, and the file is the result of that run (RC101-R2-06).
// usage: node records-check.mjs [repository root [full SHA of the commit that the final gate must have tested]]   The SHA is needed as soon as F3 is fixed. Tests: rc101-r2/records-gate.test.mjs
// A check of this release: later rounds change the register.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const ROOT = resolve(process.argv[2] ?? join(import.meta.dirname, '../../../../..')), EXPECTED = process.argv[3] ?? '';
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
let bad = 0; const check = (id, name, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${name}${ok ? '' : ` (got ${JSON.stringify(got)?.slice(0, 400)})`}`); };
const cells = (l) => l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
const REG = read('ai/prep/PROBLEM-REGISTER.md'), TRI = read('ai/prep/reviews/triage-ak-default-1.0.1-final.md'), QA = read('design/ak-default/governance/qa-report.md'), GOV = read('design/ak-default/governance/governance.md');

// the rows
const ds = REG.split('\n').filter((l) => /^\| PRB-DS-\d+ \|/.test(l)).map((l) => { const c = cells(l); return { n: +c[0].slice(7), severity: c[3], status: c[6], owner: c[7], next: c[8] }; });
const DEFERRED = [...Array.from({ length: 39 }, (_, i) => 214 + i), 254, 255];
const under = ds.filter((r) => /PD-037/.test(r.owner)).map((r) => r.n);
check('RC101-03', 'the rows under PD-037 are exactly the 41 that the owner named, all OPEN', under.join() === DEFERRED.join() && DEFERRED.every((n) => ds.find((r) => r.n === n)?.status === 'OPEN'), under.filter((n) => !DEFERRED.includes(n)).concat(DEFERRED.filter((n) => !under.includes(n))));
check('RC101-03', 'no row gives the reading of the writer in place of a decision', !ds.some((r) => /same kind as/.test(r.owner)), ds.filter((r) => /same kind as/.test(r.owner)).map((r) => r.n));
const row253 = ds.find((r) => r.n === 253); check('RC101-03', 'PRB-DS-253 is fixed in 1.0.1', /^FIXED-VERIFIED \(1\.0\.1/.test(row253?.status ?? ''), row253);
// F-04: the decisions are cited, and they say what the records say. They are merged before this branch, so until then they are read from their commit
const cited = [253, 254, 255].filter((n) => !/PD-104/.test(ds.find((r) => r.n === n)?.owner ?? '')); check('F-04', 'PRB-DS-253 to 255 name PD-104 as their decision', !cited.length, cited);
const own = read('ai/prep/DECISIONS.md'), decisions = /^\| PD-104 \|/m.test(own) ? own : spawnSync('git', ['-C', ROOT, 'show', '5fda503:ai/prep/DECISIONS.md'], { encoding: 'utf8' }).stdout ?? '', pd = (n) => decisions.split('\n').find((l) => l.startsWith(`| PD-${n} |`)) ?? '';
check('F-04', 'PD-104 and PD-096 say it (DECISIONS.md, or commit 5fda503 before the merge)', /PRB-DS-253 \(major\) is fixed in 1\.0\.1.*PRB-DS-254 and PRB-DS-255 \(minor\) join PD-037/.test(pd('104')) && /release bar of AK Default 1\.0\.1.*no blocker or major open.*replaces the bar "zero open findings"/.test(pd('096')), { 104: pd('104').slice(0, 200), '096': pd('096').slice(0, 200) });
const r2 = ds.filter((r) => r.n >= 256 && r.n <= 265); check('RC101-R2', 'PRB-DS-256 to 265 are fixed, and their logs exist', r2.length === 10 && r2.every((r) => /^FIXED-VERIFIED \(1\.0\.1/.test(r.status) && [...r.next.matchAll(/`(?:ai\/prep\/evidence\/ds-1\.0\.1\/final-review\/rc101-r2\/)?([\w-]+\.log)`/g)].map((m) => m[1]).filter((l) => existsSync(join(ROOT, 'ai/prep/evidence/ds-1.0.1/final-review/rc101-r2', l))).length === 2), r2.map((r) => [r.n, r.status]));
const wp = Object.fromEntries([1, 2, 3, 4].map((k) => [k, ds.filter((r) => DEFERRED.includes(r.n) && r.next.startsWith(`WP${k} `)).length])), task = REG.split('\n').find((l) => l.startsWith('| Task | Plan task A4.3')) ?? '';
check('RC101-03', 'the work packages of the task have the counts of the rows', [...task.matchAll(/WP(\d)[^()]*\((\d+)\)/g)].map((m) => `${m[1]}:${m[2]}`).join() === Object.entries(wp).map(([k, v]) => `${k}:${v}`).join(), { rows: wp, task });
// the summary table of the register
const NAMES = ['OPEN', 'FIXED-VERIFIED', 'FIXED-UNVERIFIED', 'OBSOLETE', 'DEFERRED', 'NEEDS-OWNER-DECISION', 'ACCEPTED', 'UNVERIFIED'];
const area = (a) => cells(REG.slice(REG.indexOf('## 2. Summary')).split('\n').find((l) => l.startsWith(`| ${a} |`))).slice(1).map((x) => +x.replace(/\*/g, ''));
const sum = area('AK Default DS'), all = area('**Total**'), others = ['Setup redesign', 'PREP general', 'Tooling and guards'].map(area);
check('RC101-03', 'summary table: open and total of the design-system rows are the counts of the rows', sum[0] === ds.filter((r) => r.status === 'OPEN').length && sum[8] === ds.length && sum.slice(0, 8).reduce((a, b) => a + b) === sum[8], { table: sum, rows: NAMES.map((s) => ds.filter((r) => r.status.split(' ')[0] === s).length) });
check('RC101-03', 'summary table: each total is the sum of its column', all.every((t, i) => t === sum[i] + others.reduce((a, o) => a + o[i], 0)), all);
const open = all[0] + all[4] + all[5] + all[7]; check('RC101-03', 'the lines under the table have the same numbers', REG.includes(`= ${open} rows. Closed = the rest = ${all[8] - open} rows.`) && new RegExp(`section 4 holds \\d+ rows \\(${open} open and \\d+ closed\\)`).test(REG), { open, closed: all[8] - open });
const four = REG.slice(REG.indexOf('### 4.2 '), REG.indexOf('### 4.3 ')), inFour = (four.match(/^\| PRB-DS-\d+ \|/gm) ?? []).length; check('RC101-03', 'the heading of section 4.2 has the number of its rows', four.startsWith(`### 4.2 AK Default DS (${inFour})`), { heading: four.split('\n')[0], inFour });
// the texts
for (const [f, t] of [['PROBLEM-REGISTER.md', REG.slice(0, REG.indexOf('## 3. ')) + four], ['qa-report.md', QA.slice(QA.indexOf('## 20. 1.0.1'))], ['governance.md', GOV.slice(GOV.indexOf('- **1.0.1**'), GOV.indexOf('- **1.0.0**'))]])
  check('RC101-03', `${f}: 41 findings are deferred, nowhere 42, and no range that takes in PRB-DS-253`, /\b41 (findings|rows)/.test(t) && !/\b42 (findings|rows)/.test(t) && !/PRB-DS-214(`)? to (PRB-DS-)?255/.test(t), t.match(/.{0,40}\b42 (findings|rows).{0,40}|PRB-DS-214 to (PRB-DS-)?255/)?.[0] ?? 'no 41');
for (const [f, t] of [['PROBLEM-REGISTER.md', REG], ['qa-report.md', QA.slice(QA.indexOf('## 20. 1.0.1'))], ['governance.md', GOV.slice(GOV.indexOf('- **1.0.1**'), GOV.indexOf('- **1.0.0**'))], ['the triage', TRI]])
  check('F-04', `${f} cites PD-104 and PD-096, says where they are, and does not give the rule of 2.0 on minor findings as one of 1.0.1`, /PD-104/.test(t) && /PD-096/.test(t) && /`5fda503`[^.]*merged\s+before this/.test(t) && !/a minor finding gets a task/.test(t), { 104: /PD-104/.test(t), '096': /PD-096/.test(t) });
check('PRB-DS-265', 'the change log has the known limit of Angular for links clicked before hydration', /\*\*Known limits\.\*\* An Angular link that is clicked before the page has hydrated does not open[^.]*`pointer-events: none`/.test(GOV));
check('RC101-03', 'the triage names the decision of the owner, not a reading of the writer', !/writer's reading/.test(TRI) && /PRB-DS-254 and PRB-DS-255/.test(TRI));

// F3 and the totals of the final review
const main = TRI.slice(0, TRI.indexOf('## Proofs')), rows = main.split('\n').filter((l) => /^\| (DS101-|R3-0|F\d)/.test(l)).map(cells), kind = (r) => (/^Fixed/.test(r[2]) ? 'fixed' : /^Pending/.test(r[2]) ? 'pending' : /limit/.test(r[2]) ? 'limit' : /^Register/.test(r[2]) ? 'register' : /^Rejected/.test(r[2]) ? 'rejected' : '?');
const n = {}; for (const r of rows) n[kind(r)] = (n[kind(r)] ?? 0) + 1;
const G = 'ai/prep/evidence/ds-1.0.1/final-gate', summary = existsSync(join(ROOT, G, 'SUMMARY.txt')) ? read(`${G}/SUMMARY.txt`) : '';
// one run of ds-qa-round.sh: one header with the expected commit, 12 steps that all pass, a clean tree and the pinned Node version. Lines of a second run, or of another result, make it no evidence
const one = (re) => { const m = [...summary.matchAll(re)]; return m.length === 1 ? m[0][1] : undefined; }, steps = [...summary.matchAll(/^(\d\d)-[\w-]+ +(.+)$/gm)], node = one(/^node=(.*)$/gm)?.split(' pinned=') ?? [];
const problems = Object.entries({ 'no summary': summary !== '', 'no expected commit given': /^[0-9a-f]{40}$/.test(EXPECTED), 'not the expected commit': one(/^# ds-qa-round .*\bhead=(\S*)/gm) === EXPECTED, 'tree not clean': one(/^dirty=(.*)$/gm) === '0', 'not overall=PASS': one(/^overall=(.*)$/gm) === 'PASS', 'not the pinned Node': node.length === 2 && node[0] === node[1],
  'steps missing, repeated or not passed': steps.map((m) => m[1]).join() === '00,01,02,03,04,05,06,07,08,09,10,11' && steps.every((m) => m[2].trim() === 'PASS'), 'latest.json is not the result of the gate': existsSync(join(ROOT, G, 'qa-results/latest.json')) && read(`${G}/qa-results/latest.json`) === read('design/ak-default/qa/results/latest.json') }).filter(([, ok]) => !ok).map(([p]) => p), same = !problems.length;
const f3 = rows.find((r) => r[0] === 'F3'); check('RC101-06', `F3 is ${same ? 'fixed or pending: the gate passed on the expected commit and its result is in place' : `pending: no final gate counts yet (${problems[0]})`}`, same || kind(f3) === 'pending', { f3, problems });
check('RC101-06', 'the totals of the triage are the counts of its rows', rows.length === 37 && new RegExp(`Fixed in the product, a tool or a text: ${n.fixed}\\. Closes with the final gate: ${n.pending ?? 0} \\(F3\\)\\. Closed as a documented\\s+limit: ${n.limit}\\. In the problem register: ${n.register}\\b[^.]*\\. Rejected with a reason: ${n.rejected}\\.`).test(TRI), n);
const line = QA.split('\n').find((l) => l.startsWith('| Final review of the whole change')) ?? ''; check('RC101-06', 'the QA report has the same totals and does not count F3 as fixed', line.includes(`${n.fixed} are fixed`) && (same || /1 closes with the final gate \(F3/.test(line)) && line.includes(`${n.limit} are documented limits`) && line.includes(`${n.register} are in the register`) && line.includes(`${n.rejected} are rejected`), line.slice(0, 300));
check('RC101-06', 'the QA report does not say that latest.json is the result of the gate already', same || !/In 1\.0\.1 it is the result of the final gate/.test(QA));
console.log(`failed: ${bad}`); process.exit(bad ? 1 : 0);
