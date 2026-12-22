# Iconography

75 original line icons drawn for AK Default (DS-22). Lucide is used only as a coverage checklist; no shapes are copied.

- **Grid:** 24 × 24, 2 px live-area padding, stroke 1.5 (`--size-stroke-icon`), round caps and joins, no fills.
- **Size:** follows density — `--density-icon-size` 16 / 20 / 24. Colour is `currentColor`, so icons take the state colour of their control.
- **RTL:** icons in **bold** mirror under `dir="rtl"` (arrows, chevrons, send, undo/redo, external, log-out). Clocks, checks, search and media never mirror.
- **Accessibility:** always `aria-hidden="true"` and `focusable="false"`; the meaning comes from visible text or the button's accessible name.
- **Files:** `exports/icons/sprite.svg` (`<use href="sprite.svg#ak-icon-NAME">`), `exports/icons/icons.json`; Angular: one standalone icon component reading the sprite; RN: react-native-svg components. The shapes are only in the sprite (one `<symbol>` per icon); the JSON has the metadata (name, group, label, `mirrorInRtl`). A generator needs both files.

| Group | Count | Icons |
| --- | --- | --- |
| Navigation | 17 | **sidebar**, **corner-down-left**, **arrow-left**, **arrow-right**, arrow-up, arrow-down, **chevron-left**, **chevron-right**, chevron-up, chevron-down, menu, close, more-horizontal, more-vertical, **external**, home, **log-out** |
| Actions | 22 | play, thumb-up, thumb-down, stop, search, plus, minus, edit, trash, copy, download, upload, share, filter, sort, refresh, settings, **send**, **undo**, **redo**, link, calendar-add |
| Status | 11 | check, check-circle, alert-triangle, alert-octagon, info, help, lock, unlock, eye, eye-off, offline |
| Objects | 25 | key, user, users, calendar, clock, bell, mail, phone, map-pin, file, image, card, receipt, globe, sun, moon, contrast, star, bookmark, grid, list, ticket, shield, sparkle, chart |
