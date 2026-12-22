// Logic proof for the Expo kit: the component functions run with the installed React and a stub of react-native; nothing is rendered natively.
// usage: node rn-proof.mjs <srcDir> <platforms/expo>   (the source is transpiled with the kit's own TypeScript)
import { registerHooks, createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const KIT = resolve(process.argv[3]) + '/';
const req = createRequire(KIT + 'package.json'); const ts = req('typescript'); const React = req('react');
const at = { react: pathToFileURL(req.resolve('react')).href, 'react/jsx-runtime': pathToFileURL(req.resolve('react/jsx-runtime')).href };
globalThis.__DEV__ = true; globalThis.rn = { I18nManager: { isRTL: true }, useColorScheme: () => 'light' };
const stub = 'data:text/javascript,' + encodeURIComponent("export const I18nManager = globalThis.rn.I18nManager; export const useColorScheme = () => 'light'; export const Pressable='Pressable',Text='Text',View='View',ActivityIndicator='ActivityIndicator',Switch='Switch',TextInput='TextInput',AccessibilityInfo={};");
registerHooks({
  resolve(s, c, n) {
    if (s === 'react-native') return { url: stub, shortCircuit: true };
    if (at[s]) return { url: at[s], shortCircuit: true };
    if (s.endsWith('exports/expo/theme.ts')) return { url: pathToFileURL(KIT + '../../exports/expo/theme.ts').href, shortCircuit: true };
    return n(s, c);
  },
  load(u, c, n) {
    if (!u.endsWith('.tsx')) return n(u, c);
    const o = ts.transpileModule(readFileSync(fileURLToPath(u), 'utf8'), { compilerOptions: { jsx: 4, module: 99, target: 9 }, fileName: u });
    return { format: 'module', source: o.outputText, shortCircuit: true };
  },
});
React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE.H = { useContext: (c) => c._currentValue, useMemo: (f) => f(), useState: (v) => [globalThis.focusNow ?? v, () => {}], useEffect: () => {} };
const dir = pathToFileURL(resolve(process.argv[2])).href + '/';
const { AkThemeProvider } = await import(dir + 'theme.tsx'); const { AkButton } = await import(dir + 'AkButton.tsx'); const { AkCheckbox, AkSwitch } = await import(dir + 'AkChoice.tsx'); const { AkTextField } = await import(dir + 'AkTextField.tsx');
let bad = 0; const check = (n, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok ? '' : ` (got ${JSON.stringify(got)})`}`); };
const warns = []; console.warn = (m) => warns.push(m);
const provide = (p) => { const el = AkThemeProvider({ children: null, ...p }); el.type._currentValue = el.props.value; return el.props.value; };
provide({ lang: 'en' });
check('P3-06 English on an RTL layout: the warning names allowRTL(false) and forceRTL(false)', /allowRTL\(false\)/.test(warns[0]) && /forceRTL\(false\)/.test(warns[0]), warns);
warns.length = 0; provide({ lang: 'ar' }); check('P3-06 no warning when theme and native direction agree', warns.length === 0, warns);
for (const mode of ['light', 'dark', 'hc', 'hc-dark']) {
  const t = provide({ mode }); const press = () => {};
  const both = AkButton({ label: 'Save changes', onPress: press, variant: 'primary', busy: true, disabled: true }); const s = both.props.style({ pressed: true });
  check(`P3-16 ${mode}: busy + disabled looks and announces busy`, s.backgroundColor === t.c.action.primary.bg && both.props.accessibilityState.busy === true && both.props.accessibilityState.disabled === false && both.props.disabled === false && both.props.onPress === undefined, { s, a: both.props.accessibilityState });
  const off = AkButton({ label: 'x', onPress: press, variant: 'primary', disabled: true }); check(`P3-16 ${mode}: disabled alone is unchanged`, off.props.disabled === true && off.props.accessibilityState.disabled === true && off.props.style({ pressed: false }).backgroundColor === t.c.action.disabled.bg);
  const vals = []; for (const variant of ['primary', 'secondary', 'ghost', 'destructive']) for (const pressed of [false, true]) { const a = t.c.action[variant]; const st = AkButton({ label: 'x', onPress: press, variant }).props.style({ pressed }); vals.push([variant, pressed, st.borderColor, st.borderColor === (a.border ?? (pressed ? a.bgActive : a.bg))]); }
  check(`P3-17 ${mode}: every border colour is a theme value`, vals.every((v) => v[3]), vals.filter((v) => !v[3]));
}
const find = (el, type, out = []) => { if (Array.isArray(el)) el.forEach((e) => find(e, type, out)); else if (el && typeof el === 'object') { if (el.type === type) out.push(el); find(el.props?.children, type, out); } return out; };
const flat = (st) => Object.assign({}, ...[st].flat(9).filter(Boolean));
for (const mode of ['light', 'hc']) {
  const t = provide({ mode }); const want = mode === 'hc' ? 2 : 1;
  const b = AkButton({ label: 'x', onPress() {} }).props.style({ pressed: false }).borderWidth; const f = flat(find(AkTextField({ label: 'x', value: '', onChangeText() {} }), 'TextInput')[0].props.style).borderWidth;
  check(`R2-DS102A-12 ${mode}: controls draw ${want}, theme.borderWidth.control stays 1`, b === want && f === want && t.borderWidth.control === 1 && t.borderWidth.strong === 2, { b, f, theme: t.borderWidth });
}
for (const mode of ['light', 'dark', 'hc', 'hc-dark']) {
  const t = provide({ mode }); const look = (disabled, checked) => { const el = AkCheckbox({ label: 'x', checked, disabled, onChange() {} }); const v = find(el, 'View').map((x) => flat(x.props.style)); return { el, box: [v[0].backgroundColor, v[0].borderColor], mark: v[1]?.borderColor, text: flat(find(el, 'Text')[0].props.style).color }; };
  const d = t.c.action.disabled; const bad06 = [];
  for (const checked of [false, true]) { const on = look(false, checked); const off = look(true, checked); if (off.box.join() !== [d.bg, d.border].join() || off.text !== t.c.text.disabled || off.mark !== (checked ? d.text : undefined) || off.box.join() === on.box.join() || off.text === on.text) bad06.push({ checked, box: off.box, mark: off.mark, text: off.text }); if (off.el.props.disabled !== true || off.el.props.accessibilityState.disabled !== true) bad06.push('state'); }
  const e = look(false, true); if (e.box[0] !== t.c.action.primary.bg || e.text !== t.c.text.primary || e.mark !== t.c.text.onAccent) bad06.push('enabled changed');
  check(`R3-P3-06 ${mode}: a disabled checkbox has the disabled colours, checked and not; an enabled one is unchanged`, bad06.length === 0, bad06);
  const sw = (disabled, value) => { const el = AkSwitch({ label: 'x', hint: 'h', value, disabled, onValueChange() {} }); const s = find(el, 'Switch')[0].props; return { el, track: s.trackColor[value], thumb: s.thumbColor, value: s.value, text: flat(find(el, 'Text')[0].props.style).color }; };
  const badN = []; for (const v of [false, true]) { const on = sw(false, v); const off = sw(true, v); if (off.track === on.track || off.text !== t.c.text.disabled || ![d.bg, d.text, d.border].includes(off.track) || ![d.bg, d.text, d.border].includes(off.thumb) || off.track === off.thumb || off.value !== v || off.el.props.disabled !== true) badN.push({ v, track: off.track, thumb: off.thumb, text: off.text }); if (on.track !== (v ? t.c.action.primary.bg : t.c.border.strong) || on.thumb !== t.c.bg.surface || on.text !== t.c.text.primary) badN.push('enabled changed'); }
  check(`R3-PLAT-N1 ${mode}: a disabled switch has the disabled colours, on and off, with a visible thumb; an enabled one is unchanged`, badN.length === 0, badN);
  const same = ['primary', 'secondary', 'ghost', 'destructive'].filter((variant) => { const s = (disabled) => { const b = AkButton({ label: 'x', onPress() {}, variant, disabled }); const st = b.props.style({ pressed: false }); return [st.backgroundColor, flat(find(b, 'Text')[0].props.style).color].join(); }; return s(true) === s(false); });
  check(`R3-PLAT-N1 ${mode}: a disabled button looks different in every variant`, same.length === 0, same);
  const field = (focused, error) => { globalThis.focusNow = focused; const el = AkTextField({ label: 'x', value: '', onChangeText() {}, error }); globalThis.focusNow = undefined; const s = flat(find(el, 'TextInput')[0].props.style); return { border: `${s.borderWidth} ${s.borderColor}`, ring: s.outlineWidth ? `${s.outlineWidth} ${s.outlineOffset} ${s.outlineColor}` : 'none', text: find(el, 'Text').length }; };
  for (const error of ['Fix it', undefined]) { const a = field(false, error); const b = field(true, error); check(`R3-P3-07 ${mode}: focus on ${error ? 'an invalid' : 'a valid'} field shows the ring${error ? ', the error stays' : ''}`, a.ring === 'none' && b.ring === `2 2 ${t.c.focus.ring}` && a.text === b.text && (!error || (a.border === b.border && b.border === `2 ${t.c.feedback.danger.border}`)), { a, b }); }
}
provide({}); const mark = find(AkCheckbox({ label: 'x', checked: true, onChange() {} }), 'View').map((v) => flat(v.props.style)).find((v) => v.transform);
check('R2-P3-03 the check mark is laid out left to right in every app direction', mark.direction === 'ltr' && mark.borderLeftWidth > 0 && mark.borderBottomWidth > 0, mark);
const busy = AkButton({ label: 'long', onPress() {}, busy: true }); const label = flat(find(busy, 'Text')[0].props.style); const row = flat(find(busy, 'View')[0].props.style);
check('R2-P3-07 the busy label can shrink, the row stays inside the button', label.flexShrink === 1 && label.textAlign === 'center' && row.maxWidth === '100%', { label, row });
// R2-P3-04: run the startup lines exactly as the comment of AkThemeProvider gives them, with a reload that starts the app again
const doc = readFileSync(resolve(process.argv[2], 'theme.tsx'), 'utf8').split('\n').filter((l) => /^ \*   /.test(l)).map((l) => l.slice(5)).join('\n');
const start = (lang, first, canApply) => {
  let isRTL = first, pending = first, stored = null, reloads = 0;
  const boot = () => { if (reloads > 5) return; new Function('lang', 'I18nManager', 'tried', 'setTried', 'clearTried', 'reload', doc)(lang, { get isRTL() { return isRTL; }, allowRTL() {}, forceRTL(v) { if (canApply) pending = v; } }, () => stored, (v) => { stored = v; }, () => { stored = null; }, () => { reloads++; isRTL = pending; boot(); }); };
  boot(); return [reloads, isRTL, stored].join();
};
const r = doc ? [start('ar', true, true), start('en', false, true), start('ar', false, true), start('en', true, true), start('ar', false, false)] : 'no startup lines in the comment';
check('R2-P3-04 startup: no reload when the direction fits, one when it differs, one and no loop when the build cannot apply it', String(r) === ['0,true,', '0,false,', '1,true,', '1,false,', '1,false,ar'].join(), r);
// PRB-DS-265: the kit has no dialog, sheet, menu or toast, so no surface can be taller than the window. Its controls may grow with the text: no fixed height around a text, no cut lines, no limit of the text size. How they grow needs a device
const files = ['theme.tsx', 'AkButton.tsx', 'AkChoice.tsx', 'AkTextField.tsx', 'index.ts'], all = files.map((f) => readFileSync(resolve(process.argv[2], f), 'utf8')).join('\n'), used = [...all.matchAll(/import \{([^}]*)\} from 'react-native'/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().replace(/^type /, ''))).filter(Boolean);
check('PRB-DS-265 the kit uses no overlay of React Native', used.length > 0 && !used.some((n) => /Modal|Alert|ActionSheet|Toast|Popover|Menu/.test(n)) && !/position: 'absolute'/.test(all), used);
const LONG = 'نص طويل '.repeat(40), els = [AkButton({ label: LONG, onPress() {} }), AkCheckbox({ label: LONG, checked: true, onChange() {} }), AkSwitch({ label: LONG, hint: LONG, value: true, onValueChange() {} }), AkTextField({ label: LONG, hint: LONG, error: LONG, value: LONG, onChangeText() {} })], fixed = []; let long = 0;
const visit = (el) => { if (Array.isArray(el)) return el.map(visit).some(Boolean); if (typeof el === 'string' || typeof el === 'number') { if (String(el).includes(LONG)) long++; return String(el).trim() !== ''; } if (!el || typeof el !== 'object') return false; // every text counts, also a formatted one (RC101-R4-04)
  const inside = [visit(el.props?.children)].some(Boolean), st = flat(typeof el.props?.style === 'function' ? el.props.style({ pressed: false }) : el.props?.style), text = inside || el.type === 'TextInput';
  if (text && (st.height !== undefined || st.maxHeight !== undefined || st.overflow === 'hidden')) fixed.push(`${String(el.type)} has a fixed height`); if (text && (el.props.numberOfLines !== undefined || el.props.allowFontScaling === false || el.props.maxFontSizeMultiplier !== undefined)) fixed.push(`${String(el.type)} limits its text`); return text; };
check('PRB-DS-265 no control of the kit has a fixed height around its text, cuts lines or limits the text size', els.map((e) => { long = 0; visit(e); return long > 0; }).every(Boolean) && !fixed.length, fixed);
// RC101-R3-09: the walk above looks at every part, also after the first long text
fixed.length = 0; visit({ type: 'View', props: { children: [{ type: 'Text', props: { children: LONG } }, { type: 'TextInput', props: { style: { height: 40 } } }, { type: 'Text', props: { numberOfLines: 1, children: LONG } }] } });
check('RC101-R3-09 this check finds a fixed height and a cut line in the parts after a long label', String(fixed) === 'TextInput has a fixed height,Text limits its text', fixed);
fixed.length = 0; visit({ type: 'View', props: { children: [{ type: 'Text', props: { children: LONG } }, { type: 'Text', props: { numberOfLines: 1, children: 'Hint: ' + LONG } }, { type: 'Text', props: { maxFontSizeMultiplier: 1, children: ['Hint: ', LONG] } }, { type: 'View', props: { style: { height: 40 }, children: { type: 'Text', props: { children: LONG.trim() } } } }, { type: 'View', props: { style: { height: 40 }, children: [null, false, ''] } }] } });
check('RC101-R4-04 this check finds text that was formatted, and leaves a part without text alone', String(fixed) === 'Text limits its text,Text limits its text,View has a fixed height', fixed);
console.log('failed:', bad); process.exit(bad ? 1 : 0);
