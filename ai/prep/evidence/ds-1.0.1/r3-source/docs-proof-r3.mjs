// Document proofs of round 3. Usage: node docs-proof-r3.mjs <ds dir>. One line per check; exit 1 when one fails.
import { readFileSync, readdirSync, existsSync } from 'node:fs'; import { join } from 'node:path';
const D = process.argv[2], rd = (p) => readFileSync(join(D, p), 'utf8'); let bad = 0, n = 0;
const ok = (id, pass, what) => { n++; if (!pass) bad++; console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${what}`); };
const cards = readdirSync(join(D, 'components')).filter((c) => existsSync(join(D, 'components', c, 'README.md')));
const mds = [...cards.map((c) => `components/${c}/README.md`), ...['foundations', 'governance'].flatMap((f) => readdirSync(join(D, f)).filter((x) => x.endsWith('.md')).map((x) => `${f}/${x}`)), 'README.md'];
// P21-04: an HTML tag outside code is live in a Markdown viewer
const live = mds.map((f) => [f, (rd(f).replace(/^```[\s\S]*?^```/gm, '').replace(/<!--[\s\S]*?-->/g, '').replace(/(`+)[^\n]*?\1(?!`)/g, '').match(/<\/?[a-z][a-z0-9-]*(?=[\s>/])[^>\n]*>/g) ?? [])]).filter(([, t]) => t.length);
ok('P21-04', !live.length, `live HTML tags in ${mds.length} Markdown files: ${live.length} files${live.length ? `, e.g. ${live[0][0]} ${live[0][1][0]}` : ''}`);
const rows = rd('foundations/06-component-inventory.md').split('\n').filter((l) => /^\| [A-Z]/.test(l)).map((l) => l.replace(/(`+)[^\n]*?\1(?!`)/g, '').replaceAll('\\|', '').split('|').length);
ok('P21-04', new Set(rows).size <= 2, `inventory: ${rows.length} rows, cells per row ${[...new Set(rows)].join(', ')}`);
// P21-17
const map = Object.fromEntries(rd('exports/token-map.csv').trim().split('\n').slice(1).map((l) => l.split(',')).map((c) => [c[0], c[4]]));
for (const [t, want] of [['size-control-compact', 'primitive'], ['size-control-default', 'primitive'], ['size-control-touch', 'primitive'], ['radius-control', 'semantic'], ['space-inset-md', 'semantic']]) ok('P21-17', map[t] === want, `token-map.csv ${t}: ${map[t]}`);
// P21-18
for (const f of ['governance/governance.md', 'governance/migration.md']) ok('P21-18', rd(f).split('\n').some((l) => l.startsWith('| QA rule `touch-target-overlap`') && l.includes('`target-overlap`')), `${f}: a table row for touch-target-overlap -> target-overlap`);
// P21-19: every component that a guideline tells the reader to use exists
const batch = [], miss = [];
for (const c of cards) { const t = rd(`components/${c}/README.md`); if (/\bBatch \d/.test(t)) batch.push(c);
  for (const l of t.split('\n').filter((x) => x.startsWith("- **Don't use"))) for (const m of l.matchAll(/\(([A-Z][A-Za-z]+)(?:, Batch \d)?\)/g)) if (!cards.includes(m[1])) miss.push(`${c}: ${m[1]}`); }
ok('P21-19', !batch.length, `guidelines that send the reader to a build batch: ${batch.join(', ') || 'none'}`);
ok('P21-19', !miss.length, `alternatives named under "Don't use" that are not a component: ${miss.join(', ') || 'none'}`);
// P21-20
ok('P21-20', !/^## HANDOFF/m.test(rd('governance/qa-report.md')) && rd('governance/qa-report.md').includes('ak-default-v1.0.0'), 'qa-report.md: no request to an agent; names the release tag');
// TA3-2
ok('TA3-2', rd('governance/migration.md').split('\n').some((l) => l.startsWith('| SplitButton, secondary')), 'migration.md: a row for the SplitButton divider');
console.log(`${bad} of ${n} checks fail`); process.exit(bad ? 1 : 0);
