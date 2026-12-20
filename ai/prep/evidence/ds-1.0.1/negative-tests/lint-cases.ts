// Lint harness (D-10 round-4 review fixes, DT4-03): each case is one CSS snippet; "fail" cases must be flagged, "ok" cases must pass.
// Usage: node lint-cases.ts <path to design/ak-default>
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
const root = process.argv[2]; const checks: Record<string, any> = await import(pathToFileURL(`${root}/source/checks.ts`).href);
const { lintCss, domainTermHits, contrastCoverage, PAIRS, CONTRAST_EXEMPT, bannedCopy, copyGate } = checks;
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
// 1.0.1 audit round 1 (P21-014 to P21-024, P21-002 to P21-004, TA-5 to TA-7). A check that a tree does not have yet reports nothing, so an older tree
// shows MISS for its "fail" cases.
const lintIn = (file: string, css: string) => (): string[] => lintCss(file, css);
const call = (fn: string, ...a: unknown[]) => (): string[] => { if (!checks[fn]) return []; try { const v = checks[fn](...a); return Array.isArray(v) ? v : v === null || v === undefined ? [] : [String(v)]; } catch (e) { return [(e as Error).message]; } };
// the focus checks of 1.0.0 lived in build.ts: the same expression stands in for them on a tree without the functions
const oldDraws = (b: string) => /(^|;)\s*(outline|box-shadow)\s*:(?!\s*(none|0)\s*(;|$))/.test(b);
const drawn = (body: string) => (): string[] => (checks.drawsOutline ? checks.drawsOutline(body) || checks.drawsShadow(body) : oldDraws(body)) ? [] : ['draws nothing'];
const X = 'translate: var(--space-8) 0', NX = 'translate: calc(var(--space-8) * -1) 0';
const tok = ($type: string, $value: unknown) => ({ $type, $value });
const dt = (base: unknown, mode: unknown = {}) => call('dtcgProblems', base, { light: mode }, { default: {} });
const ramp = ['#f2f8fd', '#cfe4f5', '#a5cbea', '#76add9', '#4a8cc2', '#2a6a9f', '#134a75'];
const mapBase = { typography: { 'display-2xl': { ...tok('typography', {}), $extensions: { 'com.ak-core': { fluid: 'x' } } } } };
const roundCases: [string, 'fail' | 'ok', () => string[]][] = [
  // P21-020: the RTL twin has the same selector, property and context, and the negated offset
  ['twinUnrelatedRule', 'fail', lintIn('t.css', `.ak-a { ${X}; } [dir="rtl"] .ak-a { color: var(--c1); }`)],
  ['twinLtrSelector', 'fail', lintIn('t.css', `.ak-a { ${X}; } [dir="ltr"] .ak-a { ${NX}; }`)],
  ['twinSameOffset', 'fail', lintIn('t.css', `.ak-a { ${X}; } [dir="rtl"] .ak-a { ${X}; }`)],
  ['twinOtherState', 'fail', lintIn('t.css', `.ak-a[data-open] { ${X}; } [dir="rtl"] .ak-a { ${NX}; }`)],
  ['twinNarrowerContext', 'fail', lintIn('t.css', `.ak-a { ${X}; } @media print { [dir="rtl"] .ak-a { ${NX}; } }`)],
  ['twinOtherProperty', 'fail', lintIn('t.css', `.ak-a { ${X}; } [dir="rtl"] .ak-a { box-shadow: calc(var(--space-8) * -1) 0 0 var(--c1); }`)],
  ['twinKeyframesSame', 'fail', lintIn('t.css', `@keyframes ak-k { from { ${X}; } } @keyframes ak-k-rtl { from { ${X}; } } .ak-a { animation: ak-k var(--d); } .ak-a:dir(rtl) { animation-name: ak-k-rtl; }`)],
  ['twinDirPseudo', 'ok', lintIn('t.css', `.ak-a[data-open] { ${X}; } .ak-a:dir(rtl)[data-open] { ${NX}; }`)],
  ['twinKeyframes', 'ok', lintIn('t.css', `@keyframes ak-k { from { ${X}; } } @keyframes ak-k-rtl { from { ${NX}; } } .ak-a { animation: ak-k var(--d); } .ak-a:dir(rtl) { animation-name: ak-k-rtl; }`)],
  // P21-021: the fixed-canvas marker
  ['canvasInComponentCss', 'fail', lintIn('source/components.css', '/* ak-lint: fixed-canvas artboard */ .ak-a { inline-size: 300px; z-index: 5; }')],
  ['canvasNoReason', 'fail', lintIn('components/Cover/preview.html', '/* ak-lint: fixed-canvas */ .pv-a { inline-size: 300px; }')],
  ['canvasRem', 'fail', lintIn('components/Cover/preview.html', '/* ak-lint: fixed-canvas artboard of the cover */ .pv-a { inline-size: 30rem; }')],
  ['canvasCover', 'ok', lintIn('components/Cover/preview.html', '/* ak-lint: fixed-canvas artboard of the cover */ .pv-a { inline-size: 300px; }')],
  // P21-022: a focus rule must draw
  ['outlineNoneImportant', 'fail', drawn('outline: none !important')],
  ['outlineZeroSolid', 'fail', drawn('outline: 0 solid Highlight')],
  ['outlineLonghandNone', 'fail', drawn('outline: 2px solid Highlight; outline-style: none')],
  ['outlineReal', 'ok', drawn('outline: var(--border-width-focus) solid Highlight')],
  ['shadowReal', 'ok', drawn('outline: none; box-shadow: 0 0 0 var(--space-2) var(--c1)')],
  // P21-016: an exempt pair needs a reason and is not coverage
  ['exemptPairNoReason', 'fail', () => contrastCoverage([...roles, 'color-new-role'], [...PAIRS, ['color-new-role', 'color-bg-canvas', 'exempt']], CONTRAST_EXEMPT)],
  // P21-014: sequential ramp
  ['seqRampGood', 'ok', call('seqRampProblems', ramp, 't')],
  ['seqRampCollapsed', 'fail', call('seqRampProblems', ramp.map(() => ramp[3]), 't')],
  ['seqRampOrder', 'fail', call('seqRampProblems', [ramp[0], ramp[2], ramp[1], ...ramp.slice(3)], 't')],
  // P21-017, P21-018, TA-5: copy gate
  ['copyExceptionCountZero', 'fail', () => gate('<b>Try again</b>', [ex({ count: 0 })])],
  ['copySingleQuotes', 'fail', () => gate("<button aria-label='Log in'></button>")],
  ['copyUnquoted', 'fail', () => gate('<button aria-label=Refresh></button>')],
  // DS101A-01 to A-04: region of an exception, labels that markup splits, a pattern that needed a space, "reserve the space"
  ['copyExceptionOtherRegion', 'fail', () => copyGate([['a.html', '<div class="ak-x"><b>Read data</b></div><div class="ak-y"><b>Refresh</b></div>']], terms, [ex()])],
  ['copyExceptionNoRegion', 'fail', () => gate('<b>Refresh</b>', [ex({ in: undefined })])],
  ['copySplitByBr', 'fail', () => gate('<button>Log<br>in</button>')],
  ['copySplitByTag', 'fail', () => gate('<button>Log<b>in</b></button>')],
  ['copySpacedEquals', 'fail', () => gate('<button aria-label = "Log in"></button>')],
  ['copySplitNeutral', 'ok', () => gate('<button>Try<br>again</button>')],
  ['copyArabicPayAlone', 'fail', () => gate('<button>ادفع</button>')],
  ['copyArabicPaySplit', 'fail', () => gate('<button>ادفع <span>الآن</span></button>')],
  ['copyArabicPushOther', 'ok', () => gate('<p>ادفعها إلى الأمام</p>')],
  ...['Reserve the space for the image', 'Reserve a space for the logo'].map((t, i): [string, 'ok', () => string[]] => [`reserveSpaceFor-${i}`, 'ok', () => domainTermHits('c.html', `<p>${t}</p>`)]),
  ['reserveSpaceForWho', 'fail', () => domainTermHits('c.html', '<p>Reserve a space for two people</p>')],
  ['copyEntity', 'fail', () => gate('<b>Log&#32;in</b>')],
  ...['aria-description', 'aria-valuetext', 'aria-roledescription', 'aria-placeholder', 'aria-braillelabel'].map((a): [string, 'fail', () => string[]] => [`copy-${a}`, 'fail', () => gate(`<i ${a}="Log in"></i>`)]),
  // P21-019, TA-6: "reserve" as a booking, also in an accessible name
  ...['Table reserved for 8 PM', 'Your room is reserved for tonight.', 'Seats reserved for you', 'Table reserved for two people'].map((t, i): [string, 'fail', () => string[]] => [`reserveFor-${i}`, 'fail', () => domainTermHits('c.html', `<p>${t}</p>`)]),
  ['reserveAriaLabel', 'fail', () => domainTermHits('c.html', '<button aria-label="Reserve"></button>')],
  ['reserveForData', 'ok', () => domainTermHits('c.html', '<p>The table is reserved for data.</p>')],
  // P21-002, P21-015: shadows and DTCG sets
  ['shadowInsetFirst', 'ok', () => checks.shadowLayers && checks.shadowLayers('0 1px 0 rgba(255, 255, 255, 0.1) inset, 0 2px 4px rgba(0, 0, 0, 0.4)').length === 2 ? [] : checks.shadowLayers ? ['not 2 layers'] : []],
  ['shadowUnreadable', 'fail', call('shadowLayers', '0 1px , rgba(0, 0, 0, 1)')],
  ['dtcgGood', 'ok', dt({ a: tok('dimension', { value: 1, unit: 'px' }), b: tok('dimension', '{a}') })],
  ['dtcgSelfAlias', 'fail', dt({ a: tok('dimension', '{a}') })],
  ['dtcgCycleOverModes', 'fail', dt({ a: tok('dimension', '{b}'), b: tok('dimension', { value: 1, unit: 'px' }) }, { b: tok('dimension', '{a}') })],
  ['dtcgMissing', 'fail', dt({ a: tok('dimension', '{gone}') })],
  ['dtcgOtherType', 'fail', dt({ a: tok('color', '{b}'), b: tok('dimension', { value: 1, unit: 'px' }) })],
  ['dtcgNull', 'fail', dt({ a: tok('shadow', [{ spread: { value: null, unit: 'px' } }]) })],
  // P21-003, P21-004: token map
  ['mapPathReal', 'ok', call('mapRowProblem', 'typography.display-2xl', 'fluid', mapBase, {}, {})],
  ['mapPathInvented', 'fail', call('mapRowProblem', 'font.size.display-2xl', '', mapBase, {}, {})],
  ['mapExtensionInvented', 'fail', call('mapRowProblem', 'typography.display-2xl', 'cssEasing', mapBase, {}, {})],
  ['tsKeyBracket', 'ok', call('tsKeyProblem', "breakpoints['2xl']", { breakpoints: { '2xl': 1 } })],
  ['tsKeyDotDigit', 'fail', call('tsKeyProblem', 'breakpoints.2xl', { breakpoints: { '2xl': 1 } })],
  ['tsKeyMissing', 'fail', call('tsKeyProblem', 'breakpoints.gone', { breakpoints: {} })],
  // P21-023, P21-024, TA-7: card, inventory and version sets
  ['cardNeverBuiltIsLinted', 'fail', () => (checks.cardSources?.(['New'], [], []).lint ?? []).map((c: string) => `linted: ${c}`)],
  ['cardWithoutSource', 'fail', () => checks.cardSources?.([], ['Stray'], []).fails ?? []],
  ['inventorySame', 'ok', call('inventoryProblems', ['A'], ['A'], ['A'])],
  ['inventoryNoPreview', 'fail', call('inventoryProblems', ['A', 'B'], ['A'], ['A', 'B'])],
  ['previewNotInInventory', 'fail', call('inventoryProblems', ['A'], ['A', 'B'], ['A'])],
  ['versionSame', 'ok', call('versionProblems', [['p.json', { version: '1.0.1', packages: { '': { version: '1.0.1' } } }]], '1.0.1')],
  ['versionOther', 'fail', call('versionProblems', [['p.json', { version: '1.0.0' }]], '1.0.1')],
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
const ex = (o = {}) => ({ file: 'a.html', term: 'Refresh', text: 'Refresh', in: 'ak-x', count: 1, reason: 'Pull that fetches new data, not an error', ...o });
const gate = (html: string, exs: unknown[] = []) => copyGate([['a.html', `<div class="ak-x">${html}</div>`]], terms, exs);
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
for (const [name, want, run] of [...coverageCases, ...copyCases, ...roundCases]) { const f = run(); const got = f.length ? 'fail' : 'ok'; if (got !== want) bad++;
  console.log(`${got === want ? 'PASS' : 'MISS'} ${name.padEnd(22)} want=${want} got=${got}${f.length ? '  ' + f.join(' || ') : ''}`); }
const total = cases.length + domainCases.length + coverageCases.length + copyCases.length + roundCases.length;
console.log(bad ? `LINT HARNESS: ${bad} case(s) wrong` : `LINT HARNESS: all ${total} cases as expected`); process.exit(bad ? 1 : 0);
