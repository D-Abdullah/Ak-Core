# RD-R21 — Platform specifics for mobile and desktop delivery in 2026

- **Date:** 2026-12-18
- **Status:** `RESEARCH (non-normative)`
- **ID prefix:** `RD-PLT-`
- **Scope:** Engineering facts, risks and practices for shipping the mobile app (Expo SDK 58, React Native) and a desktop client next to the Angular 22 web app. Mobile: state of Expo and React Native, over-the-air updates, native modules, push, deep links, offline, authentication, background work, performance, size, testing, accessibility, right-to-left, in-app purchases, signing and CI on a client-owned Apple account. Desktop: Electron, Tauri 2, installed web app (PWA), Flutter or native; signing, stores, updates, rollback, separate macOS and Windows designs. Shared: code sharing in Nx, feature parity, old clients against a changing API.
- **Out of scope:** Page map and design prompts (RD-R10), UI/UX quality (RD-R11), UI-first preview (RD-R12), app-store legal and review rules (RD-R18). Store rules appear here only where they change engineering.
- **Owner decisions taken as given:** desktop apps get separate macOS and Windows designs; mobile gets one brand-led design with platform-native navigation; iOS builds happen only on the client's Apple account per project; AK-Core itself is verified on Android and Expo web (D-RD-062).
- **Method:** 18 web searches and 8 page fetches (7 succeeded, 1 failed and was repeated on the Markdown variant of the same page), plus about 20 queries against current official documentation through Context7 (Expo, Tauri, Electron, Nx, Angular). Spec coverage was checked with keyword searches in `AK-CORE.md`, `AK-CORE-SRS.md`, `AK-CORE-TRD.md` and `docs/research/AK-CORE-RD.md`. Wave 1 files RD-R10 to RD-R12 were searched for duplicates only.
- **Items:** 87 (`RD-PLT-001` to `RD-PLT-087`): 42 VERIFIED, 22 PARTIALLY_VERIFIED, 23 UNVERIFIED.
- **Confidence labels:** `VERIFIED` = the source was opened and supports the claim. `PARTIALLY_VERIFIED` = search result title only, or the opened source supports part of the claim. `UNVERIFIED` = from the author's own knowledge, no source opened.

## Limitations

- Web search results returned titles and addresses without text, so every page that was not opened is labelled `PARTIALLY_VERIFIED` at most.
- Not verified: the text of Apple and Google store policies on over-the-air updates and payments; the content of the React Native 0.89 release (only its address and date were seen); the current Electron major version (the official support-policy page uses 42 as its example; a release page for 41.2.2 exists); the exact current Tauri 2.x version (runtime release pages up to 2.12.0 were listed); notarisation waiting times; device-farm prices; PWA behaviour on Android and on desktop Chrome, Edge and Safari beyond storage quotas; Playwright and WebDriver support for Electron and Tauri; all accessibility and right-to-left items.
- The only measured desktop numbers come from one vendor blog (July 2025, one run on one machine). They show the order of magnitude, not a benchmark.
- Thresholds proposed in remedies (rollout steps, support windows, budgets) are proposals for the owner, not facts from sources.
- No real device, macOS machine or Windows machine was used. Nothing in this report was tested.

## Conflicts and observations found in the specification

| ID | Location | Finding | Proposed resolution |
|---|---|---|---|
| CONFLICT-PLT-01 | `AK-CORE.md` 1.1.1 (Golden Path table, Desktop row) and Part 10 pack table ("Desktop: Electron shell with strict IPC contracts") | The spec names Electron as the planned desktop pack. The task for this research states that desktop has no chosen technology. | Change request: mark the desktop technology "decided by ADR after a spike" (see Owner question Q1). |
| CONFLICT-PLT-02 | `AK-CORE.md` Part 17 ("Maestro or Detox") against `AK-CORE-TRD.md` ADR-0017 (Maestro) | Two tools named in one place, one in the other. | Keep Maestro only (RD-PLT-049). |
| OBS-PLT-01 | `AK-CORE.md` 1.1.1 | "Expo SDK 58 / React Native 0.88" matches the official SDK 58 changelog (RD-PLT-001). | None. |
| OBS-PLT-02 | Rule "pin everything", `guard-bash` blocks `@latest` | Official Expo examples use `image: latest`, `maestro_version: latest` and `expo-doctor@latest` (RD-PLT-010). Copying them breaks the rule. | Generators must write pinned values. |

---

## A. State of Expo and React Native (late 2026)

### RD-PLT-001 — The baseline is current: Expo SDK 58 with React Native 0.88
- **Problem:** Agents answer Expo questions from old training data. The real state: SDK 58 was released on 2026-10-15 and moves React Native from 0.86 to 0.88. It needs Node 22.13+ on the 22 line, 24.3+ on the 24 line, or 26+. It is built for the iOS 27 SDK. React Native 0.89 was published on 2026-12-09, so upstream is already one minor ahead.
- **Why it matters:** A version fact that is six months old produces wrong configuration and wrong upgrade advice.
- **Remedy:** Read the SDK changelog and the "upgrade to SDK N" post before any mobile work. Stay on the React Native version the SDK ships; never bump React Native alone.
- **AK-Core implication:** `docs/COMPATIBILITY.md` pins the SDK line and the Node range. The mobile generator reads versions from that file. Agent rule in the Mobile profile: query current Expo documentation before writing configuration.
- **Source:** S1 (2026-10-15), S46 (2026-12-09, not opened). **Confidence:** VERIFIED

### RD-PLT-002 — The New Architecture is the only architecture
- **Problem:** Since SDK 55 (React Native 0.83) the New Architecture is always on and cannot be disabled. React Native 0.82 removed the opt-out. Expo Go supports only the New Architecture.
- **Why it matters:** A library that still needs the legacy bridge cannot be used at all. There is no fallback flag.
- **Remedy:** Check every native dependency against the React Native Directory data with `expo-doctor` before adding it.
- **AK-Core implication:** Dependency admission check in CI for `apps/mobile`: `expo-doctor` (pinned version) must pass. A failing library needs an ADR or a replacement.
- **Source:** S2. **Confidence:** VERIFIED

### RD-PLT-003 — Expo Go is a learning tool, not a delivery tool
- **Problem:** The official FAQ calls Expo Go "a playground for students and learners" that is "not useful for building production-grade projects". Remote push does not work in it. Custom native code does not work in it. At the SDK 58 release the matching Expo Go was announced for "within a few weeks" and supports only SDK 58; until then `create-expo-app` created SDK 57 projects.
- **Why it matters:** A workflow built on Expo Go breaks the day the first native library or push is added, and it lags each SDK release.
- **Remedy:** Development builds (`expo-dev-client`) from day one. One development build per runtime version, shared by everyone who tests.
- **AK-Core implication:** The mobile generator creates `development`, `preview`, `e2e-test` and `production` build profiles. The kernel never documents an Expo Go path.
- **Source:** S1, S3. **Confidence:** VERIFIED

### RD-PLT-004 — Native projects are generated, and SDK 58 changes what is generated
- **Problem:** The iOS 27 SDK requires the scene-based life cycle. `npx expo prebuild` now generates `SceneDelegate.swift` and a scene manifest entry. SwiftPM is offered as an alternative to CocoaPods (CocoaPods is still the default). Expo modules tooling is compatible with Android Gradle Plugin 9.
- **Why it matters:** A project that keeps hand-edited `ios/` and `android/` folders must apply each of these changes by hand at every upgrade. A generated project gets them for free.
- **Remedy:** Continuous native generation: native folders are build output, never committed. Every native change is a config plugin.
- **AK-Core implication:** `ios/` and `android/` are in `.gitignore` in the mobile template. A lint rejects commits that contain them. Native customisation lives in `apps/mobile/plugins/` with a test that runs `prebuild` in CI.
- **Source:** S1. **Confidence:** VERIFIED

### RD-PLT-005 — SDK 58 breaking changes that hit real code
- **Problem:** The strict TypeScript API of React Native is now the default, so deep imports from `react-native/Libraries/*` are type errors. `InteractionManager`, the `Touchable` root export and the `Modal` `animated` prop are removed. R8 (code shrinking) is on by default in Android release builds. `File.write()` in `expo-file-system` is now asynchronous. Foreground notifications are shown by default. `NODE_ENV` is set by the command that runs.
- **Why it matters:** R8 failures appear only in release builds: the debug build works, the store build crashes. A changed notification default changes what the user sees without any code change.
- **Remedy:** Run end-to-end tests on a release build, never on a debug build. Search the code for removed APIs before upgrading. Set notification presentation explicitly.
- **AK-Core implication:** The `e2e-test` profile builds in release mode. The upgrade checklist has one line per removed API with a search pattern.
- **Source:** S1. **Confidence:** VERIFIED

### RD-PLT-006 — The upgrade treadmill is a fixed cost
- **Problem:** Changelog pages exist for SDK 55, 56, 57 and 58, and SDK 58 shipped in October 2026. Each SDK follows a new React Native version and a new iOS and Android toolchain. Practitioner posts describe crashes right after an upgrade and long monorepo upgrades; Expo maintains a troubleshooting page for upgrades and published a case study of an upgrade done with a coding agent.
- **Why it matters:** A solo engineer with several client apps pays this cost per app, several times a year. Skipping two SDKs makes the next upgrade a small migration project.
- **Remedy:** One SDK at a time. Upgrade the kernel first, harvest the diff, then apply it to each product. A fixed window (proposal: within 8 weeks of a stable SDK, earlier when a store deadline requires it).
- **AK-Core implication:** A `mobile-sdk-upgrade` runbook and an agent task template: branch, `expo install --fix`, doctor, prebuild, release build, Maestro suite, real-device checklist. Upgrade status per product in `ai/PROGRESS.json`.
- **Source:** S1, S49, S50, S51 (last three not opened). **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-007 — Every native dependency is a long-term liability
- **Problem:** Third-party native libraries lag behind React Native releases, lose their maintainer, or lack a config plugin. Each one can block an SDK upgrade.
- **Why it matters:** One abandoned library can hold a whole app on an old SDK past a store deadline.
- **Remedy:** Admission test for a native dependency: listed as New Architecture compatible in the React Native Directory, released within the last 6 months, has a config plugin, has an Expo SDK equivalent that was considered first. Keep the count low and visible.
- **AK-Core implication:** `docs/mobile/NATIVE-DEPENDENCIES.md` generated from `package.json`, with owner, reason and exit plan per library. Adding a native library to a product needs a short ADR.
- **Source:** S2 (doctor check); the rest is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-008 — Expo Router web defaults changed, and AK-Core verifies on Expo web
- **Problem:** In SDK 58, data loaders, server rendering, middleware and native tabs in Expo Router are stable. Server output is now the default when `web.output` is not set. Asynchronous routes on web are on by default. The navigation core was reworked and much of the forked React Navigation API was removed.
- **Why it matters:** AK-Core uses Expo web as a verification target. An unset option now silently produces a server build instead of a static one, which changes what the check runs and what would be deployed.
- **Remedy:** Set `web.output` explicitly. Use Expo web for verification only, never as the product's web front end (that is Angular).
- **AK-Core implication:** The mobile generator writes `web.output` explicitly. A config test fails when the key is missing.
- **Source:** S1. **Confidence:** VERIFIED

### RD-PLT-009 — Expo web is a weak stand-in for iOS
- **Problem:** Expo web renders through the browser. It does not run native navigation, the keyboard, safe areas, gestures, permissions, push, secure storage, biometrics, deep-link verification, in-app purchases or native performance.
- **Why it matters:** "Verified on Android and Expo web" proves the JavaScript logic and Android behaviour. It proves nothing about iOS-specific behaviour, which is where a client's first iOS build will fail.
- **Remedy:** State the gap openly. Add iOS simulator builds where possible (RD-PLT-047). Schedule an early iOS smoke milestone in every project as soon as the client's Apple account exists.
- **AK-Core implication:** The kernel status for mobile modules carries a platform note: `VERIFIED (Android, Expo web)`; iOS is `NOT RUN` until a project runs it. The project plan template has the task "first iOS build on the client account" in the first mobile week, not at the end.
- **Source:** Author's reasoning from D-RD-062. **Confidence:** UNVERIFIED

### RD-PLT-010 — Official examples use `latest`; AK-Core pins
- **Problem:** The official end-to-end tutorial sets `"image": "latest"` for both platforms. The Maestro job installs "the latest version" when no version is given. The documentation shows `expo-doctor@latest`.
- **Why it matters:** A build image that moves changes Xcode, the Android SDK and Node under a project without a commit. The same commit can pass on Monday and fail on Friday.
- **Remedy:** Pin the EAS build image, the Maestro version, the EAS CLI version and the doctor version. Raise them by pull request.
- **AK-Core implication:** The `eas.json` template and workflow files contain pinned values only. `guard-bash` already blocks `@latest` in commands; add a JSON and YAML check for the string `latest` in `eas.json` and `.eas/workflows/`.
- **Source:** S16, S17. **Confidence:** VERIFIED

### RD-PLT-011 — The fingerprint preset changed in SDK 58
- **Problem:** The default preset of `@expo/fingerprint` is now `balanced`.
- **Why it matters:** The fingerprint decides the runtime version when the `fingerprint` policy is used (RD-PLT-013). A changed default can change which builds receive which updates after an upgrade.
- **Remedy:** Set the preset explicitly and record the fingerprint of every production build.
- **AK-Core implication:** The release record of every mobile build stores: runtime version, fingerprint, channel, commit, SDK. The upgrade runbook compares fingerprints before and after.
- **Source:** S1. **Confidence:** VERIFIED

### RD-PLT-012 — Expo is not a desktop path
- **Problem:** macOS is not supported in SDK 58. Support returns only when `react-native-macos` reaches at least React Native 0.86.
- **Why it matters:** "Reuse the mobile app for desktop" is not available on the baseline. The desktop client must come from the web side or from a separate technology.
- **Remedy:** Decide desktop among Electron, Tauri and an installed web app (section L).
- **AK-Core implication:** The Desktop pack depends on `apps/web` (Angular), not on `apps/mobile`.
- **Source:** S1. **Confidence:** VERIFIED

---

## B. Over-the-air updates

### RD-PLT-013 — Runtime version policy decides whether an update can crash the app
- **Problem:** An update is JavaScript and assets. It must match the native code in the installed binary. With the `appVersion` policy the runtime version changes only when someone bumps the app version; a forgotten bump after a native change sends an incompatible update. The `fingerprint` policy changes the runtime version whenever anything that affects native code changes, at the cost of more builds.
- **Why it matters:** An incompatible update crashes on launch for every user who receives it.
- **Remedy:** `fingerprint` policy as default. CI refuses to publish an update when no production build with the same runtime version exists.
- **AK-Core implication:** Template `app.config.ts` sets `runtimeVersion: { policy: "fingerprint" }`. A pre-publish check compares the update's runtime version with the list of released builds.
- **Source:** S4. **Confidence:** VERIFIED

### RD-PLT-014 — Automatic rollback covers only the first seconds
- **Problem:** `expo-updates` rolls back by itself only when a fatal error happens before the first view has rendered on the first launch of that update. After the first render it only fixes forward. An error more than 10 seconds after first render is not caught at all.
- **Why it matters:** A bug on the second screen, in checkout or in sync is never rolled back automatically. The team must notice and act.
- **Remedy:** Crash-rate monitoring per update ID with an alert. Check for updates shortly after launch so that a fix can reach a broken app. A written manual rollback procedure.
- **AK-Core implication:** Release checklist item: "crash-free rate per update watched for 24 hours". The app template checks for updates on launch and on resume from background.
- **Source:** S6. **Confidence:** VERIFIED

### RD-PLT-015 — Staged rollout and rollback are commands, so drill them
- **Problem:** EAS Update supports percentage rollouts, `eas update:rollback`, and `eas update:roll-back-to-embedded`. Replacing a running rollout needs `--force-end-active-rollout` (EAS CLI 24.9.0 or later). A rollout cannot be replaced by another rollout.
- **Why it matters:** The first rollback is usually attempted during an incident, by someone who has never run the command.
- **Remedy:** Proposed default: 10% → 50% → 100% with a hold between steps. One rollback drill per product before the first production release, recorded as evidence.
- **AK-Core implication:** `ak` release commands (planned) wrap publish, promote and rollback. The release gate needs a rollback-drill evidence record for mobile.
- **Source:** S5; related vendor guidance S47, S48 (not opened). **Confidence:** VERIFIED

### RD-PLT-016 — Decide in advance what may ship over the air
- **Problem:** Store rules allow updates of interpreted code only inside limits (no change of the app's main purpose, nothing that bypasses review). The exact wording belongs to RD-R18. In engineering terms there are two classes of change, and teams mix them.
- **Why it matters:** Shipping a new feature class or a payment flow over the air risks removal from the store. Shipping a native-dependent change over the air crashes the app.
- **Remedy:** A written table. Over the air: bug fixes, copy, layout fixes, flag-guarded features that were in the reviewed binary. Store release: new permissions, new native libraries, payment flows, new feature classes, anything the review notes did not describe.
- **AK-Core implication:** `docs/mobile/OTA-POLICY.md` in the mobile template. The pull-request template for mobile asks "OTA or store release?" and the reviewer checks the answer.
- **Source:** Author's knowledge; store rule text not opened. **Confidence:** UNVERIFIED

### RD-PLT-017 — An update can arrive before the backend it needs
- **Problem:** An update reaches devices within minutes. If it calls an endpoint or field that is not deployed yet, it fails for everyone at once.
- **Why it matters:** This is a self-made outage with no store review to slow it down.
- **Remedy:** Fixed order: backend first, then web, then mobile update. The update pipeline checks that the deployed API contract version is at least the version the app was built against.
- **AK-Core implication:** The generated API client carries the contract version. The publish script calls the production `/version` endpoint and stops when it is older.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-018 — Updates and local data: rollback is unsafe after a migration
- **Problem:** The documentation explains why rollback stops after first render: an update may have changed persistent state in a way older code cannot read. `Updates.isEmergencyLaunch` reports the rare case where the app falls back to the embedded bundle.
- **Why it matters:** A local database migrated by update N is opened by update N-1 after a rollback. The result is a crash or silent data loss.
- **Remedy:** Local schema migrations are forward-only and readable by the previous update (expand, then contract in a later release). Test: install the oldest supported binary, apply each update in order, then roll back one step.
- **AK-Core implication:** The Offline-First Mobile pack ships a migration runner with a "previous version can still read" test. Handle `isEmergencyLaunch` with a safe mode that does not write.
- **Source:** S6, S7. **Confidence:** VERIFIED

### RD-PLT-019 — Sign updates and restrict who may publish
- **Problem:** Whoever can publish to the production channel can change the running code of every installed app. The EAS commands accept a private key for update code signing.
- **Why it matters:** A leaked token or an agent publishing by mistake is a supply-chain incident on user devices.
- **Remedy:** Turn on update code signing for production. The private key stays outside the agent's reach. Production publish runs only in CI after an owner approval record.
- **AK-Core implication:** Add "publish a production update" to the list of owner-only actions (approval matrix). `guard-bash` blocks `eas update` against the production channel and `eas submit` outside CI.
- **Source:** S5 (signing flag); policy is the author's proposal. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-020 — Channel mix-ups and update experience
- **Problem:** A binary built with the wrong channel receives the wrong updates (preview code in production, or none at all). SDK 58 adds `updates.maxUpdatesToKeep` to limit stored updates. An update that blocks the splash screen while downloading makes the app feel slow.
- **Why it matters:** Wrong-channel builds are found only after store release. Fixing them needs a new store build.
- **Remedy:** The channel is set by the build profile and asserted in a test of the built artefact. Download in the background and apply on next start; show a "restart to update" prompt only for marked updates.
- **AK-Core implication:** Build verification step prints channel and runtime version from the artefact into the release record. An in-app "About" screen shows version, build, update ID and channel for support.
- **Source:** S1 (`maxUpdatesToKeep`); the rest is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

---

## C. Push notifications end to end

### RD-PLT-021 — Token lifecycle is a backend feature
- **Problem:** A device has an Expo push token (when the Expo service is used) or a native FCM or APNs token. Tokens change and die. A receipt with `DeviceNotRegistered` means stop sending; it arrives after an undefined delay and cannot be tested by uninstalling and sending straight away.
- **Why it matters:** A backend that never prunes tokens sends to dead devices, wastes quota and is rate limited. A backend that stores one token per user loses the second device.
- **Remedy:** Table per device: user, token, platform, app version, locale, last seen. Register on every launch and after sign-in. Unbind on sign-out. Prune on `DeviceNotRegistered` and after a period without contact.
- **AK-Core implication:** K11 gets a `push_devices` entity and a prune job. The mobile kernel module registers the token on launch and removes it on sign-out. An integration test covers register, rotate and prune.
- **Source:** S8, S10. **Confidence:** VERIFIED

### RD-PLT-022 — A ticket is not a delivery; receipts must be read
- **Problem:** The Expo service returns a ticket when it accepts a message. The receipt, available later, says whether the handoff to FCM or APNs worked. The documentation says to check receipts about 15 minutes after sending; receipts are deleted after 24 hours.
- **Why it matters:** A backend that stops at the ticket never learns about invalid credentials, oversize payloads or dead tokens.
- **Remedy:** A delayed job per batch reads receipts, records errors, prunes tokens and raises an alert on credential errors.
- **AK-Core implication:** BullMQ job `push.receipts` in K11 with a 15-minute delay, metrics per error code and an alert on `InvalidCredentials` and `MismatchSenderId`.
- **Source:** S8. **Confidence:** VERIFIED

### RD-PLT-023 — Push is a hint, not a record
- **Problem:** Expo states at-least-once delivery to the providers, and that a notification may reach Google or Apple "more than once or not at all". After handoff, the providers apply their own delivery policies.
- **Why it matters:** A product that tells the user something only by push loses messages. A product that acts on a push without de-duplication acts twice.
- **Remedy:** The in-app inbox is the source of truth. Each push carries a notification ID; the app de-duplicates and fetches the content after opening.
- **AK-Core implication:** Rule in the notification port: no push without a stored in-app notification (K12). Acceptance check for any feature using push: "works when the push never arrives".
- **Source:** S9. **Confidence:** VERIFIED

### RD-PLT-024 — Permission priming
- **Problem:** iOS shows the system permission prompt once. Android 13 and later also need a runtime permission. Asking at first launch gets a refusal that the app cannot reverse by itself.
- **Why it matters:** Opt-in rate decides whether push is useful at all for the product.
- **Remedy:** A pre-permission screen at the moment the user gains something (order placed, message expected). Ask the system only after a yes. A settings entry that explains how to turn it on later. Consider provisional (quiet) authorisation on iOS.
- **AK-Core implication:** The mobile UI kit ships a priming sheet component. PAGE-CATALOG already lists "push permission flows" for the mobile platform; make the priming state mandatory when K11 push is enabled.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-025 — Push credentials belong to the client; decide on the relay
- **Problem:** The APNs key belongs to the Apple team. Revoking it stops push for every app that uses it until a new key is uploaded. FCM needs a service-account key for the V1 interface. With the Expo push service, payloads pass through Expo's servers; with direct FCM and APNs, the backend must handle both providers itself.
- **Why it matters:** One APNs key shared across several apps is a single point of failure. A relay in another jurisdiction can be a privacy question for some clients.
- **Remedy:** One key set per client account. Default to the Expo service for speed, with payloads that contain no personal data, and keep a direct adapter for clients who need it.
- **AK-Core implication:** K11 mobile push port with two adapters (`expo`, `direct`). Credentials are listed in the client-owned accounts register (D-RD-056).
- **Source:** S8, S10. **Confidence:** VERIFIED

### RD-PLT-026 — Payload rules
- **Problem:** The total payload limit is 4096 bytes on both platforms. Since SDK 58 foreground notifications are shown by default. Text on a lock screen is visible to anyone near the device.
- **Why it matters:** Oversize payloads fail with `MessageTooBig`. Personal data in a push is a privacy leak that no later deletion can undo.
- **Remedy:** Payload = title, short neutral body, notification ID, deep link. No personal or financial detail. Decide foreground behaviour per notification type.
- **AK-Core implication:** The notification template schema (Zod) limits body length and rejects fields marked as PII in the data dictionary.
- **Source:** S8, S1. **Confidence:** VERIFIED

### RD-PLT-027 — Delivery on real phones, and what cannot be tested without them
- **Problem:** Remote push does not work in Expo Go. Some Android vendors stop background apps aggressively. iOS throttles silent pushes. Emulators and simulators do not reproduce any of this reliably.
- **Why it matters:** "Push works" tested on an emulator says little about a mid-range phone with battery saving on.
- **Remedy:** A real-device checklist per release: foreground, background, killed app, after reboot, with battery saver, tap opens the right screen. Measure delivery by "opened or fetched" events from the app, not by provider receipts.
- **AK-Core implication:** Agents can verify up to the provider receipt. The remaining steps are a human checklist in the release gate, with the evidence label `DEVICE-VERIFIED` (RD-PLT-046).
- **Source:** S3 (Expo Go limit); the rest is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

---

## D. Deep links

### RD-PLT-028 — Link files contain the client's identifiers
- **Problem:** iOS universal links need an `apple-app-site-association` file under `/.well-known/` with `<TEAM_ID>.<BUNDLE_ID>`. Android app links need `assetlinks.json` with the package name and the SHA-256 fingerprint of the signing certificate, plus `autoVerify: true` in the intent filter. The associated domain is written without the protocol.
- **Why it matters:** These files cannot be final until the client's Apple team and the store signing key exist. A wrong fingerprint (upload key instead of the store's app-signing key) silently turns app links into browser links.
- **Remedy:** Generate both files from project configuration. List every fingerprint: store signing key, upload key, debug key for test hosts. Serve them from the web app's origin.
- **AK-Core implication:** A generator writes both files into `apps/web` public assets from `project.config`. A CI check fetches them from each environment and validates the content against the configuration.
- **Source:** S14, S15. **Confidence:** VERIFIED

### RD-PLT-029 — Operational traps of link verification
- **Problem:** The association files must be served over HTTPS without redirects and with the right content type. Apple fetches them through its own delivery network and caches them, so changes are not immediate. Android verifies at install time.
- **Why it matters:** A link that opened the app in testing opens the browser in production, and the cause is invisible in the app.
- **Remedy:** Test on a real device after every domain or signing change. Keep the files identical across apex and `www`. Add Caddy rules that serve them without redirect or authentication.
- **AK-Core implication:** Caddy snippet in the delivery template for `/.well-known/*`. Real-device checklist item "universal link opens the app from Mail and Messages".
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-030 — A deep link is untrusted input
- **Problem:** Any app or web page can open a link into the app. Custom URL schemes can be registered by other apps, which matters for sign-in redirects.
- **Why it matters:** Links that trigger an action (pay, delete, accept invite) without a confirmation, or that carry tokens, are a known attack path.
- **Remedy:** Validate parameters with the same Zod schemas as API input. Links navigate; they never perform a state change without a confirmation screen. Sign-in redirects use verified HTTPS links and PKCE, not a custom scheme alone.
- **AK-Core implication:** The route layer of the mobile kernel has one parser per route. Security review checklist item for mobile: "no state change on link open".
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-031 — One route map for web and mobile
- **Problem:** Web and mobile grow different path schemes. A shared link then opens the wrong screen or a 404 on one platform. Install-then-open links (deferred deep links) need extra work or a provider.
- **Why it matters:** Sharing, email links and push all depend on one address working everywhere.
- **Remedy:** One path scheme defined once; each platform maps it to its screen or declares "web only". Unknown paths on mobile fall back to an in-app browser or the web.
- **AK-Core implication:** `PAGE-CATALOG.yaml` gets a canonical `path` per page and a per-platform flag. A generated test opens every path on web and mobile and expects the declared result.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

---

## E. Offline, sync and local storage

### RD-PLT-032 — Offline is a tier chosen per project
- **Problem:** "Works offline" can mean four different things: (0) online only with a clear offline state; (1) cached reads; (2) queued writes for selected actions; (3) full local database with two-way sync.
- **Why it matters:** Tier 3 changes the data model, the API and the test plan. Promising it casually in a proposal multiplies the cost.
- **Remedy:** Pick the tier in the SRS per feature. Default tier 1; tier 2 for actions marked idempotent; tier 3 only through the Offline-First Mobile pack.
- **AK-Core implication:** SRS template field "offline tier" per feature. The estimate model applies a multiplier for tiers 2 and 3. `DATA_FROZEN` cannot pass when a tier-3 feature has no conflict policy.
- **Source:** S70 (official local-first guide exists; not opened); tiering is the author's proposal. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-033 — Sync engines come and go
- **Problem:** SDK 58 removed libSQL support from `expo-sqlite` and deprecated the related plugin option. Other options in 2026 include a vendor sync service on top of SQLite, an observable local database library, and hand-written outbox sync.
- **Why it matters:** A product built on a sync path that the SDK later removes needs a data-layer rewrite.
- **Remedy:** Keep sync behind a port. Default: `expo-sqlite` plus an outbox and pull-by-cursor against the product's own API. Use a vendor engine only by ADR with an exit plan.
- **AK-Core implication:** The Offline-First Mobile pack defines `SyncPort` and ships the outbox adapter. Vendor adapters are optional and listed with their exit cost.
- **Source:** S1 (removal); options from S71, S72, S73 (not opened). **Confidence:** VERIFIED

### RD-PLT-034 — Conflict policy is a business decision per entity
- **Problem:** Two devices edit the same record offline. Last-write-wins by device clock loses data without anyone noticing.
- **Why it matters:** Silent loss in orders, stock or attendance is a business incident, not a technical detail.
- **Remedy:** Per entity: server wins, last write wins with server time, field-level merge, or manual resolution. Client-generated UUIDv7 identifiers and idempotency keys on every queued write. A visible `conflict` state (already in the page-state list).
- **AK-Core implication:** Data dictionary column "conflict policy" for every entity that is editable offline. Contract tests replay a queued write twice and expect one effect.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-035 — Three storage classes, three tools
- **Problem:** `expo-secure-store` is for small secrets: the platform can reject large values (some iOS releases refused values above about 2048 bytes). Structured data belongs in SQLite. Encryption of the database needs SQLCipher, which is a config plugin option and needs a new binary.
- **Why it matters:** Tokens in plain storage are readable on a compromised or backed-up device. Large objects in secure storage fail on some devices only.
- **Remedy:** Secrets in secure storage. Preferences in a key-value store. Data in SQLite. For sensitive profiles: SQLCipher with the key in secure storage.
- **AK-Core implication:** The mobile kernel exposes three storage services and a lint that forbids direct imports of storage libraries elsewhere. SQLCipher is a profile switch ("sensitive data on device") decided before the first store build.
- **Source:** S18, S19. **Confidence:** VERIFIED

### RD-PLT-036 — Secure storage survives where you do not expect, and vanishes where you do not expect
- **Problem:** On iOS, secure-store data persists across uninstall and reinstall (not guaranteed). On Android it does not. Data stored with `requireAuthentication` becomes unreadable when the user changes biometric settings. Device backups can copy app data unless excluded.
- **Why it matters:** A reinstalled iOS app can find an old user's token. An app that locks its refresh token behind biometrics signs the user out after adding a fingerprint, and must handle that without crashing.
- **Remedy:** On first launch after install, clear secure storage. Treat "secret unreadable" as "signed out". Wipe all local data on sign-out and account deletion. Exclude sensitive files from backup.
- **AK-Core implication:** Auth module tests: fresh-install wipe, unreadable secret, sign-out wipe. Privacy checklist item for device backups.
- **Source:** S18; backup point is the author's knowledge. **Confidence:** VERIFIED

---

## F. Authentication on mobile

### RD-PLT-037 — Passkeys on mobile depend on domain association and on young libraries
- **Problem:** Passkeys in a native app need the same domain association as universal links (`webcredentials` on iOS, the asset links file on Android), so they need the client's team ID and signing key. Expo has no first-party passkey module; the community libraries seen in search are below or just above their first major versions.
- **Why it matters:** K01 promises passkeys on Web, APP and Admin. On mobile this promise rests on a third-party native library and on client-account setup.
- **Remedy:** Treat mobile passkeys as a gated capability with a mandatory fallback (OTP or password). Test on real devices from both platforms; simulators lack real credential providers.
- **AK-Core implication:** K01 mobile adapter behind a `PasskeyPort`. Kernel status for mobile passkeys stays `IMPLEMENTED` (not `VERIFIED`) until a project verifies it on devices.
- **Source:** S14 (webcredentials), S74, S75 (not opened). **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-038 — Refresh-token rotation races on phones
- **Problem:** The spec requires rotating refresh tokens with reuse detection. On a phone, two requests refresh at once, or the app is killed after the server rotated but before the new token was saved.
- **Why it matters:** Reuse detection then signs out a legitimate user, usually on poor networks, and the bug is hard to reproduce.
- **Remedy:** One refresh at a time in the client (a mutex). A short server-side grace window in which the previous token still returns the same new pair. Write the new token before using it.
- **AK-Core implication:** K01 integration test "concurrent refresh" and "refresh response lost". The mobile API client ships the mutex.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-039 — Biometrics unlock a secret; they do not authenticate to the server
- **Problem:** A local biometric check that only flips a flag in JavaScript can be bypassed on a compromised device.
- **Why it matters:** "Face ID login" built that way protects nothing.
- **Remedy:** Bind the refresh token to the secure hardware by storing it with `requireAuthentication`. For sensitive actions use server-verified step-up (passkey or OTP). Note: this option does not work in Expo Go when biometrics are available.
- **AK-Core implication:** Mobile auth kernel offers "app lock" as an option that uses protected storage. Security checklist: no biometric decision made only in JavaScript.
- **Source:** S18; the rest is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-040 — Social sign-in through the system browser; attestation for high-risk products
- **Problem:** Sign-in inside an embedded web view exposes credentials to the app and is rejected by some identity providers. Sign in with Apple needs a capability on the Apple account. High-risk products (money, tickets) face modified apps and scripted clients.
- **Why it matters:** Wrong sign-in plumbing fails provider review or store review late in the project.
- **Remedy:** System browser session with PKCE. For high-risk profiles add device attestation (App Attest, Play Integrity) checked by the backend.
- **AK-Core implication:** K01 mobile uses the system browser only. Attestation is an optional adapter in the security profile "high-risk mobile".
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

---

## G. Background work, crashes, performance and size

### RD-PLT-041 — Background tasks run when the system decides
- **Problem:** `expo-background-task` uses `BGTaskScheduler` on iOS and `WorkManager` on Android. The minimum interval is 15 minutes and the default is 12 hours. On iOS short intervals are often ignored and tasks tend to run in system-chosen windows such as overnight. A task runs only with enough battery and a network. The API is not available on iOS simulators.
- **Why it matters:** A requirement such as "sync every 5 minutes in the background" or "send location every minute" cannot be met with this mechanism. It is also untestable without a physical iPhone.
- **Remedy:** Write requirements as "eventually, when the system allows". Sync on app open, on resume and on push. Anything time-critical is done by the server.
- **AK-Core implication:** SRS review checklist item: reject background timing guarantees on mobile. The Offline-First pack syncs on foreground events and treats background sync as a bonus.
- **Source:** S13. **Confidence:** VERIFIED

### RD-PLT-042 — Crash reports need symbol files for every build and every update
- **Problem:** JavaScript stack traces need the source map of the exact update. Android release builds are now shrunk by R8, so native traces need the mapping file. iOS needs debug symbols. Native crash symbolication does not work in Expo Go.
- **Why it matters:** Without the right files a crash report is a list of meaningless addresses, and the 24-hour watch after an update (RD-PLT-014) is blind.
- **Remedy:** The build and update pipelines upload source maps and mapping files keyed by build number and update ID. Crash reports carry both IDs.
- **AK-Core implication:** Release pipeline step "upload symbols" with a check that fails the release when the upload fails. Crash reporting sits behind the existing observability port so the vendor is replaceable.
- **Source:** S1 (R8 default), S3 (symbolication needs a development build); the rest is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-043 — Performance is measured on a cheap Android phone in release mode
- **Problem:** Development mode, emulators and flagship phones hide slow start-up, dropped frames in long lists and memory pressure.
- **Why it matters:** Most users of most products are on mid-range or low-end Android devices. The spec has web budgets (LCP, INP, CLS) but no mobile budgets.
- **Remedy:** Budgets per product (proposal to be confirmed by measurement, not by this report): cold start to interactive, JavaScript bundle size, frame rate while scrolling the heaviest list, memory after 10 minutes of use. Measure on one named reference device in release mode.
- **AK-Core implication:** Add a mobile performance budget table to Part 16/17 through a change request. The kernel sample app records a baseline on the reference device; products compare against it.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-044 — Size and platform minimums are release blockers
- **Problem:** Google Play requires native libraries to support 16 KB memory pages and a current target API level (the R&D record already notes Android API 36 from 2026-08-31). Targeting recent Android versions makes edge-to-edge layout mandatory. On iOS 27, `ScreenOrientation.lockAsync` "may have no effect while the app is resizable".
- **Why it matters:** One old native library without 16 KB support blocks every store upload. Layouts that ignore system bars or assume a fixed orientation break on current systems.
- **Remedy:** Check native libraries for page-size alignment in CI. Use safe-area insets everywhere. Design for resizable windows on tablets instead of locking orientation. Track download size per release.
- **AK-Core implication:** Store readiness checklist (QB-080) gains: 16 KB check, edge-to-edge screenshots with gesture and three-button navigation, download size against budget.
- **Source:** S1 (iOS 27 note), S52, S53, S54 (not opened). **Confidence:** PARTIALLY_VERIFIED

---

## H. Testing, and what agents can verify without devices

### RD-PLT-045 — Maestro runs in EAS Workflows, on simulators and emulators, and is marked alpha
- **Problem:** The Workflows syntax reference states that Maestro tests are in alpha. iOS flows run against a simulator build. Android flows need a runner with nested virtualisation. Sharding, retries and "retry only failed flows" are options.
- **Why it matters:** The default mobile end-to-end path of AK-Core (ADR-0017) depends on an alpha job type, and it never touches a real device.
- **Remedy:** Keep flows runnable locally and in a second place (a plain CI emulator or a device farm) so that the alpha job is not a single point of failure. Limit retries to 1 and report flaky flows instead of hiding them.
- **AK-Core implication:** `.maestro/` flows live in the app, independent of the runner. The CI template has two interchangeable jobs: EAS Workflows and a GitHub Actions emulator job.
- **Source:** S16, S17. **Confidence:** VERIFIED

### RD-PLT-046 — A verification matrix with honest evidence labels
- **Problem:** Agents run in Linux containers. They can run type checks, unit and component tests, Expo web with Playwright, a bundle export and, where the runner allows virtualisation, an Android emulator. They cannot verify: real push delivery, biometrics, camera, in-app purchases, background tasks on iOS, universal-link verification, vendor battery behaviour, real performance, or screen-reader use.
- **Why it matters:** "Done" from an agent on mobile usually means "works in a browser". Without a label the owner cannot tell.
- **Remedy:** Four evidence levels: `WEB-PROXY-VERIFIED`, `EMULATOR-VERIFIED`, `DEVICE-VERIFIED`, `STORE-BUILD-VERIFIED`. Each acceptance criterion states the minimum level it needs.
- **AK-Core implication:** Extend the evidence schema with a `platformEvidenceLevel` field. The release gate lists criteria whose required level was not reached.
- **Source:** S13 (no background tasks on iOS simulators), S3 (no remote push in Expo Go); the matrix is the author's proposal. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-047 — iOS simulator builds do not need the Apple account
- **Problem:** D-RD-062 leaves iOS unverified in AK-Core itself. The official end-to-end tutorial builds iOS with `"simulator": true` inside a profile marked `withoutCredentials`, and runs Maestro against that build on a hosted macOS runner.
- **Why it matters:** A simulator build exercises the iOS native project, the config plugins, native navigation and layout. That closes a large part of the gap without owning an Apple Developer membership. It does not cover signing, push, purchases or store submission.
- **Remedy:** Add an iOS simulator build and a Maestro smoke flow to kernel verification. Keep signed builds on the client account.
- **AK-Core implication:** Candidate change to CR-RD-06: kernel status may read `VERIFIED (Android, Expo web, iOS simulator)`. Needs an owner decision because hosted macOS minutes cost money (Q3).
- **Source:** S17; that no Apple account is needed for simulator builds is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-048 — Real devices at the release gate, device farm by need
- **Problem:** Emulators miss vendor-specific behaviour, real network conditions and hardware features. Device farms (a Maestro cloud service is integrated with EAS; others exist) cost money per minute or per device.
- **Why it matters:** The first one-star reviews usually come from a device class nobody tested.
- **Remedy:** Minimum for every release: a written checklist on one low-end Android phone and one iPhone. Device farm only for products with a wide device audience or hardware features.
- **AK-Core implication:** `docs/mobile/DEVICE-CHECKLIST.md` template (install, sign-in, push, deep link, offline, purchase, update, accessibility spot check). The release gate needs the signed checklist as evidence.
- **Source:** S69 (not opened); the rest is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-049 — One end-to-end tool: Maestro
- **Problem:** The spec names "Maestro or Detox" in one place and Maestro in the ADR. Practitioner posts from 2026 describe moving from Detox to Maestro to reduce flakiness and run time; the Maestro vendor publishes the same claim.
- **Why it matters:** Two tools mean two sets of flows and two sets of failures for a solo engineer.
- **Remedy:** Maestro only. Stable `testID` values on every interactive element, generated from the same names as accessibility labels where possible.
- **AK-Core implication:** Resolve CONFLICT-PLT-02 in favour of Maestro. Lint rule in the mobile UI kit: interactive components require `testID` and an accessibility label.
- **Source:** S67, S68 (not opened; one is a vendor source). **Confidence:** PARTIALLY_VERIFIED

---

## I. Accessibility and right-to-left on mobile

### RD-PLT-050 — Mobile accessibility needs a manual pass
- **Problem:** There is no automated checker for React Native with the coverage that axe gives on the web. Typical defects: unlabeled icon buttons, wrong roles, touch targets below 44 pt or 48 dp, text clipped at large font sizes, focus order that jumps, custom gestures without an alternative.
- **Why it matters:** The owner chose "AA plus two stricter rules" as the default level. On mobile that level cannot be shown by a tool alone.
- **Remedy:** Static lint for accessibility props; component tests that assert role and label; a manual pass with TalkBack and VoiceOver on the key journeys; screenshots at 200% font scale. Never disable font scaling globally.
- **AK-Core implication:** Mobile UI kit components require label and role at type level. The device checklist has a screen-reader section. Evidence level for accessibility criteria is `DEVICE-VERIFIED`.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-051 — Right-to-left on React Native is decided at launch
- **Problem:** Layout direction is set natively when the app starts. Changing language between a left-to-right and a right-to-left language at run time needs a reload or restart. Styles written with `left` and `right` do not flip; `start` and `end` do. Directional icons, swipe gestures, charts and sliders need explicit mirroring. Numbers, addresses and code stay left-to-right inside right-to-left text.
- **Why it matters:** An app built left-to-right first and "flipped later" has defects on every screen. A practitioner post describes the restart requirement as a recurring complaint.
- **Remedy:** Logical style properties only, enforced by lint. Screenshot tests of every screen in both directions. A language switch that reloads the app cleanly and says so.
- **AK-Core implication:** Lint in `libs/kernel/mobile`: forbid `left`, `right`, `marginLeft`, `paddingRight` and similar in styles. Maestro flows run once per direction. The token pipeline already serves both directions on web; the Expo theme must expose the same logical names.
- **Source:** S78, S79 (not opened); details are the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

---

## J. In-app purchases and payments engineering

### RD-PLT-052 — Purchases need native code, a port and a server-side source of truth
- **Problem:** The official guide lists two libraries: a vendor-backed one tied to a subscription service, and an open one that follows a shared purchase specification. Both need a development build. When store purchase is required instead of a card payment is a store rule (RD-R18).
- **Why it matters:** A product that sells on web through a payment provider and in the app through the stores has two payment systems and one set of entitlements. If the app decides entitlements by itself, they can be faked.
- **Remedy:** `BillingPort` with adapters: web provider, App Store, Google Play. Entitlements live on the server and are updated by store server notifications and webhooks. The app only displays them.
- **AK-Core implication:** The Subscriptions & Billing pack owns one `entitlements` table fed by all adapters. The library choice is an ADR per product (Q13).
- **Source:** S20. **Confidence:** VERIFIED

### RD-PLT-053 — Purchase flows are a state machine that agents cannot test
- **Problem:** Real behaviour includes: pending purchases, restore on a new device, refunds, billing retry and grace periods, upgrades and downgrades, price changes, cancelled renewals, family sharing. Testing needs store sandbox accounts, which belong to the client's accounts.
- **Why it matters:** Each missed state is either lost revenue or a user who paid and has no access.
- **Remedy:** Model the states explicitly and unit-test the server state machine with recorded store notifications. Run the sandbox matrix by hand before release.
- **AK-Core implication:** The billing pack ships fixture notifications and a state-machine test suite. The device checklist has a purchases section; evidence level `DEVICE-VERIFIED` on both platforms.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

---

## K. Signing, provisioning and CI when the accounts belong to the client

### RD-PLT-054 — Access model: a team API key, never the client's password
- **Problem:** EAS CLI can log in to an Apple account only with e-mail and password, and cannot log in to federated (company single sign-on) Apple accounts at all. The documented alternative is a team App Store Connect API key with Admin access, passed to the build.
- **Why it matters:** Asking a client for their Apple password and second-factor codes is a security and trust problem, and it does not work for many company accounts.
- **Remedy:** The client enrols as an organisation, invites the owner with a suitable role and creates a team API key. The key is stored as a secret in the build service. No personal Apple credentials are shared.
- **AK-Core implication:** "Client accounts" checklist in the proposal and kick-off templates, with the exact roles and keys to request. The secrets register lists the key, its role and its rotation date.
- **Source:** S11; Apple's role list S77 (not opened). **Confidence:** VERIFIED

### RD-PLT-055 — The first credential setup is an interactive human step
- **Problem:** Non-interactive builds use stored credentials and do not validate the distribution certificate. They fail when no credentials are stored, or when the provisioning profile is invalid and no API key is available. Non-interactive submission fails when the app has no assigned API key, and it needs `ascAppId`.
- **Why it matters:** An unattended agent run cannot create the first iOS credentials. If this is discovered during release week, the release slips.
- **Remedy:** Plan "set up iOS credentials" as an owner task right after the client account exists. After that, builds and submissions run non-interactively in CI.
- **AK-Core implication:** Project plan template: owner task `IOS-CREDENTIALS` before the first mobile build task. Agents mark iOS build tasks `BLOCKED (owner step)` instead of retrying.
- **Source:** S11, S12. **Confidence:** VERIFIED

### RD-PLT-056 — Account lead times start at contract signing
- **Problem:** Organisation enrolment with Apple needs a legal entity check and can take days to weeks. Paid apps and purchases need signed agreements and tax and bank details. Google Play has its own identity checks and, for some new account types, a mandatory closed test period before production.
- **Why it matters:** The code can be ready weeks before the client is able to publish.
- **Remedy:** Give the client a prerequisites list with the proposal: accounts to open, roles to grant, agreements to sign, a test device list. Track each item with a date.
- **AK-Core implication:** Proposal annex "store prerequisites" and a tracker in the project's `ai/` state. `FRONTEND_PLAN` for a mobile project shows open prerequisites as a risk.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-057 — Custody, expiry and handover of signing material
- **Problem:** Distribution certificates and provisioning profiles expire. An APNs key revoked by mistake stops push in every app that uses it. Android upload keys and service-account keys sit in the build service. Developer forum threads show agencies asking how to manage certificates for client-owned apps.
- **Why it matters:** A year after delivery, an expired certificate blocks an urgent fix, and nobody remembers who holds what.
- **Remedy:** A register per project: each credential, where it lives, who can rotate it, expiry date. A handover checklist that transfers build-service ownership and removes the owner's access when the engagement ends.
- **AK-Core implication:** `docs/ops/SIGNING-REGISTER.md` template and a calendar reminder generator for expiry dates. Offboarding runbook in the delivery phase.
- **Source:** S8 (APNs key revocation), S76 (not opened). **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-058 — Public variables are public
- **Problem:** Variables with the public prefix are compiled into the JavaScript bundle. Anyone can read them from the installed app. The same is true for anything in an over-the-air update.
- **Why it matters:** API secrets, private keys or admin tokens placed there are published to every user.
- **Remedy:** Only public values in the app: API base address, public keys, flags. Everything else stays on the server.
- **AK-Core implication:** A CI scan of the exported bundle for secret patterns (the same rules as the repository secret scan). The mobile environment schema (Zod) lists the allowed public keys.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

---

## L. Desktop: Electron, Tauri 2, installed web app, Flutter or native

Summary table. Cells marked (V) rest on an opened source; others are the author's knowledge.

| Criterion | Electron | Tauri 2 | Installed web app (PWA) | Flutter or native |
|---|---|---|---|---|
| Reuse of the Angular app | Full | Full | Full | None (new UI code base) |
| Rendering engine | Bundled Chromium, same on every OS | System web view: WebView2, WKWebView, WebKitGTK (V) | The user's browser engine | Own renderer or native widgets |
| Installer size (one sample) | 244 MiB (V) | 8.6 MiB (V) | None | Not measured |
| Memory, 6 windows (one sample) | about 409 MB (V) | about 172 MB (V) | Browser-dependent | Not measured |
| Native-side language | TypeScript (Node) | Rust | None | Dart, Swift, C# |
| Security defaults | Context isolation and sandbox on by default; integrity fuses off by default (V) | Capability files per window; all registered commands allowed unless restricted (V) | Browser sandbox | Platform default |
| Auto-update | Built-in module or builder library; macOS needs a signed app (V) | Updater plugin with mandatory signatures (V) | Service worker | Store or own |
| Stores | Mac App Store build disables auto-update and crash reporter (V); Windows packaging guide exists (V) | App Store needs the sandbox entitlement (V) | Microsoft Store accepts packaged web apps | Yes |
| Tray, global shortcuts, native menus, full file access | Yes | Yes | Limited or none | Yes |
| Upkeep | Follow major versions: only the latest three are supported (V) | Follow Tauri and Rust; version 3 is in alpha with a changed runtime model (V) | Lowest | Highest |

### RD-PLT-059 — Size and memory: the gap is real, the numbers are one sample
- **Problem:** One vendor measured a minimal app on one MacBook, one run: Tauri 8.6 MiB against Electron 244 MiB on disk; about 172 MB against about 409 MB of memory with six windows; first build 81 seconds against 16 seconds. Start-up difference was small.
- **Why it matters:** Download size and memory matter for consumer tools and for low-end office machines. For a business application used all day, they often matter less than consistent rendering.
- **Remedy:** Measure the real Angular app in the spike. Do not decide from a hello-world sample.
- **AK-Core implication:** Spike acceptance record includes installer size, idle memory, memory after a fixed task script and cold start on one Windows and one macOS reference machine.
- **Source:** S26 (2025-07-07, older than preferred); a 2026 decision matrix S81 and a six-month report S65 were listed in search but not opened. **Confidence:** VERIFIED

### RD-PLT-060 — Rendering consistency is the main argument for a bundled engine
- **Problem:** Tauri renders with WebKit on macOS and Linux and with WebView2 on Windows. A known open-source coding tool moved its desktop app from Tauri to Electron and gave these reasons: WebKit "performs worse than Chromium" and renders styles slightly differently, start-up of its bundled command-line process was slow and sometimes failed, and the team wanted its server logic in Node. Another 2026 post is titled "I was wrong about Electron".
- **Why it matters:** AK-Core's design gates (visual regression, accessibility, performance) run in Chromium through Playwright. With a bundled Chromium, what passed the gate is what ships. With system web views, the gate proves one of three engines.
- **Remedy:** If a system web view is used, add WebKit to every design and regression gate and accept a narrower CSS feature set. Otherwise bundle Chromium.
- **AK-Core implication:** Design QA matrix gains an `engine` dimension that depends on the desktop decision. AK Default declares the oldest supported engine per platform.
- **Source:** S27 (opened; posted 19 April, year not shown), S64 (not opened). **Confidence:** VERIFIED

### RD-PLT-061 — Tauri is in a transition
- **Problem:** A first alpha of Tauri 3 was published about three months before this report. In it, the web view runtime is chosen at build time through runtime crates, one of which embeds Chromium (CEF). Runtime APIs moved, features moved to runtime crates, re-exports were removed and the minimum Rust version is 1.95. No timeline or stability statement is given. The 2.x line continues to receive releases.
- **Why it matters:** Adopting Tauri 2 now means a major migration later; adopting the alpha means building on an unstable base. The Chromium runtime could remove the rendering argument against Tauri, but it is not stable today.
- **Remedy:** If Tauri is chosen, stay on stable 2.x and keep native code small. Re-evaluate when version 3 is stable.
- **AK-Core implication:** The desktop ADR records a review trigger: "Tauri 3 stable with a Chromium runtime". No alpha versions in any AK-Core pack.
- **Source:** S28 (release notes via an aggregator; original release page not opened), S66 (not opened). **Confidence:** VERIFIED

### RD-PLT-062 — The native-side language decides who can maintain the shell
- **Problem:** In Electron, native-side code is TypeScript in a Node process. In Tauri it is Rust; logic kept in TypeScript must run in the web view or in a separate side process. The team that moved away observed that Tauri's speed advantage "depends on app logic written in Rust", and their logic was in TypeScript.
- **Why it matters:** AK-Core is a TypeScript stack with one human reviewer. A Rust shell adds a second language to review, test, audit and keep secure. Agents can write Rust, but writer ≠ reviewer still needs a competent reviewer.
- **Remedy:** Keep the shell thin in either case: window, menu, tray, updater, file dialogs, secure storage, deep links. Business logic stays in the Angular app and the backend.
- **AK-Core implication:** Desktop pack rule: native-side code only for the listed shell duties, each exposed through a typed, Zod-validated bridge contract ("strict IPC contracts" in the current spec text).
- **Source:** S27, S26. **Confidence:** VERIFIED

### RD-PLT-063 — Electron is safe only when hardened on purpose
- **Problem:** Context isolation (since version 12) and the renderer sandbox (since version 20) are on by default. Integrity validation of the application archive is off by default and must be enabled with fuses, together with "only load the app from the archive". The security guide asks to validate the sender of every IPC message by origin and never to disable web security.
- **Why it matters:** In a desktop shell, a cross-site scripting bug plus a loose bridge becomes code execution on the user's machine. An unprotected archive can be modified on disk after installation.
- **Remedy:** A fixed hardening profile: fuses set at build time, no Node integration in renderers, one preload script exposing a minimal typed interface, sender validation, strict content security policy, navigation and new-window handlers that deny by default, only local content loaded.
- **AK-Core implication:** If Electron is chosen: the generator writes the hardened main process and fuse configuration; a test launches the packaged app and asserts each setting; `independent-reviewer` is mandatory for any change to the bridge (high-risk change class).
- **Source:** S35, S36, S40, S42. **Confidence:** VERIFIED

### RD-PLT-064 — Tauri's permission model is strong, but its default is open for your own commands
- **Problem:** Tauri grants plugin permissions to windows through capability files and can scope file access to paths. The documentation also states that by default all registered application commands are allowed for all windows and web views unless the build manifest restricts them. An isolation pattern exists to filter messages before they reach the native side.
- **Why it matters:** A team that assumes "deny by default" for its own commands exposes every command to every window, including any window that loads remote content.
- **Remedy:** Restrict commands in the build manifest, one capability file per window, file scopes limited to application folders, no remote content in windows that hold capabilities.
- **AK-Core implication:** If Tauri is chosen: the generator writes the restricted manifest and capability files; a test parses them and fails on wildcard scopes.
- **Source:** S33, S34. **Confidence:** VERIFIED

### RD-PLT-065 — Electron upkeep: follow the supported majors
- **Problem:** Only the latest three stable major versions are supported, and only the latest minor of each. The oldest supported line receives security fixes only.
- **Why it matters:** The shell contains a browser engine. Falling out of the supported window means shipping known browser vulnerabilities to users.
- **Remedy:** Upgrade the major on a schedule (proposal: never more than one major behind). Automated dependency pull requests plus a packaged-app smoke test make this a small routine task.
- **AK-Core implication:** Dependency policy entry for the desktop shell with a maximum age. The kernel desktop smoke suite (launch, sign-in, update check, quit) runs on every shell upgrade.
- **Source:** S41. **Confidence:** VERIFIED

### RD-PLT-066 — Auto-update mechanics differ; signing is required in both
- **Problem:** Tauri's updater requires a signature for every artefact and reads a JSON manifest that is validated as a whole before the version is compared: one broken platform entry breaks updates for all. Electron's built-in updater on macOS needs a signed app; its documentation describes resumable downloads, optional SHA-256 and size checks and delta patches. Store builds do not self-update.
- **Why it matters:** An update feed is the most privileged channel into user machines. A malformed feed or a lost signing key stops all updates.
- **Remedy:** Generate the feed in CI and validate it against a schema before publishing. Keep the update signing key offline or in a managed secret store, with a documented rotation path. Test the update from the previous release to the new one before publishing.
- **AK-Core implication:** Desktop release pipeline: build → sign → notarise → feed validation → "update from N-1" test on both systems → publish. Publishing a production desktop update is an owner-only action, like mobile (RD-PLT-019).
- **Source:** S29, S37. **Confidence:** VERIFIED

### RD-PLT-067 — Desktop rollback is "publish a higher version", so plan staged rollout yourself
- **Problem:** Desktop updaters move forward by version number. There is no automatic rollback after a bad update. Percentage rollouts must come from the update server or from the builder library. A security consultancy published guidance on building a safe Electron updater in February 2026; a practitioner post covers lessons from 25 releases.
- **Why it matters:** A broken desktop release stays installed until users receive a fixed, higher version. If the broken version cannot start, the updater inside it cannot run either.
- **Remedy:** Staged rollout (proposal: internal → 10% → 100%). Keep every installer downloadable. Pull a bad release by repointing the feed to the last good version, then publish a fix with a higher number. Run the update check in the native-side process before the web content loads, so that a broken front end can still be replaced.
- **AK-Core implication:** Desktop pack runbook "bad release", plus a rollback drill as release-gate evidence. The updater check lives in the shell, not in Angular code.
- **Source:** S58, S59 (not opened); practice is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-068 — macOS distribution needs an Apple membership too
- **Problem:** A macOS app distributed outside the store must be signed with a developer identity certificate and notarised by Apple, or the system blocks it. Several Electron APIs (secure storage, login items, auto-update) misbehave in unsigned or ad-hoc signed builds. Signing and notarising need a macOS runner and an Apple Developer Program membership.
- **Why it matters:** The owner's rule "iOS builds only on the client's Apple account" has a twin: signed macOS builds also need an Apple account. AK-Core itself cannot ship or fully test a signed macOS build without one.
- **Remedy:** Decide whether the client-account rule covers macOS (Q2). In AK-Core, verify unsigned macOS builds on hosted macOS runners and mark signing as `NOT RUN`.
- **AK-Core implication:** Desktop kernel status: `VERIFIED (Windows, macOS unsigned)`. The project prerequisites list (RD-PLT-056) includes the developer identity certificate for desktop projects.
- **Source:** S38 (unsigned behaviour, updater needs signing); notarisation details are the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-069 — Windows signing in 2026: no certificate buys instant trust
- **Problem:** Microsoft's page (updated 2026-11-10) states: extended-validation certificates no longer bypass SmartScreen (removed in 2024); organisation-validated certificates cost about 150 to 300 USD a year and their keys must be on a hardware module since June 2023; Azure Artifact Signing costs about 9.99 USD a month, needs no hardware token, integrates with CI, and also gives no instant trust. Reputation builds over consecutive releases signed with the same identity. Unsigned or self-signed files get a strong block.
- **Why it matters:** The first users of a new directly distributed Windows app will see a warning whatever is paid. Clients must be told in advance. A changed signing identity resets reputation.
- **Remedy:** Sign every release with one stable publisher identity from the first beta. Prefer the store route when a warning-free first install matters (RD-PLT-071).
- **AK-Core implication:** Desktop release checklist: publisher identity fixed in the project record; "first-install warning expected" noted in the client handover document for direct distribution.
- **Source:** S43 (2026-11-10); S60, S61, S62, S63 (not opened). **Confidence:** VERIFIED

### RD-PLT-070 — The cheap Windows signing service is limited by country
- **Problem:** Azure Artifact Signing is available to organisations in the USA, Canada, the EU and the UK, and to individuals in the USA and Canada only. Everyone else is pointed to an organisation-validated certificate.
- **Why it matters:** AK-Core is market-neutral. A template that assumes one signing service fails for a client or an owner outside those regions. The publisher name shown to users should be the client's legal entity, which again makes signing a client-owned asset.
- **Remedy:** A signing port with three adapters: managed cloud signing, certificate on a cloud hardware module, store signing. Choose per project by the client's country and distribution route.
- **AK-Core implication:** Desktop profile question at project start: "publisher legal entity and country". The CI template takes the signing command as a parameter (Tauri exposes a `signCommand`; Electron tooling has an equivalent hook).
- **Source:** S43, S30. **Confidence:** VERIFIED

### RD-PLT-071 — Store builds are a second flavour, not a checkbox
- **Problem:** Microsoft Store with MSIX: free signing by Microsoft and no SmartScreen warning. Store with an MSI or EXE installer: the publisher must sign with a trusted certificate. Mac App Store: the app must run in the App Sandbox; Electron's store build disables its auto-updater and crash reporter and changes some behaviours; Tauri needs the sandbox entitlement and "must work when running in an App Sandbox context".
- **Why it matters:** A store build has different update, crash-reporting and file-access behaviour. Supporting both store and direct distribution doubles the release test matrix.
- **Remedy:** Choose one primary route per system per product. Proposal: Microsoft Store (MSIX) on Windows for a warning-free install; direct, notarised download on macOS unless the client needs the store.
- **AK-Core implication:** Desktop profile field `distribution: { windows: store|direct, macos: direct|store }`. The generator emits only the chosen flavour; adding the second is a change request.
- **Source:** S39, S43, S34. **Confidence:** VERIFIED

### RD-PLT-072 — System web views drift with the operating system
- **Problem:** With Tauri, the web engine version is whatever the user's system has. On Windows the installer can require a minimum WebView2 version and start the bootstrapper. On macOS the WebKit version follows the operating-system version, so an old macOS means an old engine.
- **Why it matters:** Modern CSS used by a premium design system may be missing on a two-year-old macOS. The defect appears only on customers' machines.
- **Remedy:** Declare minimum operating-system versions per product and test the oldest one. Set the minimum WebView2 version explicitly.
- **AK-Core implication:** If Tauri is chosen: AK Default publishes a "feature floor" (CSS and JavaScript features it needs) and the desktop profile maps it to minimum system versions.
- **Source:** S31, S32; the macOS point is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-073 — Installed web app on desktop: the cheapest option with hard edges
- **Problem:** Chromium browsers on Windows and macOS install a web app with its own window, and offer file handling through pickers, protocol handling, badges and window-controls overlay. Safari on macOS can add a site to the Dock. There is no tray icon, no global shortcut, no unrestricted file access and no control over the engine. Storage quotas are large (Chromium up to 60% of disk; Safari about 60% per origin for browser and Dock apps) but storage is best-effort unless persistence is granted.
- **Why it matters:** For a line-of-business application that needs a window, notifications and offline reads, this may be enough and costs almost nothing. For "separate macOS and Windows designs" with native menus and window chrome, it cannot deliver the brief.
- **Remedy:** Offer the installed web app as tier 0 in every web project (K15 already includes it). Move to a shell only when a listed capability is required: tray, global shortcuts, native menus, deep file access, auto-start, custom window chrome, offline-first data.
- **AK-Core implication:** Desktop decision checklist in the SRS template with those capabilities as yes/no questions. "No" to all means K15 only and no Desktop pack.
- **Source:** S45 (quotas); capabilities are the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-074 — Installed web app on iOS and Android in 2026
- **Problem:** iOS and iPadOS: since version 26 every site added to the Home Screen opens as a web app by default. Web push (since 16.4), badging and declarative web push (18.4) work only for installed apps. Not supported: install prompt events, background sync, periodic sync, background fetch, share target, protocol handlers, public file-system access, Bluetooth, NFC. Links cannot open an installed web app; only a push can. Storage is not shared with the browser. Android with Chrome supports install prompts, full web push and packaging for the store.
- **Why it matters:** On iOS a web app can replace a native app only for simple, online-first use. Installation still depends on the user finding "Add to Home Screen".
- **Remedy:** Use the installed web app on phones as a fallback or a first release, not as the plan for a product that needs background work, deep links into the app, or purchases.
- **AK-Core implication:** K15 documentation states the iOS limits. The proposal template never offers "PWA instead of a mobile app" without the limits table.
- **Source:** S44 (2026-10-13); developer forum thread S80 (not opened); the Android sentence is the author's knowledge. **Confidence:** VERIFIED

### RD-PLT-075 — Browser storage can be evicted
- **Problem:** Under storage pressure browsers delete best-effort data, least recently used origin first, all data of the origin at once. Safari also deletes script-created data of an origin with no user interaction in the last seven days of browser use when tracking prevention is on. Persistence is granted automatically or denied by Chromium and Safari, without a prompt.
- **Why it matters:** Offline drafts or queued writes kept only in the browser can vanish. Whether the seven-day rule applies to an installed web app was not stated on the page that was opened.
- **Remedy:** Call `navigator.storage.persist()` and record the result. Treat local data as a cache; sync queued writes as early as possible; warn the user while unsynced writes exist.
- **AK-Core implication:** K15 offline rule: no feature may hold the only copy of user data in browser storage for longer than a session without a visible "not yet saved to server" state.
- **Source:** S45 (2026-01-05). **Confidence:** VERIFIED

### RD-PLT-076 — Angular service worker updates can strand clients
- **Problem:** Angular documents an "unrecoverable" state when the worker cannot serve a cached asset; the client must reload. Activating an update without a reload can break the app because lazy-loaded file names change between versions. To remove a service worker, a safety worker must be served at the old worker address, in practice forever.
- **Why it matters:** These are the web equivalents of a broken over-the-air update: users stuck on a half-old version with no way out except clearing site data.
- **Remedy:** Handle the unrecoverable event with a forced reload. Update by reload, at a safe moment. Keep the worker address stable for the life of the product.
- **AK-Core implication:** K15 ships an `UpdateService` with these behaviours and a Playwright test "old shell, new chunks". The delivery runbook records the worker address as permanent.
- **Source:** S23, S24, S25. **Confidence:** VERIFIED

### RD-PLT-077 — Flutter or native desktop means a second front end
- **Problem:** Flutter, Swift or .NET desktop clients cannot reuse the Angular app. Every page is built and maintained twice.
- **Why it matters:** For a solo engineer this doubles front-end cost for one platform. It is justified only by heavy operating-system integration that a web shell cannot do.
- **Remedy:** Not a default. Allow by ADR for a specific product need, with its own estimate.
- **AK-Core implication:** Listed as "alternative, not supported in the Golden Path" in the desktop ADR.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-078 — Separate macOS and Windows designs in one code base
- **Problem:** The owner decided that each desktop system gets its own design. Built naively, that becomes two Angular applications. The differences that users notice are concentrated: window chrome and control position, menu location (system menu bar on macOS, in-window on Windows), settings location and shortcut, dialog button order, fonts, scrollbars, context menus, tray behaviour, and what closing the last window does.
- **Why it matters:** Two applications double the work and drift apart. One application with scattered `if (mac)` checks becomes unmaintainable.
- **Remedy:** Three layers: (1) shared feature pages and logic; (2) one shell library per system (title bar, navigation frame, menus, dialogs, shortcuts); (3) a platform layer in the design tokens. The shell sets a platform attribute before first paint. Page variants exist only where the page catalogue marks a page as different per system.
- **AK-Core implication:** Nx libraries `desktop/shell-macos`, `desktop/shell-windows`, `desktop/feature-*`; module-boundary rule: features never import a shell. AK Default gains `platform.macos` and `platform.windows` token sets. PAGE-CATALOG gets two desktop platforms with a `sharedWith` field so that shared pages are designed once per system but built once.
- **Source:** Owner decision; structure is the author's proposal. **Confidence:** UNVERIFIED

### RD-PLT-079 — Desktop keyboard conventions and accessibility
- **Problem:** Each system has its own shortcut modifier (Command or Control), standard shortcuts (settings, quit, close, find, preferences), access keys on Windows, and focus-movement rules. Screen readers differ: VoiceOver on macOS; Narrator and NVDA on Windows. Windows contrast themes are exposed to web content as forced colours. A custom-drawn title bar can lose the accessibility of the native window buttons.
- **Why it matters:** A web app in a window that ignores these conventions feels foreign to desktop users, and fails accessibility for the people who depend on the keyboard.
- **Remedy:** One shortcut map with a column per system, rendered in menus and in a shortcut help dialog. Keep native window controls (overlay mode) instead of drawing them. Test with one screen reader per system and with a Windows contrast theme.
- **AK-Core implication:** `shortcuts.yaml` per product, consumed by both shells and by the documentation. Desktop accessibility checklist per system in the release gate; evidence level `DEVICE-VERIFIED`.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-080 — What agents can verify for desktop
- **Problem:** A Linux container can build the Angular app, run it in Chromium, and launch a Chromium-based shell under a virtual display. It cannot run macOS or Windows window chrome, system menus, tray, installers, signing, notarisation or store packaging. With a system-web-view shell, the Linux engine also differs from both target systems.
- **Why it matters:** For the desktop client, most platform-specific risk sits exactly where agents are blind.
- **Remedy:** Hosted macOS and Windows runners for packaging and a smoke suite on every release candidate. Linux for everything else on every commit. Signing only in protected CI jobs.
- **AK-Core implication:** CI template with three jobs (Linux always; Windows and macOS on release branches). Evidence levels from RD-PLT-046 apply, with `OS-RUNNER-VERIFIED` for hosted runners.
- **Source:** Author's knowledge; tool support for shell automation was not checked. **Confidence:** UNVERIFIED

### RD-PLT-081 — Common desktop failures
- **Problem:** Failures reported again and again: updates that never arrive behind company proxies or TLS inspection; antivirus flagging new or unsigned binaries; per-machine installs that need administrator rights the user does not have; two running instances corrupting local data; protocol links registered to an old install; local data folders not migrated; keychain prompts after each update of an inconsistently signed macOS app; a first-run warning on Windows (RD-PLT-069).
- **Why it matters:** These reach the client's help desk, not the developer, and each looks like "the app is broken".
- **Remedy:** Per-user install by default. Single-instance lock. Updater honours the system proxy and logs failures to the backend. Consistent signing identity. A diagnostics screen (version, update status, log export).
- **AK-Core implication:** Desktop shell template includes single-instance lock, diagnostics screen and updater telemetry. Client handover document has an "IT department" page: proxy needs, install mode, signing identity.
- **Source:** S38 (keychain prompt after updates without a consistent signature); the rest is the author's knowledge. **Confidence:** PARTIALLY_VERIFIED

---

## M. Shared concerns across web, mobile and desktop

### RD-PLT-082 — Share contracts and pure logic; do not share user interface
- **Problem:** Angular and React Native cannot share components. They can share plain TypeScript: Zod contracts, the generated API client, domain rules (money, dates, validation), error codes, message catalogues, analytics event schemas and token outputs. The Nx Expo plugin supports Expo 53 and later and expects `package.json` and `metro.config.js` in the app folder; Nx enforces boundaries through tags.
- **Why it matters:** A shared library that imports Angular, React, the DOM or Node breaks one of the consumers, usually discovered at bundle time.
- **Remedy:** Tag libraries `platform:shared|web|mobile|desktop`. Shared libraries are framework-free and environment-free. A boundary rule makes any other import a lint error. Each shared library is compiled and tested under both bundlers in CI.
- **AK-Core implication:** Workspace generator creates the tags and `depConstraints`. A "shared library" generator adds a test target that imports the library from a minimal Metro bundle and a minimal Angular build.
- **Source:** S21, S22. **Confidence:** VERIFIED

### RD-PLT-083 — Two user-interface stacks is the standing cost of the Golden Path
- **Problem:** Web, admin and desktop use Angular with AK Default components. Mobile uses a separate Expo UI kit. Only tokens and contracts are common. Every new component, state and accessibility fix exists twice.
- **Why it matters:** Parity between the two kits decays unless it is measured. This is also the main reason mobile estimates are not "web plus 20%".
- **Remedy:** One component inventory with a column per kit and a status. Estimate mobile screens on their own. Keep the mobile kit deliberately smaller than the web kit.
- **AK-Core implication:** `design/ak-default/` inventory gains a `mobile` column. The estimate model has separate rates for web and mobile pages.
- **Source:** Author's reasoning from the spec structure. **Confidence:** UNVERIFIED

### RD-PLT-084 — Feature parity is a declared matrix
- **Problem:** Without a rule, each platform implements what was convenient. Clients then discover that an action exists on web but not in the app.
- **Why it matters:** Undeclared gaps turn into disputes about scope at acceptance.
- **Remedy:** Every feature in the PRD declares `full`, `read-only` or `none` per platform, with the web as reference. The matrix is part of the proposal and of acceptance.
- **AK-Core implication:** PRD template column "platforms". `PAGE-CATALOG.yaml` is validated against it: a page for a platform marked `none` is an error, a missing page for `full` is an error.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-085 — Old installed clients against a changing API
- **Problem:** Web clients update at the next load. Mobile and desktop binaries stay installed for months. Store review delays even urgent releases. Vendor documentation describes enforcing a minimum app version through remote configuration, and Android offers an in-app update interface.
- **Why it matters:** A removed field or a changed validation rule breaks every user on an old version, who then cannot even reach the update prompt if the app crashes first.
- **Remedy:** Within one API major, changes are additive only; removals follow expand → migrate → contract across a support window. Every client sends platform, version and build in headers. The server holds `minimumSupported` and `recommended` per platform and answers unsupported clients with a specific status and body.
- **AK-Core implication:** Kernel middleware `client-compatibility` with settings per platform; contract snapshot tests fail on a breaking change unless a version bump and a deprecation record exist; a "previous client" fixture suite replays recorded requests of the last supported app version against the current API.
- **Source:** S55, S56, S57 (not opened); the design is the author's proposal. **Confidence:** PARTIALLY_VERIFIED

### RD-PLT-086 — The forced-update screen must ship in version 1
- **Problem:** A blocking "update required" screen and a softer "update available" banner can only work in binaries that already contain them.
- **Why it matters:** The first time a forced update is needed is too late to add it. Version 1 without it stays in the field unprotected.
- **Remedy:** Both screens are part of the kernel app shell on mobile and desktop, driven by the compatibility response (RD-PLT-085). The check runs before sign-in and tolerates being offline.
- **AK-Core implication:** Mobile and desktop kernel shells include the screens; PAGE-CATALOG lists them as mandatory system pages; a Maestro flow fakes an unsupported version and expects the block.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

### RD-PLT-087 — Release order and remote switches
- **Problem:** Platforms reach users at different speeds: backend in minutes, web at next load, over-the-air update within hours, binaries after review and whenever the user updates.
- **Why it matters:** A feature that needs all platforms at once will be half-available for days. A defect in a binary cannot be withdrawn quickly.
- **Remedy:** Order: backend → web → update → binaries. New features ship dark behind server-side flags and are switched on when adoption of the needed client version passes a threshold. Every risky feature has a server-side off switch.
- **AK-Core implication:** Release checklist encodes the order. The feature-flag module exposes "minimum client version" as a targeting rule. A version-adoption report per platform feeds the decision to raise `minimumSupported`.
- **Source:** Author's knowledge. **Confidence:** UNVERIFIED

---

## Top 10 takeaways for AK-Core

1. **Desktop needs a spike before an ADR.** The evidence favours a tiered default: installed web app first, a hardened Electron shell around the Angular app when native capabilities are required. The spec currently names Electron without a decision record (CONFLICT-PLT-01).
2. **The client's Apple account is needed far beyond the iOS build.** Universal links, passkeys, the push key, Sign in with Apple, purchase sandbox testing and macOS notarisation all depend on it. Prerequisites must start at contract signing (RD-PLT-028, 037, 054 to 057, 068).
3. **iOS simulator builds need no Apple account** and can close much of the kernel's iOS verification gap (RD-PLT-047).
4. **Automatic rollback of an over-the-air update covers only errors before the first render.** Fingerprint runtime versions, staged rollouts, a rollback drill and owner-only production publishing are the real protection (RD-PLT-013 to 019).
5. **Push is a hint.** Delivery is "more than once or not at all"; the in-app inbox is the record; receipts must be read by a job; tokens need a lifecycle table (RD-PLT-021 to 023).
6. **Agents are blind on devices.** Introduce evidence levels (`WEB-PROXY`, `EMULATOR`, `DEVICE`, `STORE-BUILD`, `OS-RUNNER`) and a human device checklist at the release gate (RD-PLT-046, 048, 080).
7. **Old clients are permanent.** Additive API changes, a client-compatibility middleware and forced-update screens must exist in version 1 of every mobile and desktop app (RD-PLT-085 to 087).
8. **No Windows certificate gives instant trust in 2026,** and the cheap managed signing service is limited by country. The Microsoft Store MSIX route avoids the warning (RD-PLT-069 to 071).
9. **Expo moves fast and its examples do not pin.** SDK 58 runs only on the New Architecture, changes several defaults and removes APIs. AK-Core needs pinned build images, a dependency admission rule and an upgrade runbook (RD-PLT-001 to 011).
10. **Separate macOS and Windows designs are affordable only as two shells over shared pages,** with platform tokens and a declared parity matrix (RD-PLT-078, 084).

---

## Owner questions

Each question lists the recommended option first.

**Q1. Which desktop technology is the AK-Core default? (This needs a spike before the ADR.)**
- A (recommended): Tiered. Installed web app (K15) when no native capability is needed; otherwise a hardened Electron shell around the Angular app. Reason: the shell uses the same Chromium engine that the design gates test, stays in TypeScript, and has mature update and signing tooling, while Tauri is between major versions; the price is a large installer, more memory and regular engine upgrades.
- B: Tiered, with Tauri 2 as the shell. Much smaller and a stronger permission model, but adds Rust, WebKit testing on macOS and a later migration to version 3.
- C: Installed web app only; AK-Core ships no shell.
- D: No default; each project decides by ADR.
- Spike before the ADR (proposal, 3 to 5 days): wrap the kernel Angular app in both shells; record installer size, memory, cold start, visual differences against the approved design on macOS and Windows, one update and one rollback drill, signing pipeline effort, and what agents could verify on Linux. The ADR cites these records.

**Q2. Does the "client's Apple account only" rule also cover signed macOS desktop builds?**
- A (recommended): Yes. Signing and notarisation happen only on the client's account; AK-Core verifies Windows builds and unsigned macOS builds. Reason: the publisher shown to users must be the client, and it keeps one rule for all Apple platforms.
- B: The owner buys one Apple Developer membership for AK-Core to verify signing and notarisation once.
- C: macOS desktop is not verified in AK-Core at all until the first project.

**Q3. Should AK-Core add iOS simulator builds to its own verification?**
- A (recommended): Yes, on kernel release candidates and before gates. Reason: no Apple account is needed and it tests the iOS native project, navigation and layout at a small running cost.
- B: Yes, on every pull request that touches mobile.
- C: No; stay with Android and Expo web.

**Q4. What may ship as an over-the-air update by default?**
- A (recommended): Bug fixes, copy and layout fixes within the same runtime version, in stages (10% → 50% → 100%), with an owner approval record for production. Reason: fast fixes without store risk and without incompatible updates.
- B: Any JavaScript change, including new features.
- C: Nothing; every change goes through the stores.

**Q5. Which runtime version policy is the default?**
- A (recommended): `fingerprint`. Reason: an incompatible update becomes very unlikely, at the cost of more builds.
- B: `appVersion`. Fewer builds, but a forgotten version bump can crash every user.

**Q6. Which push transport is the default on mobile?**
- A (recommended): The Expo push service, with a direct FCM and APNs adapter ready. Reason: fastest to deliver; payloads carry no personal data; a client can switch without app changes.
- B: Direct FCM and APNs only. No third party in the path, more backend work in every project.
- C: Decide per project, no default.

**Q7. What is the default offline level for mobile apps?**
- A (recommended): Cached reads plus queued writes for actions marked idempotent; full two-way sync only through the Offline-First pack with its own estimate. Reason: covers poor networks without changing the data model of every project.
- B: Online only, with a clear offline state.
- C: Full local database and sync in every app.

**Q8. How long are old mobile and desktop versions supported?**
- A (recommended): The last two store releases or 90 days, whichever is longer; forced-update screens are mandatory in version 1. Reason: bounded test effort and a safe way to retire versions.
- B: Only the latest version; force an update within 14 days.
- C: Never force; the API stays compatible for the life of the major version.

**Q9. How are Windows desktop apps distributed by default?**
- A (recommended): Microsoft Store with MSIX. Reason: Microsoft signs the package, there is no SmartScreen warning, and no certificate is needed.
- B: Direct download, signed with the client's identity, with the app's own updater. The first users see a warning until reputation builds.
- C: Both from the start (doubles release testing).

**Q10. How are macOS desktop apps distributed by default?**
- A (recommended): Direct download, signed and notarised, with the app's own updater. Reason: no sandbox limits, crash reporting and staged updates stay under our control.
- B: Mac App Store only. Sandbox rules apply and the app cannot update itself.
- C: Both from the start.

**Q11. Who owns the build-service organisation and the signing identities?**
- A (recommended): The client, from day one, with the owner as administrator. Reason: consistent with client-owned accounts (D-RD-056, D-RD-062) and makes handover trivial.
- B: The owner during the project; transferred at handover.
- C: The owner permanently, as a managed service.

**Q12. What is the real-device requirement at the release gate?**
- A (recommended): A signed manual checklist on one low-end Android phone and one iPhone for every release; a device farm only for products flagged as wide-audience or hardware-dependent. Reason: catches most device-only defects at near-zero cost.
- B: A device farm run for every release of every product.
- C: Emulators and simulators only.

**Q13. Which in-app purchase approach is the default?**
- A (recommended): A vendor-backed purchase library behind `BillingPort`, with entitlements on our server. Reason: the vendor handles store changes and receipt handling, and the port keeps an exit.
- B: The open purchase library with our own server-side validation. No vendor dependency, more code to maintain.
- C: No default; an ADR per product.

**Q14. Where do desktop visual and accessibility checks run?**
- A (recommended): Linux on every commit; hosted Windows and macOS runners on release candidates. Reason: keeps daily cost low and still tests real window chrome before release.
- B: All three systems on every pull request.
- C: Linux only, plus a manual check on the owner's machines.

---

## Source list

Opened (fetched or read through Context7):

- S1 — Expo changelog, "Expo SDK 58" (2026-10-15): <https://expo.dev/changelog/sdk-58>
- S2 — Expo docs, New Architecture guide: <https://docs.expo.dev/guides/new-architecture/>
- S3 — Expo docs, FAQ and development builds FAQ: <https://docs.expo.dev/faq/>, <https://docs.expo.dev/develop/development-builds/faq/>
- S4 — Expo docs, runtime versions: <https://docs.expo.dev/eas-update/runtime-versions/>
- S5 — Expo docs, rollouts and EAS CLI reference: <https://docs.expo.dev/eas-update/rollouts/>, <https://docs.expo.dev/eas/cli/>
- S6 — Expo docs, error recovery: <https://docs.expo.dev/eas-update/error-recovery/>
- S7 — Expo docs, `expo-updates` reference: <https://docs.expo.dev/versions/latest/sdk/updates/>
- S8 — Expo docs, sending notifications: <https://docs.expo.dev/push-notifications/sending-notifications/>
- S9 — Expo docs, push FAQ: <https://docs.expo.dev/push-notifications/faq/>
- S10 — Expo docs, sending through FCM and APNs: <https://docs.expo.dev/push-notifications/sending-notifications-custom/>
- S11 — Expo docs, Apple Developer Program roles and permissions: <https://docs.expo.dev/app-signing/apple-developer-program-roles-and-permissions/>
- S12 — Expo docs, submit to the Apple App Store: <https://docs.expo.dev/submit/ios/>
- S13 — Expo docs, `expo-background-task`: <https://docs.expo.dev/versions/latest/sdk/background-task/>
- S14 — Expo docs, iOS universal links: <https://docs.expo.dev/linking/ios-universal-links/>
- S15 — Expo docs, Android app links: <https://docs.expo.dev/linking/android-app-links/>
- S16 — Expo docs, EAS Workflows syntax: <https://docs.expo.dev/eas/workflows/syntax/>
- S17 — Expo docs, end-to-end tests tutorial and pre-packaged jobs: <https://docs.expo.dev/tutorial/cicd/e2e-tests/>, <https://docs.expo.dev/eas/workflows/pre-packaged-jobs/>
- S18 — Expo docs, `expo-secure-store`: <https://docs.expo.dev/versions/latest/sdk/securestore/>
- S19 — Expo docs, `expo-sqlite`: <https://docs.expo.dev/versions/latest/sdk/sqlite/>
- S20 — Expo docs, in-app purchases guide: <https://docs.expo.dev/guides/in-app-purchases/>
- S21 — Nx docs, Expo plugin: <https://nx.dev/docs/technologies/react/expo/introduction>
- S22 — Nx docs, enforce module boundaries: <https://nx.dev/docs/features/enforce-module-boundaries>
- S23 — Angular docs, service worker communication: <https://angular.dev/ecosystem/service-workers/communications>
- S24 — Angular docs, service worker operations: <https://angular.dev/ecosystem/service-workers/devops>
- S25 — Angular docs, `SwUpdate`: <https://angular.dev/api/service-worker/SwUpdate>
- S26 — DEV Community (Hopp), "Tauri vs Electron: performance, bundle size, and the real trade-offs" (2025-07-07): <https://dev.to/gethopp/tauri-vs-electron-performance-bundle-size-and-the-real-trade-offs-1el4>
- S27 — DEV Community, "Moving OpenCode Desktop to Electron" (posted 19 April; year not shown): <https://dev.to/brendonovich/moving-opencode-desktop-to-electron-4hip>
- S28 — Release notes of `tauri-v3.0.0-alpha.0` (aggregator page, "3 months ago"): <https://newreleases.io/project/github/tauri-apps/tauri/release/tauri-v3.0.0-alpha.0>
- S29 — Tauri docs, updater plugin: <https://tauri.app/plugin/updater/>
- S30 — Tauri docs, Windows code signing: <https://tauri.app/distribute/sign/windows/>
- S31 — Tauri docs, Windows installer: <https://tauri.app/distribute/windows-installer/>
- S32 — Tauri docs, process model: <https://tauri.app/concept/process-model/>
- S33 — Tauri docs, capabilities and isolation pattern: <https://tauri.app/security/capabilities/>, <https://tauri.app/reference/acl/capability/>, <https://tauri.app/concept/inter-process-communication/isolation/>
- S34 — Tauri docs, App Store distribution and file-system plugin: <https://tauri.app/distribute/app-store/>, <https://tauri.app/plugin/file-system/>
- S35 — Electron docs, ASAR integrity: <https://www.electronjs.org/docs/latest/tutorial/asar-integrity>
- S36 — Electron docs, fuses: <https://www.electronjs.org/docs/latest/tutorial/fuses>
- S37 — Electron docs, `autoUpdater`: <https://www.electronjs.org/docs/latest/api/auto-updater>
- S38 — Electron docs, code signing: <https://www.electronjs.org/docs/latest/tutorial/code-signing>
- S39 — Electron docs, Mac App Store submission guide and Windows Store guide: <https://www.electronjs.org/docs/latest/tutorial/mac-app-store-submission-guide>, <https://www.electronjs.org/docs/latest/tutorial/windows-store-guide>
- S40 — Electron docs, security: <https://www.electronjs.org/docs/latest/tutorial/security>
- S41 — Electron docs, release timelines and support policy: <https://www.electronjs.org/docs/latest/tutorial/electron-timelines>
- S42 — Electron docs, web preferences and breaking changes: <https://www.electronjs.org/docs/latest/api/structures/web-preferences>, <https://www.electronjs.org/docs/latest/breaking-changes>
- S43 — Microsoft Learn, "Code signing options for Windows app developers" (updated 2026-11-10): <https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options>
- S44 — firt.dev, "iOS PWA Compatibility" (updated 2026-10-13): <https://firt.dev/notes/pwa-ios/>
- S45 — MDN, "Storage quotas and eviction criteria" (modified 2026-01-05): <https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria>

Seen in search results only (title and address; not opened):

- S46 — React Native blog, 0.89 release (2026-12-09): <https://reactnative.dev/blog/2026/12/09/react-native-0.89>
- S47 — Expo blog, "The production playbook for OTA updates": <https://expo.dev/blog/the-production-playbook-for-ota-updates>
- S48 — Expo blog, "5 OTA update best practices every mobile team should know": <https://expo.dev/blog/5-ota-update-best-practices-every-mobile-team-should-know>
- S49 — Expo FYI, troubleshooting SDK upgrades: <https://github.com/expo/fyi/blob/main/troubleshooting-sdk-upgrades.md>
- S50 — Expo blog, "How Hipcamp upgraded Expo SDK versions with Claude Code": <https://expo.dev/blog/how-hipcamp-upgraded-expo-sdk-versions-with-claude-code>
- S51 — DEV Community, "3 Expo SDK 56 bugs that crashed my app before it even launched": <https://dev.to/diven_rastdus_c5af27d68f3/3-expo-sdk-56-bugs-that-crashed-my-app-before-it-even-launched-1hbp>
- S52 — Expo FYI, Android 16 KB page sizes: <https://github.com/expo/fyi/blob/main/android-16kb-page-sizes.md>
- S53 — Android Developers, "Support 16 KB page sizes": <https://developer.android.com/16kb-page-size>
- S54 — DEV Community, "Google Play requires Android 16 (API level 36) by August 31, 2026: React Native migration guide": <https://dev.to/dainyjose/google-play-requires-android-16-api-level-36-by-august-31-2026-react-native-migration-guide-1d51>
- S55 — Firebase docs, "Enforce a minimum app version with Remote Config": <https://firebase.google.com/docs/remote-config/use-cases/minimum-version>
- S56 — Android Developers, in-app updates: <https://developer.android.com/guide/playcore/in-app-updates>
- S57 — Guardsquare blog, mobile app version deprecation (2026-09-08): <https://www.guardsquare.com/blog/mobile-app-version-deprecation>
- S58 — Doyensec blog, "Building a Secure Electron Auto-Updater" (2026-02-16): <https://blog.doyensec.com/2026/02/16/electron-safe-updater.html>
- S59 — DEV Community, "Lessons from building Electron auto-update across 25 releases": <https://dev.to/ryuji_saas/lessons-from-building-electron-auto-update-across-25-releases-1ah7>
- S60 — ToDesktop blog, "Windows apps PSA: EV certs do not grant immediate reputation anymore": <https://www.todesktop.com/blog/posts/windows-apps-psa-ev-certs-do-not-grant-immediate-reputation-anymore>
- S61 — Microsoft Q&A, "Trusted Signing regression in SmartScreen reputation": <https://learn.microsoft.com/en-us/answers/questions/5855708/trusted-signing-regression-in-smartscreen-reputati>
- S62 — Microsoft Tech Community, "Simplifying code signing for Windows apps: Artifact Signing GA": <https://techcommunity.microsoft.com/blog/microsoft-security-blog/simplifying-code-signing-for-windows-apps-artifact-signing-ga/4482789>
- S63 — Microsoft Support, "Preparing the Windows ecosystem for next-generation code signing": <https://support.microsoft.com/help/5125813>
- S64 — paseo.sh, "I was wrong about Electron": <https://paseo.sh/blog/i-was-wrong-about-electron>
- S65 — HackerNoon, "Six months with Tauri: the benefits and the bill": <https://hackernoon.com/six-months-with-tauri-the-benefits-and-the-bill>
- S66 — Tauri release page, `tauri-runtime` v2.12.0: <https://v2.tauri.app/release/tauri-runtime/v2.12.0/>
- S67 — Maestro, "Detox vs. Maestro: reducing flakiness in React Native" (vendor source): <https://maestro.dev/insights/detox-vs-maestro-reducing-flakiness-react-native>
- S68 — DEV Community, "We cut 70% of mobile test time in 2026 by ditching Detox for Maestro": <https://dev.to/johalputt/we-cut-70-of-mobile-test-time-in-2026-by-ditching-detox-for-maestro-130-48kn>
- S69 — Expo blog, "Expo now supports Maestro Cloud testing in your CI workflow": <https://expo.dev/blog/expo-now-supports-maestro-cloud-testing-in-your-ci-workflow>
- S70 — Expo docs, local-first guide: <https://docs.expo.dev/guides/local-first/>
- S71 — Expo blog, "What synced in-app SQLite brings to Expo apps": <https://expo.dev/blog/what-synced-in-app-sqlite-brings-to-expo-apps>
- S72 — PowerSync blog, "React Native local database options": <https://www.powersync.com/blog/react-native-local-database-options>
- S73 — DEV Community, "I didn't need PowerSync, so I built sync on top of SQLite in React Native": <https://dev.to/superoskin/i-didnt-need-powersync-so-i-built-sync-on-top-of-sqlite-in-react-native-p95>
- S74 — npm, `react-native-passkeys`: <https://npmjs.com/package/react-native-passkeys>
- S75 — Corbado blog, native iOS and Android passkey implementation challenges: <https://www.corbado.com/blog/native-ios-android-passkey-implementation-challenges>
- S76 — Apple Developer Forums, "How Do You Handle Certificates for Client Owned iOS Apps" and "Best practices in outsourcing app development": <https://developer.apple.com/forums/thread/814311>, <https://developer.apple.com/forums/thread/108759>
- S77 — Apple, developer account roles: <https://developer.apple.com/help/account/manage-your-team/roles/>
- S78 — React Native docs, `I18nManager`: <https://reactnative.dev/docs/i18nmanager>
- S79 — DEV Community, "Why does React Native make you restart the app just to switch language? I fixed it": <https://dev.to/ibrahimtarhini01/why-does-react-native-make-you-restart-the-app-just-to-switch-language-i-fixed-it-2pn2>
- S80 — Apple Developer Forums, "Is Apple aiming to improve PWA support in iOS?": <https://developer.apple.com/forums/thread/801602>
- S81 — Digital Applied, desktop apps on the web stack decision matrix (2026-06-26): <https://www.digitalapplied.com/blog/desktop-apps-web-stack-tauri-electron-deno-wails-2026>

