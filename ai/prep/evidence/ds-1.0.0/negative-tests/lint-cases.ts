// Lint harness (D-10 round-4 review fixes, DT4-03): each case is one CSS snippet; "fail" cases must be flagged, "ok" cases must pass.
// Usage: node lint-cases.ts <path to design/ak-default>
import { pathToFileURL } from 'node:url';
const root = process.argv[2]; const { lintCss } = await import(pathToFileURL(`${root}/source/checks.ts`).href);
const cases: [string, 'fail' | 'ok', string][] = [
  ['twoGradAngles', 'fail', '.ak-a { background-image: linear-gradient(180deg, var(--c1), var(--c2)), linear-gradient(90deg, var(--c1), var(--c2)); }'],
  ['radialAtPct', 'fail', '.ak-a { background-image: radial-gradient(circle at 20% 50%, var(--c1), var(--c2)); }'],
  ['conicAtPct', 'fail', '.ak-a { background-image: conic-gradient(from 0deg at 25% 50%, var(--c1), var(--c2)); }'],
  ['radialAtCenter', 'ok', '.ak-a { background-image: radial-gradient(circle at 50% 0%, var(--c1), var(--c2)); }'],
  ['posVarLen', 'fail', '.ak-a { background-position: var(--space-8) center; }'],
  ['bgShorthandPct', 'fail', '.ak-a { background: var(--c1) url(x.png) 20% 50% / cover no-repeat; }'],
  ['bgShorthandCenter', 'ok', '.ak-a { background: var(--c1) url(x.png) center / cover no-repeat; }'],
  // D-10 1.0.0 content pass (DT5-04): a var() position in the background/mask shorthand, after an image or next to another position token
  ['bgShorthandVarAfterUrl', 'fail', '.ak-a { background: var(--c1) url(x.png) var(--space-8) center / cover no-repeat; }'],
  ['maskShorthandVarAfterGrad', 'fail', '.ak-a { mask: linear-gradient(180deg, var(--c1), transparent) var(--space-8) 0 / cover no-repeat; }'],
  ['bgShorthandVarNextToPos', 'fail', '.ak-a { background: var(--c1) top var(--space-8) no-repeat; }'],
  ['bgShorthandVarColourFirst', 'ok', '.ak-a { background: var(--c1) center / cover no-repeat; }'],
  ['bgShorthandVarColourOnly', 'ok', '.ak-a { background: var(--color-bg-surface); }'],
  // DT5-05: colour-first shadow syntax; the leading colour is not the x offset
  ['shadowColourFirstY', 'ok', '.ak-a { box-shadow: var(--color-border-strong) 0 var(--space-2) var(--space-4); }'],
  ['shadowColourFirstX', 'fail', '.ak-a { box-shadow: var(--color-border-strong) var(--space-2) 0 0; }'],
  ['boxShadowX', 'fail', '.ak-a { box-shadow: var(--space-2) 0 0 var(--c1); }'],
  ['boxShadowXTwin', 'ok', '.ak-a { box-shadow: var(--space-2) 0 0 var(--c1); } [dir="rtl"] .ak-a { box-shadow: calc(var(--space-2) * -1) 0 0 var(--c1); }'],
  ['textShadowX', 'fail', '.ak-a { text-shadow: var(--space-2) var(--space-2) 0 var(--c1); }'],
  ['dropShadowX', 'fail', '.ak-a { filter: drop-shadow(var(--space-2) 0 0 var(--c1)); }'],
  ['shadowY', 'ok', '.ak-a { box-shadow: 0 var(--space-2) var(--space-4) var(--c1), inset 0 0 0 var(--space-2) var(--c2); }'],
  ['cursorEW', 'fail', '.ak-a { cursor: e-resize; }'],
  ['cursorNW', 'fail', '.ak-a { cursor: nw-resize; }'],
  ['cursorColResize', 'ok', '.ak-a { cursor: col-resize; }'],
  ['containerCh', 'fail', '@container (min-width: 30ch) { .ak-a { color: var(--c1); } }'],
  ['containerVw', 'fail', '@container (min-width: 40vw) { .ak-a { color: var(--c1); } }'],
  ['mediaCqi', 'fail', '@media (min-width: 20cqi) { .ak-a { color: var(--c1); } }'],
  ['containerPlaceholder', 'ok', '@container (min-width: {bp-sm}) { .ak-a { color: var(--c1); } }'],
  ['maskPosVar', 'fail', '.ak-a { mask-position: var(--space-8) 0; }'],
  ['positionTop', 'ok', '.ak-a { background-position: top; object-position: 50% 0; }'],
  // round-3 categories (claimed in qa-report.md §15, stored here)
  ['gradToLeft', 'fail', '.ak-a { mask-image: linear-gradient(to left, var(--c1), transparent); }'],
  ['gradAngle90', 'fail', '.ak-a { background-image: linear-gradient(90deg, var(--c1), var(--c2)); }'],
  ['gradAngle180', 'ok', '.ak-a { background-image: linear-gradient(180deg, var(--c1), var(--c2)); }'],
  ['pctPosition', 'fail', '.ak-a { background-position: 20% 50%; }'],
  ['clipPathInset', 'fail', '.ak-a { clip-path: inset(0 var(--space-8) 0 0); }'],
  ['anchorLeft', 'fail', '.ak-a { inset-inline-start: anchor(left); }'],
  ['positionAreaLeft', 'fail', '.ak-a { position-area: left center; }'],
  ['containerPx', 'fail', '@container (min-width: 300px) { .ak-a { color: var(--c1); } }'],
  ['translateCalc', 'fail', '.ak-a { transform: translateX(calc(var(--space-8) * 2)); }'],
  ['twinPrefix', 'fail', '.ak-swipe__row { translate: var(--space-8) 0; } [dir="rtl"] .ak-swipe { translate: 0 0; }'],
  ['twinWhole', 'ok', '.ak-swipe__row { translate: var(--space-8) 0; } [dir="rtl"] .ak-swipe__row { translate: calc(var(--space-8) * -1) 0; }'],
  ['insetShorthand', 'fail', '.ak-a { inset: 0 var(--space-8) 0 0; }'],
  ['physNoReason', 'fail', '.ak-a { left: 0; /* ak-lint: physical */ }'],
  ['physShortReason', 'fail', '.ak-a { left: 0; /* ak-lint: physical ok */ }'],
  ['physOnNothing', 'fail', '.ak-a { color: var(--c1); /* ak-lint: physical check mark */ }'],
  ['physNextLine', 'fail', '.ak-a { left: 0;\n/* ak-lint: physical check mark */ }'],
  ['physWithReason', 'ok', '.ak-a { left: 0; /* ak-lint: physical safe-area inset is a screen edge */ }'],
  ['borderInlineOK', 'ok', '.ak-a { border-inline-start: var(--border-width-hairline) solid var(--c1); }'],
];
let bad = 0;
for (const [name, want, css] of cases) { const f = lintCss('t.css', css); const got = f.length ? 'fail' : 'ok'; if (got !== want) bad++;
  console.log(`${got === want ? 'PASS' : 'MISS'} ${name.padEnd(22)} want=${want} got=${got}${f.length ? '  ' + f.join(' || ') : ''}`); }
console.log(bad ? `LINT HARNESS: ${bad} case(s) wrong` : `LINT HARNESS: all ${cases.length} cases as expected`); process.exit(bad ? 1 : 0);
