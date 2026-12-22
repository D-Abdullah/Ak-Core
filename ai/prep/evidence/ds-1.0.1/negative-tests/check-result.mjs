// node check-result.mjs <latest.json> <expectation>: exit 0 when ONE finding of the run matches every given field, 1 when none does, 2 when the result or the
// expectation cannot be used (DS101A-09). The expectation is field=regex pairs joined by " & ", for example: rule=horizontal-scroll & page=Table & dir=rtl
// Each regex must match the whole value of the field; detail may match a part. "none" expects a run with no finding at all.
import { readFileSync } from 'node:fs';
const [file, want] = process.argv.slice(2); const stop = (m) => { console.error(`check-result: ${m}`); process.exit(2); };
let r; try { r = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { stop(`no usable result: ${e.message}`); }
if (!Array.isArray(r.findings) || !(r.pages > 0)) stop('the result has no findings list or no pages');
if (want === 'none') { if (r.findings.length) { console.log(`${r.findings.length} finding(s), first: ${JSON.stringify(r.findings[0])}`); process.exit(1); } console.log('no finding'); process.exit(0); }
const FIELDS = ['rule', 'page', 'mode', 'density', 'dir', 'detail'];
const pairs = (want ?? '').split(' & ').map((p) => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; });
if (!pairs.length || pairs.some(([k, v]) => !FIELDS.includes(k) || !v) || !['rule', 'page'].every((k) => pairs.some(([x]) => x === k))) stop(`bad expectation "${want}" (rule and page are required)`);
const hit = r.findings.find((f) => pairs.every(([k, v]) => new RegExp(k === 'detail' ? v : `^(?:${v})$`, 'u').test(String(f[k] ?? ''))));
console.log(hit ? `matched: ${JSON.stringify(hit)}` : `none of ${r.findings.length} finding(s) matches ${want}`); process.exit(hit ? 0 : 1);
