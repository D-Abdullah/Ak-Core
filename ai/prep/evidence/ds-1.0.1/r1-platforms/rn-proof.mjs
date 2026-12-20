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
React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE.H = { useContext: (c) => c._currentValue, useMemo: (f) => f(), useState: (v) => [v, () => {}], useEffect: () => {} };
const dir = pathToFileURL(resolve(process.argv[2])).href + '/';
const { AkThemeProvider } = await import(dir + 'theme.tsx'); const { AkButton } = await import(dir + 'AkButton.tsx'); const { AkCheckbox } = await import(dir + 'AkChoice.tsx'); const { AkTextField } = await import(dir + 'AkTextField.tsx');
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
console.log('failed:', bad); process.exit(bad ? 1 : 0);
