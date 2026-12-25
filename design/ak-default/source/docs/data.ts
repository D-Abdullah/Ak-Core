// AK Default — card guidelines, family "data". Merged by ../docs.ts. FC: forced-colours text of a card that differs from FC_DEFAULT.
import type { Doc } from '../docs.ts';
export const FC: Record<string, string> = {
  DataGrid: 'Current page in SelectedItem / SelectedItemText; the active cell keeps an outline; selected rows also carry the checked checkbox.',
  DataGridAdvanced: 'The active cell (data-active) is a dashed and the focused cell a solid Highlight outline inside the cell, so a frozen column never covers them (D-10 round-4 review fixes, DD4-06).',
  ChartKit: 'Series lose their token colours: every series keeps a name in the legend and a direct label or a pattern (dash), so it is never identified by colour alone. Brand marks and data swatches that must keep their colour use data-ak-forced-color-keep.',
  StatusTag: 'The tone tint becomes a system background; the status is always a word plus an icon.',
};
export const DOCS: Record<string, Doc> = {
  Badge: {
    what: 'Small count attached to a labelled control.', use: 'Unread counts, pending items.', avoid: 'Status (StatusTag).',
    variants: [['neutral', 'Every count, including the active-filter count on a Filter button, the count in the current Sidebar item and TabBar counts (rule 5: the accent fill marks the one primary action).'], ['accent', 'Needs attention outside navigation (unread messages); it is an accent-filled area under rule 5, so never in a view that already has a primary action in sight.']], props: [['data-tone', 'accent', ''], ['aria-label', 'string', 'When the number needs context ("99+").']],
    states: [['n/a', '']], role: 'none (text)', keyboard: 'n/a', sr: 'Read as part of the control name.',
    dos: ['Cap at 99+.'], donts: ['Badge without a labelled parent.'], cls: ['.ak-badge'],
  },
  StatusTag: {
    what: 'State of an object as text, with tone and dot or icon. Color is never the only cue.', use: 'Request, payment, sync status in rows and headers.', avoid: 'Actions (Button) or filters (Filters).',
    variants: [['success / warning / danger / info', 'Feedback tones.'], ['accent', 'New.'], ['premium', 'Signature fill (plans).'], ['neutral', 'Draft, archived, taken: no data-tone (or data-tone="neutral") gives the neutral pill, never plain text.']],
    props: [['data-tone', 'success | warning | danger | info | accent | premium | neutral', 'Omitted = neutral.'], ['icon child', 'optional', 'Replaces the dot.']], states: [['n/a', 'Static.']],
    role: 'none (text)', keyboard: 'n/a', sr: 'Text read as is.',
    dos: ['Use the user\'s words ("Awaiting reply").'], donts: ['Color-only dots.'], cls: ['.ak-status'],
  },
  Table: {
    what: 'Rows of records with sortable columns, selection and row actions. Static table semantics (the interactive grid is DataGridAdvanced).', use: 'Comparing records.', avoid: 'Layout; < 3 columns of one record (description list).',
    variants: [['ready', 'Caption with count, sticky header.'], ['loading', 'Skeleton rows in the table shape, aria-busy.'], ['empty / no results', 'Message + a way out (clear filters).']],
    props: [['aria-sort', 'ascending | descending', 'On the sorted th.'], ['data-selected', '', 'Selected row (bar on the inline start edge). The row\'s labelled checkbox carries the state for assistive technology; aria-selected belongs to grids only.'], ['data-numeric', '', 'End-aligned tabular figures.']],
    states: [['hover row', 'bg-hover.'], ['selected', 'bg-selected + bar.'], ['loading', 'Skeleton.'], ['empty', 'Empty state.']],
    role: 'table', keyboard: 'Tab through interactive cells; sort buttons Enter/Space.', sr: 'Caption names the table; sort state announced.',
    dos: ['Name row actions with the record ("Options for REQ-…").'], donts: ['Spinner over the table.', 'Truncating ids.'], cls: ['.ak-table', '.ak-skeleton', '.ak-empty'],
  },
  DataGrid: {
    what: 'Admin data grid built on Table: toolbar, sticky first column (exactly 200 px; from 480 px up, below that the grid scrolls as a whole), sort, selection with bulk bar, column visibility, density, one-cell inline edit, column priorities. For frozen extra columns and grouping use DataGridAdvanced.', use: 'Managing many records.', avoid: 'Fewer than ~10 rows or read-only summaries (Table, List).',
    variants: [['ready', 'Caption with total.'], ['editing', 'One cell editor; error under the value; Enter saves, Escape cancels.'], ['loading / empty / no results / load error', 'As Table, filters kept.']],
    props: [['data-priority', '2 | 3', 'Hidden below 768 / 1024 px — no horizontal page scroll.'], ['aria-sort', 'th', ''], ['row checkbox label', '"Select INV-…"', '']],
    states: [['selected', 'Selected fill incl. sticky cell.'], ['cell invalid', 'Danger outline + message in the row.'], ['density', 'compact / default, remembered per user.']],
    role: 'table (grid role only when cells are navigated with arrows: DataGridAdvanced)', keyboard: 'Tab through links, checkboxes, editors; Enter edits/saves; Escape cancels.', sr: 'Caption with total; result count in a live region after filtering.',
    dos: ['Toolbar: search, filter, columns, density, one primary action.'], donts: ['Errors as toasts.', 'Toggles in the toolbar.'], cls: ['.ak-grid'],
  },
  BulkActionsBar: {
    what: 'Appears when rows are selected: count, scope, 2–3 actions, clear.', use: 'DataGrid, List with selection.', avoid: 'Single-row actions.',
    variants: [['page scope', '"20 selected on this page" + "Select all 248".'], ['all scope', '"All 248 selected" + "Select only this page".']],
    props: [['role="region" aria-label', '', ''], ['role="status"', 'count', 'Announced on change.']],
    states: [['enter', 'Slides up (reduced motion: appears).'], ['destructive', 'Last, then confirmation naming the count.']],
    role: 'region', keyboard: 'Reachable right after the grid; Escape clears selection.', sr: 'Count announced.',
    dos: ['Say the scope in words.'], donts: ['Delete without count in the confirmation.'], cls: ['.ak-bulkbar'],
  },
  Filters: {
    what: 'Filter button with a neutral active count, removable filter chips, Clear filters and a live result count; filters live in the URL.', use: 'Lists and grids.', avoid: 'Hidden filters remembered silently.',
    variants: [['active', 'Chips + Clear filters (the same words as the panel and the no-results state).'], ['panel', 'Popover with grouped options showing counts; apply button names the result.']],
    props: [['aria-expanded', 'filter button', ''], ['chip remove label', '"Remove Status: Confirmed"', ''], ['role="status"', 'count', '']],
    states: [['none active', 'Button only, no chips.'], ['no results', 'Table no-results with "Clear filters".'], ['long value', 'Chip label ends in an ellipsis with the full value in title and in the remove button name; the remove button never leaves the screen.'], ['touch density', 'The chip is 44 px tall (48 px in APP) and its remove button fills the chip end: a hit area of the same size that never overlaps a neighbouring chip or button.']],
    role: 'group + dialog', keyboard: 'Panel: Tab through, Escape closes to the button.', sr: 'Result count announced without moving focus.',
    dos: ['Show counts next to options.'], donts: ['Applying on every click on slow lists — use an apply button there.'], cls: ['.ak-filterbar', '.ak-filterpanel', '.ak-chip'],
  },
  KpiStat: {
    what: 'One key figure with label, value, change and period.', use: 'Dashboards, report headers.', avoid: 'Numbers without a comparison or period.',
    variants: [['default', 'Value + delta + sparkline.'], ['bad trend', 'Danger color + words.'], ['signature', 'Hero numeral in the signature color, display sizes only (F-25).']],
    props: [['data-trend', 'good | bad', 'Direction meaning is set by the metric, not by up/down.'], ['sparkline role="img"', 'aria-label', 'Trend in words.']],
    states: [['loading', 'Skeleton of value and delta.'], ['no data', '"No requests yet in March".']],
    role: 'group', keyboard: 'n/a', sr: 'Delta read as "+12% vs February".',
    dos: ['Abbreviate large numbers with full value on focus.'], donts: ['Color-only deltas.'], cls: ['.ak-kpi', '.ak-spark'],
  },
  ChartKit: {
    what: 'Library-neutral chart rules and SVG references (DS-33): data-viz tokens, hairline grid, direct labels, accessible name + summary + table view. The plot area stays LTR in both directions; titles, legends and labels follow the page. The drawing follows its container; never scale it with a viewBox.', use: 'Bar, line, donut, sparkline in Web/Admin/APP.', avoid: 'Charts for 1–3 numbers (KpiStat) or exact lookups (Table).',
    variants: [['bar', 'Values on bars; highlight the point that matters.'], ['line', 'Direct end labels; target dashed.'], ['adapter', 'Library theme reads the same tokens (e.g. ECharts, Victory Native) — chosen at AK1.']],
    props: [['<figure> + <figcaption>', '', 'Title.'], ['svg role="img" aria-labelledby/-describedby', '', 'Name + one-sentence finding.'], ['<details class="ak-chart__data">', '', 'The same data as a table; opens without a script.'], ['data-ticks="none"', 'on .ak-chart__plot', 'No value axis, when every mark has its value beside it.'], ['data-emphasis', 'on .line', 'The series that matters; one per chart.']],
    states: [['loading', 'Skeleton in chart shape.'], ['empty', 'Axis + sentence.'], ['error', 'Message + reload, filters kept.']],
    role: 'img (+ table alternative)', keyboard: 'Table view reachable; interactive tooltips must also work on focus.', sr: 'Title + summary; table for values.',
    dos: ['≤ 8 categorical series; order colors.'], donts: ['Red/green as series.', 'Legend-only identification.'], cls: ['.ak-chart', '.ak-legend'],
  },
  DataGridAdvanced: { what: "Admin grid with frozen columns, collapsible groups with totals and arrow-key cell navigation (role=grid). Completes DS-35.", use: "Large Admin datasets worked cell by cell.", avoid: "Simple lists (DataGrid core or Table).", variants: [["frozen", "First two columns stick at exact widths (160 and 200 px; text wraps inside them) with a divider on the inline end. Below 768 px only the first column (128 px) stays frozen and the second scrolls with the rest."], ["grouped", "Group rows with count and total, collapsible."]], props: [["role=\"grid\" aria-rowcount aria-colcount", "", ""], ["aria-rowindex / aria-colindex", "", ""], ["roving tabindex", "one cell tabbable", ""]], states: [["active cell", "Focus ring inside the cell (forced colours: a Highlight outline inside the cell), never under a frozen column or the sticky header."], ["collapsed group", "Chevron points along the reading direction."]], role: "grid", keyboard: "Arrows move cells (mirrored in RTL), Home/End row ends, Ctrl+Home/End grid ends, Enter edits, Escape cancels, Tab leaves the grid.", sr: "Row and column position announced.", dos: ["Virtualise rows beyond ~200, keep aria-rowcount real.", "Move the active cell with cell.focus({ preventScroll: true }) followed by cell.scrollIntoView({ block: 'nearest', inline: 'nearest' }): the scroll container's scroll-padding (frozen column widths, header row and ring) then keeps the cell in the visible area. A plain focus() may leave it under a frozen column."], donts: ["Grid role without full keyboard support.", "Content-sized frozen columns: the scroll-padding only matches fixed widths."], cls: [".ak-grid"] },
};
