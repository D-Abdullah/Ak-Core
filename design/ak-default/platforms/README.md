# Reference implementations (1.0.1)

Status: IMPLEMENTED as typechecked reference code. `node_modules` is not shipped: run `npm ci` in each folder. Not run in a product app, not tested on devices or with screen readers (see `governance/qa-report.md` §12). AK-Core owns production components; these show the contract each one must keep.

| Platform | Folder | Versions (pinned, checked on npm 2026-12-05) | Check |
| --- | --- | --- | --- |
| Web / Admin (Angular) | `angular/` | @angular/* 22.3.2, @angular/cdk 22.3.2, TypeScript 6.0.3, rxjs 7.8.2, zone.js 0.16.3 | `npm ci && npm run typecheck` (ngc, `strictTemplates`) |
| APP (Expo / React Native) | `expo/` | Expo SDK 58.1.1 → react-native 0.88.1, react 19.3.0, @types/react 19.3.3, TypeScript 6.0.3 | `npm ci && npm run typecheck` (tsc strict) |

## Rules both kits follow

1. Styling comes only from the system: Angular applies `ak-*` classes from `exports/ak-components.css`; Expo reads `exports/expo/theme.ts`. No colours, sizes or fonts in component code.
2. Every control has a visible label. Icon-only buttons require a label input.
3. Buttons: verb + noun, busy keeps the label and blocks repeat presses, disabled only while submitting. Angular: while busy, `(pressed)` and every `(click)` binding on the button are blocked; a capture-phase listener on an ancestor, or one added to the button before the directive, is not, so do not submit from one and keep the request idempotent. Clicks made before hydration are replayed: `(pressed)` gets them, and a button that is busy when it hydrates drops them. `<a akButton>` is for navigation, with `href` or `routerLink`; an action is a `<button>`. An anchor without `href` works as a button for as long as it has none (role, tab stop, Enter and Space; development mode warns). Your own `role` or `tabindex` is kept; with your own `tabindex` you also handle the keys. `aria-disabled="true"` switches such an anchor off. Expo: when `busy` and `disabled` are both set, busy wins.
4. Fields: error says how to fix it, validation on blur and submit. Angular: hint and error are the description of the input (`aria-describedby`), and the name stays the label. Expo: React Native has no invalid state, so the error joins the name (`accessibilityLabel` = "label, error") and is announced when it appears; `accessibilityHint` is the hint only.
5. Switch takes effect immediately; checkbox is for choices applied on submit.
6. Tabs (Angular): manual activation, arrows mirrored in RTL, Home/End, one tab stop (the selected tab, or the focused tab while focus is in the list). Select with `[(selected)]` on `ak-tabs`: while there are no tabs the index waits, and an index that no tab has is corrected and emitted. `active` on `ak-tab` is state to read. Keys with Alt, Ctrl, Meta or Shift stay with the browser.
7. Confirm dialog (Angular, CDK): `alertdialog`, initial focus on the safe action, Escape closes, focus returns to the element that was focused before. Pass the trigger as the second argument of `confirm()` when it may not hold the focus (Safari does not focus a button on click). If the trigger is removed while the dialog is open, the caller moves the focus.
8. Toasts (Angular): never take focus; polite region, assertive only for errors; at least 10 s from the moment the region first shows the toast, paused on hover/focus and then continued with the time that was left, at least 3 s; Escape closes the focused toast; errors stay until closed, and can offer an action such as Retry. The action of any other toast leaves with it, so offer it in a lasting place too, or pass `timeoutMs` 2147483647 to keep the toast until it is closed (WCAG 2.2.1). Mount one `ak-toast-region`; a toast that no region shows within its timeout is dropped.
9. Angular icons use the sprite: inline `exports/icons/sprite.svg` once in the host document (`<use href="#ak-icon-close">`).
10. Expo: touch targets ≥ 48 × 48 (`minHeight` and `minWidth` = `size.controlTouch`), `accessibilityRole/State`, OS light/dark; high contrast is opt-in from app settings because React Native has no cross-platform "increase contrast" signal.
11. Language: Angular default texts (`(optional)`, the toast region name, the close label) follow `LOCALE_ID`: Arabic for `ar` and `ar-*`, English otherwise; pass the inputs for any other language or for a language switch at run time. Expo: pass `lang`. At startup compare `I18nManager.isRTL` with `lang === 'ar'`; only when they differ, call `allowRTL(lang === 'ar')` and `forceRTL(lang === 'ar')` and reload once. The exact sequence, with the guard against a reload loop, is in the comment of `AkThemeProvider` (`expo/src/theme.tsx`).
12. Several Angular applications in one document: give each its own `APP_ID` (Angular requires it); the generated ids carry it, so they stay unique. A server render uses its own id range (`ak-s-…`), and hydration replaces those ids; do not store or select a generated id.

## Covered components

Angular: `akButton`, `akIconButton`, `ak-text-field`, `ak-checkbox`, `ak-switch`, `ak-tabs` + `ak-tab`, `AkDialogs.confirm()`, `AkToasts` + `ak-toast-region`.
Expo: `AkThemeProvider` / `useAkTheme`, `AkButton`, `AkTextField`, `AkSwitch`, `AkCheckbox`.
The other components follow their README contract (role, keyboard, states) and are built in AK-Core.
