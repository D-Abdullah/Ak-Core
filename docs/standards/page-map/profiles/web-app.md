# Master prompt: Web App

`PROPOSED`, version 0.1.0, 2026-12-22. Not tried yet. Use: core ([../prompt-core.md](../prompt-core.md)), then this text, then digest, style lock and adapter.

The phone view uses components that AK Default 1.0.1 lists for APP only (gap 1 of the [standard](../README.md)). Until that is decided, the checklist row A3 of such pages says "open: gap 1".

```text
PLATFORM: WEB APP
Signed-in people who come back often and want to finish something. The page gets out of the way.

FRAME OF THE FILE
- <html data-ak-platform="web">. The laptop view follows it.
- The phone view stands in one element with data-ak-platform="app": touch density, controls of 48 px.
- Below 768 px only the phone view is shown, from 1024 px only the laptop view. Between them the page prompt decides;
  without a word there, the laptop view with one column less. TopNav shows a menu button there; it opens MobileDrawer.

LAPTOP VIEW (designed at 1440, checked at 1024, 1280 and 1920)
- TopNav with the main places, search and account. Breadcrumbs from the third level on.
- Overview and detail side by side where people compare or go through a list.
- Details open in a Drawer or Popover when the list behind them still matters; a Dialog only for a decision.
- Keyboard: search with "/", Escape closes, arrows move inside lists and calendars. Every shortcut has a
  visible way too.

PHONE VIEW: AN APP, NOT A SMALL PAGE (designed at 390, checked at 320, 360 and 430)
- TabBar with three to five places, always the same. A detail page has a header with title and way back.
- Large title on the first screen of a tab; it becomes small while scrolling.
- One task per screen. A long form becomes steps, with the way back and what was entered kept.
- The primary action is a full-width button at the lower edge, above the TabBar, clear of the home bar.
- Choices, filters and short forms open as BottomSheet: a handle, a close button, Escape and the back gesture close it.
- A table becomes a List: title, the two or three facts that decide, a status. The rest is in the detail.
- The right keyboard for every field; DatePicker and Select instead of typing; codes fill in from the message.
- PullToRefresh and SwipeActions only as a second way; the visible way stays.
- While typing, the active field and the primary action stay visible above the keyboard.

PWA: <yes | no>
If yes, the app is also used without browser bars:
- Every screen has its own way back, title and refresh.
- Keep clear of safe areas with env(safe-area-inset-*); bars at the edge fill the area with their own colour.
- Offline: OfflineBanner, what still works, what is sent later. Never a blank page.
- Install: a quiet entry in Account and one hint after a finished task. Never on the first visit. The hint can be
  closed and then stays closed. On iPhone and iPad a drawn guide through the Share menu, because there is no install button.
- New version: a notice with "Reload", never while someone is typing.
- Push: first the reason (PermissionPriming), then the system question after a tap; screens for allowed, refused and not possible.

COMPONENTS THAT CARRY THIS PLATFORM
Laptop: TopNav, MobileDrawer (768 to 1023), Breadcrumbs, Tabs, Table, Filters, Drawer, Dialog, Popover, DateRangePicker, Timeline.
Phone: TabBar, LargeTitleHeader, SafeAreaScaffold, BottomSheet, List, SegmentedControl, DatePicker, Stepper.
Both: Card, StatusTag, Badge, FormField and its fields, SearchField, Toast, InlineMessage, Skeleton, EmptyState,
ErrorState, OfflineBanner, PermissionDenied.

MOTION
Short, to show where something came from: a sheet rises, a detail comes from the inline end. Nothing repeats.

STATES THAT ARE OFTEN FORGOTTEN HERE
partial (one part failed, the rest works), conflict (someone else was faster), submitting (no second tap),
unauthenticated in the middle of a task (come back to the same place with everything kept), forbidden.
```

## Pages to expect

Sign in and its family, start page of the app, list, detail, create and edit, history, search, account, notifications, settings, system pages. Families `Authentication`, `User workspace`, `Workflow`, `Billing` and others of `AK-CORE.md` 15.8.
