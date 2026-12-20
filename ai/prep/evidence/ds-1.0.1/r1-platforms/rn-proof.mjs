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
const stub = 'data:text/javascript,' + encodeURIComponent("export const I18nManager = globalThis.rn.I18nManager; export const useColorScheme = () => 'light'; export const Pressable='Pressable',Text='Text',View='View',ActivityIndicator='ActivityIndicator';");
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
React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE.H = { useContext: (c) => c._currentValue, useMemo: (f) => f() };
const dir = pathToFileURL(resolve(process.argv[2])).href + '/';
const { AkThemeProvider } = await import(dir + 'theme.tsx'); const { AkButton } = await import(dir + 'AkButton.tsx');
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
console.log('failed:', bad); process.exit(bad ? 1 : 0);
