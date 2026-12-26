// AK Default — card guidelines, family "overlays". Merged by ../docs.ts. FC: forced-colours text of a card that differs from FC_DEFAULT.
import type { Doc } from '../docs.ts';
export const FC: Record<string, string> = {
  CommandPalette: 'The active option (the aria-activedescendant target, marked data-active) is a dashed Highlight outline inside the option, so it stays visible when background and shadow are dropped.',
  ActionSheet: 'The focus outline is drawn inside each item because the sheet groups clip their overflow.',
  Toast: 'The tone stripe becomes a system border; the tone is also given by the icon and the words.',
};
export const DOCS: Record<string, Doc> = {
  Dialog: {
    what: 'Modal surface for a short task or a decision that must be made now.', use: 'Confirmation of hard-to-reverse actions; ≤ 6-field forms.', avoid: 'Information only (inline), long forms (page).',
    variants: [['confirm (alertdialog)', 'Title = question with the object; body = consequence with numbers; safe action focused.'], ['form', 'First field focused; primary = verb + noun.'], ['sizes', 'sm 400 / md 560 / lg 720; full width at < 768 px with stacked buttons.'], ['low screen', 'Below 480 px of height (a phone on its side, 400% zoom) the dialog scrolls as one and the buttons share a row.']],
    props: [['role', 'dialog | alertdialog', ''], ['aria-labelledby / aria-describedby', 'ids', ''], ['data-size', 'sm | lg', '']],
    states: [['open', 'Scrim + elevation-dialog, enter motion (reduced motion: none).'], ['busy', 'Not closable, button shows progress.'], ['error', 'Error inside, input kept.']],
    role: 'dialog / alertdialog, aria-modal', keyboard: 'Focus trapped; Escape closes (not while busy); focus returns to trigger. A body that can scroll needs tabindex="0", role="region" and a name, whatever controls it holds: controls such as a select, a range slider or a listbox take the scroll keys, and not every supported browser lets the keyboard reach a scroll area by itself.', sr: 'Title and description announced on open.',
    dos: ['"Cancel request" / "Keep request".'], donts: ['"Are you sure?" + Yes/No.', 'Closing a form on outside click.'], cls: ['.ak-dialog'],
  },
  Toast: {
    what: 'Brief, non-blocking result of a user action, at the edge of the screen.', use: 'Success with undo, background completion, offline.', avoid: 'Field errors (FormField) or anything that needs a decision (Dialog).',
    variants: [['success', 'Polite; auto-dismiss ≥ 10 s, pauses on hover/focus.'], ['info', 'Polite.'], ['warning', 'Polite, with action.'], ['danger', 'role=alert, never auto-dismisses.']],
    props: [['data-tone', 'success | info | warning | danger', 'Accent bar + icon.'], ['role', 'status | alert', '']],
    states: [['enter', 'Fade, with a short rise at the motion levels standard and expressive; at quiet and under reduced motion it does not move.'], ['paused', 'Timer pauses on hover/focus.'], ['many', 'On a low screen the region scrolls inside.']],
    role: 'status in a pre-existing live region; alert for errors', keyboard: 'Toast never steals focus; F6/landmark to reach actions; Escape dismisses focused toast.', sr: 'Message announced once.',
    dos: ['Name the object and the result.'], donts: ['"Success!" without content.', 'Covering the primary action at 375 px.'], cls: ['.ak-toast'],
  },
  Tooltip: {
    what: 'Short label or shortcut shown on hover and focus.', use: 'Naming icon buttons, adding shortcut keys.', avoid: 'Essential information, links or buttons inside (use Popover).',
    variants: [['label', 'Same text as aria-label.'], ['shortcut', 'Name + kbd.'], ['description', 'One sentence via aria-describedby.']],
    props: [['popover="hint" + anchor', '', 'Native where supported; CDK overlay fallback.'], ['id', '', 'Referenced by trigger.'], ['data-placement', 'inline-end', 'Beside the trigger instead of above it (Sidebar rail); flips to inline-start when there is no room.']],
    states: [['visible', 'After ~500 ms hover or immediately on focus; Escape hides.']], role: 'tooltip', keyboard: 'Shows on focus; Escape hides without moving focus.', sr: 'Via aria-labelledby or aria-describedby.',
    dos: ['Keep under ~80 characters.'], donts: ['Tooltips on disabled controls as the only reason.', 'Tooltips on touch as the only path.'], cls: ['.ak-tooltip'],
  },
  CommandPalette: {
    what: 'Keyboard-first launcher for pages, actions and records (Admin).', use: 'Power users jumping across Admin.', avoid: 'The only path to any feature.',
    variants: [['results', 'Grouped: pages, actions, records; match highlighted; shortcut shown.'], ['empty query', 'Recent and suggested items.'], ['no results', '"Search all requests for …" fallback.'], ['low screen', 'The key hints are hidden and the results keep the room.']],
    props: [['<dialog>', 'modal', ''], ['combobox + listbox', 'aria-activedescendant', 'APG combobox inside a dialog.'], ['Close button', 'in .ak-palette__input', 'Always there: touch has no Escape key.']],
    states: [['open', 'elevation-palette, scrim.'], ['active option', 'bg-hover + Enter hint.']],
    role: 'dialog + combobox + listbox', keyboard: 'Ctrl/⌘ K opens; Up/Down move; Enter runs; Escape closes and returns focus.', sr: 'Result count announced; group names read with options.',
    dos: ['Respect permissions: never list actions the user cannot run.'], donts: ['Overriding browser shortcuts other than Ctrl/⌘ K.'], cls: ['.ak-palette'],
  },
  Popover: {
    what: 'Non-modal panel anchored to its trigger, for short content and a few controls.', use: 'Share link, quick settings, filter panel.', avoid: 'Long forms (Dialog/page); plain hints (Tooltip).',
    variants: [['default', 'Title, content, actions.']],
    props: [['popover + anchor', '', 'Native where supported; CDK overlay fallback.'], ['role="dialog" aria-labelledby', '', ''], ['aria-expanded / aria-controls', 'trigger', '']],
    states: [['open', 'Overlay surface; focus moves in.'], ['flip', 'Flips when it does not fit.'], ['low screen', 'Below 480 px of height it takes the middle of the screen. The same holds for a .ak-menu opened as a popover.']],
    role: 'dialog (non-modal)', keyboard: 'Escape closes and returns focus; Tab leaves and closes.', sr: 'Title announced on open.',
    dos: ['Keep it under ~5 controls.'], donts: ['Popover inside popover.'], cls: ['.ak-popover'],
  },
  Drawer: {
    what: 'Side panel next to a list for record detail or a short edit; enters from the inline end.', use: 'Admin: look up a row and keep the list in view.', avoid: 'Long forms (page) or navigation (MobileDrawer).',
    variants: [['modal', 'Scrim; focus trapped.'], ['non-modal', 'No scrim; list stays usable; Escape closes.']],
    props: [['<dialog>', 'showModal() or show()', ''], ['aria-labelledby', 'title', '']],
    states: [['enter', 'Slides from the inline end (left in RTL); reduced motion: none.'], ['phone', 'Full width, stacked buttons.'], ['low screen', 'The panel scrolls as one and nothing stays pinned.']],
    role: 'dialog', keyboard: 'Escape closes; focus returns to the row that opened it. A body that can scroll needs tabindex="0", role="region" and a name, as in Dialog.', sr: 'Title announced.',
    dos: ['Put the record id above the title.'], donts: ['Drawer from a drawer.'], cls: ['.ak-sidepanel'],
  },
  ConsentBanner: {
    what: 'Cookie and tracking consent. Baseline: the privacy law of each market the product serves, chosen per product; GDPR wording when EU visitors are targeted. Copy is a template — legal review per product.', use: 'Public Web before any non-essential cookie runs.', avoid: 'Admin/APP internal tools without tracking.',
    variants: [['first visit', 'Reject and Accept equally prominent + Manage.'], ['settings', 'Per-purpose switches, all off by default; Necessary always on.']],
    props: [['role="region"', 'banner', 'Not modal; the page stays usable.'], ['consent record', 'version, time, choices', 'Stored server-side for audits.']],
    states: [['changed later', 'Footer link "Privacy settings" reopens settings.'], ['saved', 'Banner closes; nothing loads before consent.']],
    role: 'region + dialog (settings)', keyboard: 'Reachable early in tab order; does not trap.', sr: 'Heading "Your privacy".',
    dos: ['Same style for Accept and Reject.'], donts: ['Pre-ticked switches.', 'Cookie wall that blocks the site.'], cls: ['.ak-consent'],
  },
  BottomSheet: { what: "Short task or details sliding up from the bottom; primary action within thumb reach.", use: "Quick edits, filters, pickers on phones.", avoid: "Long forms (push a screen); critical confirmations (alert).", variants: [["task", "Title, content, primary action."], ["detents", "medium / large heights."]], props: [["@gorhom/bottom-sheet or Modal", "RN", ""], ["accessibilityViewIsModal", "true", ""]], states: [["dismiss", "Swipe down, scrim tap or Close button."], ["dirty", "Ask before discarding input."], ["long", "The sheet scrolls inside and the title row with Close stays in view; on a low screen (400% zoom) nothing is pinned."]], role: "dialog", keyboard: "Close button always present (dragging is never required).", sr: "Title announced; focus moves into the sheet.", dos: ["Keep content above the home indicator."], donts: ["Sheet on sheet."], cls: [".ak-sheet"] },
  ActionSheet: { what: "List of actions about one object from the bottom, with a separate Close.", use: "Row options, share/download/cancel.", avoid: "Navigation or forms.", variants: [["default", "Title names the object; destructive in danger color."]], props: [["ActionSheetIOS / custom sheet on Android", "RN", ""]], states: [["destructive", "Leads to a confirmation that names the consequence."], ["long", "The list scrolls inside and Close stays in view; on a low screen (400% zoom) nothing is pinned."]], role: "menu (in dialog)", keyboard: "Close last; Escape/back closes.", sr: "Title then items.", dos: ["Name the object in the title."], donts: ["More than 6 actions."], cls: [".ak-actionsheet"] },
  StickyActionBar: {
    what: 'Keeps the main action of a page in reach, with the amount or a short status beside it. Under the content of a narrow column it stays at the lower edge of the screen; in a wide column it is a side panel.', use: 'Ordering, confirming a visit, sending a long form: one main action that decides.', avoid: 'Several actions of equal weight (a toolbar), pages that fit the screen, navigation (TabBar).',
    variants: [['bottom (narrow column)', 'Sticks to the lower edge and takes its own room, so the end of the content is never hidden.'], ['side (column of 768 px and up)', 'A panel beside the content that stays near the top while the page scrolls.'], ['loading', 'The amount is a skeleton and the action waits.'], ['unavailable', 'The action has aria-disabled and a line that gives the reason and describes it.']],
    props: [['.ak-actionlayout > .ak-actionlayout__grid', 'wrapper', 'Holds the content (.ak-actionlayout__main) and then the bar; only a bar in this wrapper sticks.'], ['role="group" aria-label', '', 'Names the pair of amount and action.'], ['aria-live="polite" aria-atomic="true"', 'on .ak-actionbar__info', 'A changed total is read once.']],
    states: [['low screen (under 480 px high, also 400% zoom)', 'Does not stick: it is the last part of the page.'], ['typing on a touch screen', 'Does not stick while a text field has the focus, so the on-screen keyboard keeps the room.'], ['focus', 'A focused field or link is scrolled clear of the bar.'], ['safe area', 'The lower padding grows by the safe-area inset.'], ['print', 'A part of the page.']],
    role: 'group', keyboard: 'Comes after the content in the tab order; it holds no focus.', sr: '"Amount and confirmation, group"; a new total is read politely.',
    dos: ['One primary action.', 'Show the amount with its currency.', 'Say why the action is not available.'], donts: ['A bar over a dialog or a sheet.', 'A second fixed bar above the tab bar.'], cls: ['.ak-actionbar', '.ak-actionlayout'],
  },
};
