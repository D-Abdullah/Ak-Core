# Reference implementations (1.0.0)

Status: IMPLEMENTED as typechecked reference code. `node_modules` is not shipped: run `npm ci` in each folder. Not run in a product app, not tested on devices or with screen readers (see `governance/qa-report.md` §12). AK-Core owns production components; these show the contract each one must keep.

| Platform | Folder | Versions (pinned, checked on npm 2026-12-05) | Check |
| --- | --- | --- | --- |
| Web / Admin (Angular) | `angular/` | @angular/* 22.3.2, @angular/cdk 22.3.2, TypeScript 6.0.3, rxjs 7.8.2, zone.js 0.16.3 | `npm ci && npm run typecheck` (ngc, `strictTemplates`) |
| APP (Expo / React Native) | `expo/` | Expo SDK 58.1.1 → react-native 0.88.1, react 19.3.0, @types/react 19.3.3, TypeScript 6.0.3 | `npm ci && npm run typecheck` (tsc strict) |

## Rules both kits follow

1. Styling comes only from the system: Angular applies `ak-*` classes from `exports/ak-components.css`; Expo reads `exports/expo/theme.ts`. No colours, sizes or fonts in component code.
2. Every control has a visible label. Icon-only buttons require a label input.
3. Buttons: verb + noun, busy keeps the label and blocks repeat presses (Angular: a capture listener blocks every click handler on the button while busy), disabled only while submitting.
4. Fields: hint and error wired to the input (`aria-describedby` / `accessibilityHint`), error says how to fix it, validation on blur and submit.
5. Switch takes effect immediately; checkbox is for choices applied on submit.
6. Tabs (Angular): manual activation, arrows mirrored in RTL, Home/End, one tab stop.
7. Confirm dialog (Angular, CDK): `alertdialog`, initial focus on the safe action, Escape closes, focus returns to the trigger.
8. Toasts (Angular): never take focus; polite region, assertive only for errors; at least 10 s, paused on hover/focus; errors stay until closed.
9. Angular icons use the sprite: inline `exports/icons/sprite.svg` once in the host document (`<use href="#ak-icon-close">`).
10. Expo: touch targets ≥ 48 × 48 (`minHeight` and `minWidth` = `size.controlTouch`), `accessibilityRole/State`, OS light/dark; high contrast is opt-in from app settings because React Native has no cross-platform "increase contrast" signal.

## Covered components

Angular: `akButton`, `akIconButton`, `ak-text-field`, `ak-checkbox`, `ak-switch`, `ak-tabs` + `ak-tab`, `AkDialogs.confirm()`, `AkToasts` + `ak-toast-region`.
Expo: `AkThemeProvider` / `useAkTheme`, `AkButton`, `AkTextField`, `AkSwitch`, `AkCheckbox`.
The other components follow their README contract (role, keyboard, states) and are built in AK-Core.
