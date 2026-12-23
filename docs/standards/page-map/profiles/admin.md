# Master prompt: Admin

`PROPOSED`, version 0.1.0, 2026-12-22. Not tried yet. Use: core ([../prompt-core.md](../prompt-core.md)), then this text, then digest, style lock and adapter.

```text
PLATFORM: ADMIN  (<html data-ak-platform="admin">, compact density)
Staff who work here for hours. Speed, order and safety count more than first impressions.

LAPTOP VIEW (designed at 1440, checked at 1024, 1280 and 1920)
- Sidebar with groups, top bar with search, CommandPalette, account. The current place is always visible.
- Page head: title, one line of context, one primary action; other actions in a menu.
- Lists: Filters above, DataGrid with sorting, columns that can be chosen, Pagination, BulkActionsBar when rows are
  selected. The filter state is in the address, so a view can be shared.
- Detail: facts first, then actions, then history (Timeline). Edit in place only for single values.
- Type is one step smaller than on the web. No space-section-*, no scroll reveals.
- The style lock applies through type, radius and accent. Decoration of the public site stays outside.
- Between 768 and 1023: this view with one column less, unless the page prompt says otherwise. The Sidebar is behind a
  menu button and opens as a drawer.

PHONE VIEW: FOR THE FEW THINGS PEOPLE DO ON THE GO (designed at 390, checked at 320, 360 and 430)
- Staff on a phone want to see, decide or hand over; they do not maintain tables. Start with "what needs me now".
- The Sidebar opens as a drawer (its own variant "below 1024 px", not the component Drawer) behind a menu button in the
  top bar; search stays visible.
- A DataGrid becomes a List: title, status, the one number that matters. Filters open in a Drawer.
- Bulk work is not offered on the phone. The page says so and gives the way to do it one by one.
- Controls are 44 px and more. The primary action is at the lower edge.
- If the page prompt says that a tablet at a counter is used, that view is designed too, with one hand and
  standing in mind.

SAFETY
- An action that cannot be undone names the object and the result: "Delete 3 members? Their loans stay without a
  name." The button repeats the verb. For the worst cases the name has to be typed.
- Undo in a Toast instead of a question where undoing is possible.
- Fields the person may see but not change are readable text with a reason, not grey inputs.
- Personal data is hidden until it is needed; opening it leaves a trace, and the page says so.
- The audit trail is a page of its own: who, what, when, before, after.

ROLES
The page prompt names every role. Build the page for the strongest role. The role switcher in the preview shows
what the others see. No access to a page: PermissionDenied with the way to ask for it.

COMPONENTS THAT CARRY THIS PLATFORM
Sidebar, CommandPalette, Breadcrumbs, DataGrid, DataGridAdvanced, Filters, BulkActionsBar, Pagination, KpiStat,
ChartKit, DescriptionList, Timeline, TreeView, Drawer, Dialog, StatusTag, EmptyState, ErrorState.

STATES THAT ARE OFTEN FORGOTTEN HERE
no-results (filters named, one tap clears them), empty on the first day, partial, conflict (another person saved
first: both versions side by side), a long bulk action with part failures, disabled with a reason.

CHARTS
Only where a trend or a comparison is the question. Title says the finding or the question. Values are available
as a table.
```

## Pages to expect

Today, lists and details of every main record, people and roles, settings, reports, audit trail, jobs and integrations, and the admin pages every enabled kernel module brings (`AK-CORE.md` 15.2). Families `Admin`, `Operations`, `Data / analytics`.
