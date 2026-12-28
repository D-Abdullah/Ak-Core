---
name: ak-apps
description: Phone and desktop applications - whether one is needed at all, and the safe start with Expo (React Native) or Electron, links into the app, speed, accessibility, signing and updates. Use for "we need a mobile app", "make an iPhone and Android app", "desktop app", "wrap the site as an app", "Expo", "React Native", "Electron", "a link should open the app", "push notification opens the wrong screen", "publish to the stores", "auto update". The same requests in Arabic count. Not for a web page on a phone (ak-slice, ak-web-performance), not for the accessibility of web pages (ak-accessibility), not for a security review (ak-security), and not for the safety of agents and tools (ak-agent-safety).
---
# ak-apps: a phone or desktop application

**AK-Core ships no finished phone or desktop application.** A copy has no app project: `apps/mobile/` and `libs/ui-native/` hold only a README, and there is nothing for Electron. What the design system has for them:

- `design/ak-default/exports/expo/theme.ts` and two demo brands in `design/ak-default/exports/expo/brands/`; TTF fonts in `design/ak-default/exports/fonts/app/`.
- A reference kit, `design/ak-default/platforms/expo/`: theme provider, button, text field, switch, checkbox. Type checked, **not run on a device**; no dialog, sheet, menu or toast.
- Cards with a web preview and no React Native code, among them TabBar, BottomSheet, ActionSheet, SafeAreaScaffold, PermissionPriming, TemplateAppHome and TemplateAppStates.
- For desktop: nothing of its own. An Electron window shows web pages, so the web styles and the Angular kit apply.

## Decide first, with the owner

Is the web page on a phone enough? An app is worth it for push messages that must arrive, camera, location or files beyond what the browser gives, work without a network, or a store presence that the business needs; a desktop app for local hardware or files. An app adds store accounts and fees, review waits, signing keys, updates, and **old versions that stay in use**: the API keeps serving them (`ak-api`). Also decide: which systems, which devices to test on, who holds the keys, and whether a paid build service is used. Screens come from `ak-page-map`, sign-in from `ak-access-tenancy`.

## react-native-expo-architecture

Start in a folder of its own, after a yes. SDK 58 is React Native 0.88, React 19.3, Node 22.13 or later; it runs on Android 7 and iOS 16.4 or later, and an iOS build on your own machine needs macOS with Xcode 26.4.

Create without installing, with an exact program and an exact template version (`create-expo-app` only wraps `create-expo` with an open range, so it is not used):

```bash
npm create --yes expo@5.1.11 -- mobile --template expo-template-default@58.0.41 --no-install
```

Before any install, read the new `package.json`: take the `~` and `^` off every version, so that no entry is a range, and remove what the app does not need. Read its `AGENTS.md` too: the starter's file tells agents to run unpinned tools, install skills into the user account and send feedback; remove or rewrite it, the project's rules win. Then:

```bash
cd mobile && npm install
npx --no-install expo customize tsconfig.json   # writes expo-env.d.ts; without it the type check fails on the CSS imports
npx --no-install tsc --noEmit
npm exec --yes expo-doctor@1.21.9
```

- What still moves: the packages below the direct ones are chosen at this first install. Commit `package-lock.json`; every later install is `npm ci`. A package added later (`expo install`) comes with a range: pin it the same way.
- This template had React Native 0.88.2, newer than the kit's pin (0.88.1).
- To use the kit, copy `design/ak-default/platforms/expo/` sources and the theme so that the kit's relative import `../../../exports/expo/` still resolves, and set `allowImportingTsExtensions` in `tsconfig.json`.
- Arabic and right-to-left: pass `lang`, and copy the start sequence in the comment of `AkThemeProvider` (one reload, guarded against a loop).
- Secrets: anything in the bundle, `EXPO_PUBLIC_` variables too, is readable by everyone. A session token goes into `expo-secure-store` (not available on web).
- One API client and the contracts of `libs/contracts/` are the aim. Not tried: the app inside the pnpm workspace; the borders know no mobile platform yet (`ak-architecture`).

## react-native-new-architecture

From SDK 55 the New Architecture is always on and cannot be switched off. Before a native library is added, check it with `expo-doctor` (it reads React Native Directory). A library that needs the old architecture is replaced, not forced. Own native code comes last, through an Expo module or config plugin; then Expo Go no longer runs the app and a development build is needed.

## mobile-navigation-deep-links

Expo Router makes every file under `src/app/` a screen that a link can reach.

- **Parameters are untrusted.** The server checks rights for each record. `Stack.Protected` only hides screens.
- Try each link with the app closed, in the background and open, signed out (where does the person land after sign-in?), and for a record that is gone or belongs to another tenant.
- A tapped notification that starts the app: also read `getLastNotificationResponse` at start; a listener alone misses it.
- `https` links need `/.well-known/assetlinks.json` and `/.well-known/apple-app-site-association` on the project's domain. See that the web server answers with these files, not with the start page. A custom scheme can be claimed by another app: nothing secret travels in it.

## mobile-performance-and-accessibility

- Measure on a release build on a modest real phone; development mode is much slower. Note start time, scroll of the longest list and install size before changing anything. Long lists use `FlatList`.
- Each control has a role, a name in the language of the reader and a state; touch targets are at least 48 × 48 (the kit does this).
- By hand: VoiceOver and TalkBack, large system text, high contrast, reduced motion, both directions. A type check proves none of this. The goals of `ak-accessibility` apply; its web checks do not run here.

## electron-security-architecture

Three parts: **main** has the machine, the **page** has nothing, **preload** hands over named functions. Start from [electron-start](references/electron-start.md): sandbox and context isolation on, no Node in the page, own `app://` address instead of `file://`, a content policy, the sender of every message checked, navigation and new windows refused, permissions refused. Never `webSecurity: false`, never `shell.openExternal` with a text from outside, never remote content with access to the bridge. Electron supports only its latest three major versions: plan the updates. Findings go to `ak-security`.

## electron-build-and-release

- Fuses off on the packaged app: `RunAsNode`, `EnableNodeOptionsEnvironmentVariable`, `EnableNodeCliInspectArguments`, `GrantFileProtocolExtraPrivileges` (the pages do not come from `file://`); on: `EnableEmbeddedAsarIntegrityValidation`, `OnlyLoadAppFromAsar` (`@electron/fuses`, pinned). Flip before signing.
- macOS: sign and notarize, with a paid Apple developer account. Windows: a paid certificate, kept in hardware or a cloud signing service. Keys never enter the repository; buying them is the owner's.
- The built-in `autoUpdater` covers macOS and Windows; on macOS the app must be signed. Linux updates come from the package system.
- Test an update from the previous version, and what happens to local data. A bad release is replaced by a higher version: write that way back down (`ak-release`).

## Tried, and not

2026-12-28: the Expo commands above with the versions pinned (the creation again with `create-expo@5.1.11`), then `npm ci`; with the starter before pinning, a type check and an Android bundle with the kit in use; no phone, no simulator, no store, no iOS. Electron 45.8.2: the fuses flipped and read back; the logic of the example tested in Node with a stand-in. **The example was not run in Electron**, and nothing was packaged, signed or updated.

Sources, read 2026-12-28: <https://docs.expo.dev/versions/latest/>, <https://docs.expo.dev/guides/new-architecture/>, <https://docs.expo.dev/linking/overview/>, <https://docs.expo.dev/push-notifications/what-you-need-to-know/>, <https://docs.expo.dev/router/advanced/protected/>, <https://docs.expo.dev/guides/environment-variables/>, <https://reactnative.dev/docs/performance>, <https://www.electronjs.org/docs/latest/tutorial/security>, <https://www.electronjs.org/docs/latest/tutorial/fuses>, <https://www.electronjs.org/docs/latest/tutorial/code-signing>, <https://www.electronjs.org/docs/latest/api/auto-updater>, <https://www.electronjs.org/docs/latest/tutorial/electron-timelines>.
