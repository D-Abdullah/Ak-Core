# Master prompt: Mobile

`PROPOSED`, version 0.1.0, 2026-12-22. Not tried yet. Use: core ([../prompt-core.md](../prompt-core.md)), then this text, then digest, style lock and adapter.

For apps in the app stores. An installable web app belongs to the [Web App](web-app.md) profile.

```text
PLATFORM: MOBILE APP  (<html data-ak-platform="app">, touch density, controls of 48 by 48 px)
There is no laptop view. Wherever the core says "laptop and phone", design "iPhone and Android phone" instead.

ONE BRAND, TWO SYSTEMS
Content, components, colours and type are the same. These follow the system and are shown in both versions
through the switch "system" in the preview toolbar:
| Part | iOS | Android |
| Way back | Edge swipe and back button with title | System back gesture or button |
| Title | Large title that shrinks | Top bar |
| Tabs | Tab bar at the lower edge | Navigation bar at the lower edge |
| Choices | Action sheet | Bottom sheet or menu |
| Date, time, single choice | System picker | System picker |
| Share, permissions, photos, maps | System screens, only mentioned | System screens, only mentioned |
Do not draw a copy of a system screen as if it were ours. Show the screen before it and the screen after each answer.

SCREENS
- Sizes: 390x844 as the base, checked at 360x800 and 430x932, with text at 200 percent, and in landscape where the
  page prompt says so.
- Tab bar with three to five places. Each tab keeps its own stack. Details push; short tasks open as a sheet.
- One task per screen. Primary action at the lower edge, clear of the home bar and the keyboard.
- SafeAreaScaffold around every screen. Bars fill the safe area with their own colour.
- Lists instead of tables. The two or three facts that decide are in the row.
- Swipe actions, long press and pull to refresh always have a visible second way.
- First start: at most three screens, can be skipped, and the product can be used before signing in if the PRD allows it.

PERMISSIONS
Ask in the moment of need: first PermissionPriming with the reason, then the system question. Screens for allowed,
refused and "refused for good" with the way to the system settings. The feature says what works without it.

WHAT THE MOCK-UP MAY USE
The mock-up is HTML, the product is native. Use only what native code can repeat: flex layout, fixed and
flexible sizes, borders, radius, one shadow step, opacity, transform. No hover, no CSS grid tricks, no
backdrop filter, no mixed text wrapping around shapes. Motion uses the springs of AK Default.
Every screen says "design mock-up"; proof of the finished app are pictures from devices.

COMPONENTS THAT CARRY THIS PLATFORM
SafeAreaScaffold, LargeTitleHeader, TabBar, FAB (only for one dominant create action), BottomSheet, ActionSheet, List,
Card, SwipeActions, PullToRefresh, PermissionPriming, InAppNotification, SegmentedControl, Stepper, form fields,
OtpInput, Skeleton, EmptyState, ErrorState, OfflineBanner.

STATES THAT ARE OFTEN FORGOTTEN HERE
offline with work that waits to be sent, coming back after hours in the background, a deep link into a page
that needs signing in, an app version that is too old, no space, low power without motion.
```

## Pages to expect

First start, sign in, one start screen per tab, list, detail, create, search, notifications, account, permissions, update needed, offline. Family `Mobile-specific` in `AK-CORE.md` 15.8 next to the families of the product. Store pictures and texts wait for the brand status `confirmed`.
