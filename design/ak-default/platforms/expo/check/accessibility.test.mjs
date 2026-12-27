// How the provider and the button treat the accessibility settings of the system, above all while the system has not answered yet.
// The real theme.tsx and AkButton.tsx run here, with small stand-ins for React and React Native. It does not draw anything and it is
// no test on a device.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../src');
const SETTINGS = {
  reduceMotionChanged: 'isReduceMotionEnabled',
  darkerSystemColorsChanged: 'isDarkerSystemColorsEnabled',
  highTextContrastChanged: 'isHighTextContrastEnabled',
};

/** A mounted provider: every read of a setting stays open until the test answers it, and the test sends the changes itself. */
function mount() {
  const reads = {}, listeners = {}, slots = [], effects = [];
  let slot = 0, context = null;

  const react = {
    createContext: () => ({ Provider: 'Provider' }),
    useContext: () => context,
    useState: (initial) => {
      const i = slot++;
      if (!(i in slots)) slots[i] = initial;
      return [slots[i], (value) => { slots[i] = value; }];
    },
    useEffect: (effect) => { effects.push(effect); },
    useMemo: (make) => make(),
  };
  const AccessibilityInfo = {
    addEventListener: (signal, listener) => { listeners[signal] = listener; return { remove() {} }; },
  };
  for (const [signal, method] of Object.entries(SETTINGS)) {
    AccessibilityInfo[method] = () => new Promise((answer, fail) => { reads[signal] = { answer, fail }; });
  }
  const jsx = (type, props) => ({ type, props });
  const modules = {
    react,
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'Fragment' },
    'react-native': { AccessibilityInfo, I18nManager: { isRTL: true }, useColorScheme: () => 'light', ActivityIndicator: 'ActivityIndicator', Pressable: 'Pressable', Text: 'Text', View: 'View' },
  };

  const loaded = new Map();
  const load = (file) => {
    if (!loaded.has(file)) {
      const exports = {};
      loaded.set(file, exports);
      const code = ts.transpileModule(readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
      new Function('require', 'exports', '__DEV__', code)((name) => modules[name] ?? load(resolve(dirname(file), name)), exports, false);
    }
    return loaded.get(file);
  };
  const { AkThemeProvider } = load(resolve(SRC, 'theme.tsx'));
  const { AkButton } = load(resolve(SRC, 'AkButton.tsx'));

  const render = () => { slot = 0; effects.length = 0; context = AkThemeProvider({ children: null }).props.value; return context; };
  render();
  effects.forEach((effect) => effect());

  const settle = () => new Promise((done) => setImmediate(done));
  return {
    theme: render,
    send: (signal, value) => listeners[signal](value),
    answer: async (signal, value) => { reads[signal].answer(value); await settle(); },
    fail: async (signal) => { reads[signal].fail(new Error('not available')); await settle(); },
    /** True when a busy button draws the spinner that turns. */
    spins: () => { render(); return JSON.stringify(AkButton({ label: 'Save changes', onPress() {}, busy: true })).includes('ActivityIndicator'); },
  };
}

test('nothing moves while the motion setting is not known', () => {
  const app = mount();
  assert.equal(app.theme().reduceMotion, true);
  assert.equal(app.spins(), false);
});

test('motion starts once the system says that it may', async () => {
  const app = mount();
  await app.answer('reduceMotionChanged', false);
  assert.equal(app.spins(), true);
});

test('a setting that cannot be read starts no motion and adds no contrast', async () => {
  const app = mount();
  for (const signal of Object.keys(SETTINGS)) await app.fail(signal);
  assert.equal(app.spins(), false);
  assert.equal(app.theme().mode, 'light');
});

test('a late answer does not undo a newer request for less motion', async () => {
  const app = mount();
  app.send('reduceMotionChanged', true);
  await app.answer('reduceMotionChanged', false);
  assert.equal(app.theme().reduceMotion, true);
  assert.equal(app.spins(), false);
});

test('a late answer does not bring the motion back to an older state', async () => {
  const app = mount();
  app.send('reduceMotionChanged', false);
  await app.answer('reduceMotionChanged', true);
  assert.equal(app.theme().reduceMotion, false);
});

for (const signal of ['darkerSystemColorsChanged', 'highTextContrastChanged']) {
  test(`${signal}: a late answer does not undo a newer request for contrast`, async () => {
    const app = mount();
    app.send(signal, true);
    await app.answer(signal, false);
    assert.equal(app.theme().mode, 'hc');
  });

  test(`${signal}: the first answer is used`, async () => {
    const app = mount();
    await app.answer(signal, true);
    assert.equal(app.theme().mode, 'hc');
  });
}
