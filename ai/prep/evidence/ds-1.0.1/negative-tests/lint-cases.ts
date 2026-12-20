// Lint harness (D-10 round-4 review fixes, DT4-03): each case is one CSS snippet; "fail" cases must be flagged, "ok" cases must pass.
// Usage: node lint-cases.ts <path to design/ak-default>
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const root = process.argv[2]; const { lintCss, domainTermHits, contrastCoverage, PAIRS, CONTRAST_EXEMPT, bannedCopy, copyGate } = await import(pathToFileURL(`${root}/source/checks.ts`).href);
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
  // content round 2 (DTC-04): repeat/attachment keywords between an image and a var() do not hide a position; a trailing var() after an image is a colour
  ['bgGradThenColourVar', 'ok', '.ak-a { background: linear-gradient(180deg, var(--c1), transparent) var(--color-bg-surface); }'],
  ['bgUrlRepeatVarVar', 'fail', '.ak-a { background: url(x.png) no-repeat var(--space-8) var(--space-2); }'],
  ['bgUrlFixedVarPos', 'fail', '.ak-a { background: url(x.png) fixed var(--space-8) top; }'],
  // content round 2 (DTC-05): a leading non-length var() (any name, not only --color-*) followed by two lengths is the shadow colour
  ['shadowTintVarFirstY', 'ok', '.ak-a { box-shadow: var(--elev-color) 0 var(--space-2) var(--space-4); }'],
  ['shadowTintVarFirstX', 'fail', '.ak-a { box-shadow: var(--elev-color) var(--space-2) 0 0; }'],
  ['shadowLenVarFirstX', 'fail', '.ak-a { box-shadow: var(--space-2) var(--space-1) 0 var(--elev-color); }'],
];
// content round 2 (DTC-01/02/03, DDC-01): domain-term lint. [name, want, file, text]; the auditors' probe strings are the "fail" rows.
const domainCases: [string, 'fail' | 'ok', string, string][] = [
  ...['يحجز', 'نحجز', 'سأحجز', 'وبالحجز', 'حَجز', 'حـجز', 'قاعه', 'مناسبه', 'الإسكندرية', 'بالإسكندرية', 'الجيزة', 'للقاهرة', '450 ج.م', '450 ج م.', 'السعة', 'بسعة 300', 'التوفر', 'للوحدة', 'لكل وحدة', 'تتسع لـ 200', 'خصّص لي مكانًا', 'سياسة الإلغاء', 'إلغاء مجاني', 'المصرية']
    .map((t, i): [string, 'fail', string, string] => [`ar-${i}`, 'fail', 'c.html', `<p>${t}</p>`]),
  ...['pre-booking', 'post-event', 'booking-id', 're-book', 'rebook', 'reservation', 'Reservations', 'banquet', 'RSVP', 'ceremony', 'attendees', 'hospitality', 'Capacity', 'availability', 'Cancellation policy', 'per unit', 'LE 450', '450 LE', '£E 450', 'EGP', '+20 100']
    .map((t, i): [string, 'fail', string, string] => [`en-${i}`, 'fail', 'c.html', `<p>${t}</p>`]),
  ['tsEventVariable', 'fail', 'x.html', '<p>Our next event</p>'],
  ['cssPointerEvents', 'ok', 'c.css', '.ak-a { pointer-events: none; }'],
  ['proseNoPointerEvents', 'ok', 'c.md', 'Set pointer events to none on the overlay.'],
  ['ngDollarEvent', 'ok', 'c.html', '<button (click)="pick($event)">'],
  ['tsEventDot', 'ok', 'x.ts', 'function f(event: Event) { event.preventDefault(); }'],
  ['tsOutputEvent', 'ok', 'x.ts', 'readonly changed = output<Event>();'],
  ['tsKeyboardEvent', 'ok', 'x.ts', 'el.addEventListener("keydown", (e: KeyboardEvent) => e);'],
  ['bookmark', 'ok', 'c.html', '<p>Add a bookmark</p>'],
  ['rightsReserved', 'ok', 'c.html', '<p>All rights reserved</p>'],
  ['reserveSpace', 'ok', 'c.md', 'Lazy-load below the fold, reserve space for the image.'],
  // 1.0.1 (K-04): "reserve" is a hit only in a booking sense
  ...['Reserve a table', 'Reserve your seat now', 'We reserved the meeting room for you', 'reserving two quiet corner tables', 'Reserve tables', 'Your table is reserved', 'All seats have been reserved', 'Reserve now', 'Reserve online', 'Pre-reserve a spot', 'Reserve', 'Reserved', 'Reserve a parking space']
    .map((t, i): [string, 'fail', string, string] => [`reserve-${i}`, 'fail', 'c.html', `<button>${t}</button>`]),
  ...['reserve space for the image', 'Reserve room for the longest label', 'Red and green are reserved for status.', 'example.com is reserved for documentation', '© 2027 Brand name. All rights reserved.', 'We reserve the right to change this text', 'reserved words', 'The table is reserved for data, not layout']
    .map((t, i): [string, 'ok', string, string] => [`reserveGeneric-${i}`, 'ok', 'c.html', `<p>${t}</p>`]),
  ['arNine', 'ok', 'c.html', '<p>تسعة طلبات</p>'],
  ['arProvides', 'ok', 'c.html', '<p>توفر الخدمة تقارير شهرية</p>'],
  ['arExpansion', 'ok', 'c.html', '<p>توسعة المشروع</p>'],
  ['arWide', 'ok', 'c.html', '<p>مساحة واسعة</p>'],
  ['neutralCopy', 'ok', 'c.html', '<p>Submit request · إرسال الطلب · REQ-2026-004830</p>'],
];
// content round 2 (Codex P1-01): contrast coverage. The real roles must be fully covered; a new unpaired role, an unknown or reasonless exemption must fail.
const roles = [...new Set(PAIRS.flatMap(([f, b]: string[]) => [f, b])), ...Object.keys(CONTRAST_EXEMPT)] as string[];
const coverageCases: [string, 'fail' | 'ok', () => string[]][] = [
  ['coverageCurrent', 'ok', () => contrastCoverage(roles)],
  ['coverageNewRole', 'fail', () => contrastCoverage([...roles, 'color-new-role'])],
  ['coverageUnknownExempt', 'fail', () => contrastCoverage(roles, PAIRS, { ...CONTRAST_EXEMPT, 'color-gone': 'old role' })],
  ['coverageNoReason', 'fail', () => contrastCoverage([...roles, 'color-new-role'], PAIRS, { ...CONTRAST_EXEMPT, 'color-new-role': ' ' })],
  ['coveragePairedAndExempt', 'fail', () => contrastCoverage(roles, PAIRS, { ...CONTRAST_EXEMPT, 'color-text-primary': 'dup' })],
];
// 1.0.1 (K-02): copy gate with per-place exceptions. Terms come from the real glossary of the tree under test.
const terms = bannedCopy(readFileSync(`${root}/source/templates/content.md.tpl`, 'utf8'));
const ex = (o = {}) => ({ file: 'a.html', term: 'Refresh', text: 'Refresh', count: 1, reason: 'Pull that fetches new data, not an error', ...o });
const gate = (html: string, exs: unknown[] = []) => copyGate([['a.html', html]], terms, exs);
const copyCases: [string, 'fail' | 'ok', () => string[]][] = [
  ['copyAllowedInOtherRow', 'fail', () => gate('<b>Refresh</b>')],
  ['copyContextOnlyTerm', 'fail', () => gate('<b>Create a request</b>')],
  ['copyExceptionHere', 'ok', () => gate('<b>Refresh</b>', [ex()])],
  ['copyExceptionOtherCard', 'fail', () => copyGate([['a.html', '<b>Refresh</b>'], ['b.html', '<b>Refresh</b>']], terms, [ex()])],
  ['copyExceptionOtherText', 'fail', () => gate('<b>Refresh</b><b>Refresh the page</b>', [ex()])],
  ['copyExceptionSecondPlace', 'fail', () => gate('<b>Refresh</b>\n<b>Refresh</b>', [ex()])],
  ['copyExceptionStale', 'fail', () => gate('<b>Reload data</b>'.replace('Reload', 'Read'), [ex()])],
  ['copyExceptionNoReason', 'fail', () => gate('<b>Refresh</b>', [ex({ reason: ' ' })])],
  ['copyExceptionTwice', 'fail', () => gate('<b>Refresh</b>', [ex(), ex()])],
  ['copyInAriaLabel', 'fail', () => gate('<button aria-label="Log in"></button>')],
  ['copyOkButton', 'fail', () => gate('<button> OK </button>')],
  ['copyArabic', 'fail', () => gate('<b>الأكثر طلبًا</b>')],
  ['copyNeutral', 'ok', () => gate('<b>Try again</b><script>const Refresh = 1;</script>')],
];
let bad = 0;
for (const [name, want, css] of cases) { const f = lintCss('t.css', css); const got = f.length ? 'fail' : 'ok'; if (got !== want) bad++;
  console.log(`${got === want ? 'PASS' : 'MISS'} ${name.padEnd(22)} want=${want} got=${got}${f.length ? '  ' + f.join(' || ') : ''}`); }
for (const [name, want, file, text] of domainCases) { const f = domainTermHits(file, text); const got = f.length ? 'fail' : 'ok'; if (got !== want) bad++;
  console.log(`${got === want ? 'PASS' : 'MISS'} domain:${name.padEnd(18)} want=${want} got=${got}  ${JSON.stringify(text)}${f.length ? '  ' + f.join(' || ') : ''}`); }
for (const [name, want, run] of [...coverageCases, ...copyCases]) { const f = run(); const got = f.length ? 'fail' : 'ok'; if (got !== want) bad++;
  console.log(`${got === want ? 'PASS' : 'MISS'} ${name.padEnd(22)} want=${want} got=${got}${f.length ? '  ' + f.join(' || ') : ''}`); }
const total = cases.length + domainCases.length + coverageCases.length + copyCases.length;
console.log(bad ? `LINT HARNESS: ${bad} case(s) wrong` : `LINT HARNESS: all ${total} cases as expected`); process.exit(bad ? 1 : 0);
