# Master prompt: Desktop

`PROPOSED`, version 0.1.0, 2026-12-22. Not tried yet. Use: core ([../prompt-core.md](../prompt-core.md)), then this text, then digest, style lock and adapter.

AK Default 1.0.1 has no platform of its own for desktop programs (gap 2 of the [standard](../README.md)). This profile uses the `web` values with default density. A desktop page cannot claim full coverage by AK Default until that gap is decided.

```text
PLATFORM: DESKTOP PROGRAM  (<html data-ak-platform="web" data-ak-density="default">)
A program in its own window, with files, menus and shortcuts, next to other programs.

TWO DESIGNS: MACOS AND WINDOWS
One task makes one file for one system; the page prompt names the system and the file (ending _mac or _win). Both files
have the same page ID, and the meta value ak:system says which one it is. Content, components and colours are the same.
| Part | macOS | Windows |
| Window buttons | At the upper left | At the upper right |
| Menu | Menu bar of the system, listed as text | Menu inside the window or none |
| Main shortcut key | Command | Control |
| Settings | Own window | Page inside the window |
| Order of dialog buttons | Primary action last | Primary action first |
| In the background | Menu bar symbol | Tray symbol |

VIEWS
Wherever the core says "laptop and phone", design "normal window" (1280x800) and "small window" (800x600) instead.
Both are in the same file. Say what folds away first. State the smallest window size.

RULES
- Everything works with the keyboard. The page prompt lists the shortcuts; menus show them.
- Drag and drop always has a button that does the same.
- Files: open, unsaved changes, save failed, file changed by another program, recent files, file is gone.
- Long work shows progress, can be stopped, and says what is finished when it is stopped.
- Update: ready, being installed, failed with the old version still working. Never a restart without asking.
- Notifications use the system. Show the text, not a drawn copy of the system window.
- No hover-only information. Context menus repeat what is reachable elsewhere.

COMPONENTS THAT CARRY THIS PLATFORM
Tabs, Breadcrumbs, Table, List, Drawer, Dialog, Popover, Tooltip, Kbd, Progress, Toast, form fields, SearchField.

STATES THAT ARE OFTEN FORGOTTEN HERE
First start without files, offline, no permission for a folder, update failed, two windows with the same file.
```

Each page therefore has two page prompts and two filled checklists, one per system. The second task gets the finished first file as its anchor page.

## Pages to expect

Main window, first start, settings, about and licence, update, file dialogs before and after, error with a report the user can read before sending. Family `Desktop-specific` in `AK-CORE.md` 15.8.

The rows of the table are common platform conventions, label `ASSUMPTION`. The first project that uses this profile checks them against the current guidelines of Apple and Microsoft before the first prompt.
