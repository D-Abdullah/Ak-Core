// AK Default — card guidelines, family "navigation". Merged by ../docs.ts. FC: forced-colours text of a card that differs from FC_DEFAULT.
import type { Doc } from '../docs.ts';
export const FC: Record<string, string> = {
  Pagination: 'The current page is drawn in SelectedItem / SelectedItemText (forced-color-adjust: none) as well as aria-current, not by weight or tint alone.',
  MobileDrawer: 'The current item is drawn in SelectedItem / SelectedItemText with its start bar.',
};
export const DOCS: Record<string, Doc> = {
  Tabs: {
    what: 'Switches between views of the same object.', use: '2–7 peer views; state in the URL.', avoid: 'Steps of a process (Stepper) or unrelated pages (navigation).',
    variants: [['default', 'Underline indicator.'], ['with count', 'Badge after label.']],
    props: [['aria-selected', 'true | false', ''], ['aria-controls / aria-labelledby', 'ids', ''], ['aria-disabled + describedby', '', 'With reason.']],
    states: [['hover', 'Strong border underline.'], ['selected', 'border-selected underline, weight 600.'], ['disabled', 'Reason shown.'], ['overflow', 'Scrolls on narrow screens; never wraps.']],
    role: 'tablist / tab / tabpanel', keyboard: 'Arrows move focus (mirrored in RTL), Enter/Space activates (manual activation), Home/End.', sr: '"Tab x of n, selected".',
    dos: ['Keep input when switching tabs.', 'Mark tabs with errors.'], donts: ['Nested tabs.'], cls: ['.ak-tab', '.ak-tabs'],
  },
  Breadcrumbs: {
    what: 'Path to the current page in a 3+ level hierarchy.', use: 'Web catalogue, Admin record pages.', avoid: 'Flat sites; replacing the page title.',
    variants: [['full', 'All levels; separators mirror in RTL.'], ['mobile', 'Only "Back to <parent>".']],
    props: [['nav aria-label="Breadcrumb"', '', ''], ['aria-current="page"', 'last item', 'Text, not a link.']],
    states: [['hover', 'Primary text, solid underline.']], role: 'navigation', keyboard: 'Tab through links.', sr: 'Landmark name; current page announced.',
    dos: ['Use the page titles users see.'], donts: ['Session history as breadcrumbs.'], cls: ['.ak-breadcrumbs'],
  },
  Pagination: {
    what: 'Moves through long lists. Admin: numbered pages + range + page size. Web: load more with count. APP: infinite scroll with an end marker.', use: 'Lists over one screen.', avoid: 'Short lists; infinite scroll on pages with a footer users need.',
    variants: [['numbered (Admin)', '"Showing 21–40 of 248", prev/next, first/last, gaps; page size select.'], ['load more (Web)', 'Count + "Show 24 more projects"; focus moves to the first new item.'], ['end marker (APP)', '"That\'s all 180 requests".']],
    props: [['nav aria-label', '', 'Names what is paged.'], ['aria-current="page"', 'current page link', ''], ['URL', '?page= / ?cursor=', 'Back button and sharing restore the position.']],
    states: [['current', 'Selected fill + border + weight.'], ['edge', 'Prev/next aria-disabled at the ends.'], ['phone', 'Far pages hidden; prev/current/next stay.']],
    role: 'navigation', keyboard: 'Links in tab order.', sr: '"Page 2, current page".',
    dos: ['Keep page size per user.'], donts: ['Resetting to page 1 after a row action.'], cls: ['.ak-pagination', '.ak-page', '.ak-loadmore'],
  },
  Stepper: {
    what: 'Shows where the user is in one multi-step task.', use: 'Multi-step requests, onboarding, setup (3–6 steps).', avoid: 'Navigation between unrelated pages (Tabs).',
    variants: [['default', 'Label + status line per step.'], ['phone', 'Only the current label; "Step 3 of 4" text above.']],
    props: [['<ol>', '', 'Order is meaningful.'], ['aria-current="step"', 'current', ''], ['data-state', 'complete | error | upcoming', 'Icon + text status, never color alone.']],
    states: [['complete', 'Accent bar + check.'], ['current', 'Selected bar, bold.'], ['error', 'Danger bar + reason.'], ['upcoming', 'Neutral.']],
    role: 'list', keyboard: 'Completed steps may be links back; upcoming are text.', sr: 'Step x of n announced from the text line.',
    dos: ['Keep input when moving back.'], donts: ['Steps that lose data on back.'], cls: ['.ak-steps', '.ak-step'],
  },
  TopNav: {
    what: 'Web header: brand, main links, disclosure panels, language switch and one call to action. Below 1024 px it becomes a menu button that opens MobileDrawer.', use: 'Public web pages.', avoid: 'Admin (Sidebar).',
    variants: [['desktop', 'Links + disclosure panels (APG disclosure navigation, no ARIA menu roles).'], ['compact', 'Brand + CTA + menu button.']],
    props: [['a.ak-skip-link.ak-sr-only', 'right before the header', 'Points at the main content, which has tabindex="-1".'], ['nav aria-label="Main"', '', ''], ['aria-current="page"', 'link', 'Underline + primary text.'], ['popovertarget + .ak-navpanel[popover]', 'panel buttons', 'Opens and closes without script; the browser reports expanded. A product with its own script uses aria-expanded / aria-controls.'], ['.ak-topnav__menu with commandfor, command="show-modal" and popovertarget', 'menu button', 'Opens the MobileDrawer as a modal dialog. A browser without invoker commands needs the short script of the MobileDrawer card for that; without it the drawer is a popover.'], ['.ak-topnav__keep', 'an action', 'Stays in the header below the desktop width (hidden under 400 px when it is a button).'], ['lang / hreflang', 'language link', 'Label in the target language.']],
    states: [['hover', 'Primary text.'], ['panel open', 'Chevron turns; Escape closes and returns focus; outside click closes.'], ['below 1024 px', 'The links move into the menu; the menu button is always shown.']],
    role: 'banner + navigation', keyboard: 'Tab through; Enter/Space opens a panel; Escape closes.', sr: 'Main navigation landmark; expanded state.',
    dos: ['Max ~6 top-level items.', 'Sticky header must not hide focused content (WCAG 2.4.11).', 'A long brand name wraps to a second line on narrow screens; carry the full name in title (and in aria-label when the brand is a logo).'], donts: ['Hover-only panels.'], cls: ['.ak-topnav', '.ak-navpanel'],
  },
  MobileDrawer: {
    what: 'Modal navigation panel for phones and tablets, from the inline start.', use: 'TopNav below 1024 px.', avoid: 'Desktop; non-navigation content (Dialog or Sheet).',
    variants: [['open', 'Scrim, current page marked, CTA and language in the footer.']],
    props: [['<dialog popover closedby="any">', '', 'The markup of the TopNav card: show-modal gives focus trap and inert page. In a browser without invoker commands the script of this card does the same with showModal(); without the script the popover attribute still opens it.'], ['close button', 'commandfor + command="close", popovertarget + popovertargetaction="hide", autofocus', ''], ['nested section', '<details><summary class="ak-navitem">', 'Opens without script.'], ['aria-label', '"Menu"', '']],
    states: [['enter', 'Slide from inline start (left in LTR, right in RTL); reduced motion: no slide.'], ['nested section', 'A details element; the chevron turns when it is open.'], ['low screen (under 480 px high, also 400% zoom)', 'The whole drawer scrolls.'], ['browser without invoker commands', 'With the script of this card: modal, as elsewhere; it also closes when the window grows until the menu button is gone. Without the script: a popover, and the page behind it is not inert.']],
    role: 'dialog (modal)', keyboard: 'Focus to close button on open; Escape closes; focus returns to the menu button. A body in which Tab reaches all of the content, such as one with only enabled links and buttons, needs no tab stop of its own. Any other body that can scroll needs tabindex="0", for example one with text, with disabled buttons or with links that have tabindex="-1"; a nav element keeps its own role and name, any other body follows Dialog.', sr: '"Menu, dialog".',
    dos: ['Leave a tap-out edge (≥ 48 px).'], donts: ['Swipe-only close.'], cls: ['.ak-drawer', '.ak-navlist', '.ak-navitem'],
  },
  Footer: {
    what: 'Web page footer: link groups, contact, language and legal line.', use: 'Every public web page.', avoid: 'Primary navigation for key tasks.',
    variants: [['default', 'Brand with one sentence, link groups in auto-fit columns (one column on phones), legal line.'], ['legal line only', 'A landing or task page: .ak-footer__legal alone.']], props: [['<footer>', 'contentinfo', ''], ['.ak-footer__brand', '', 'Name and one sentence about the product.'], ['nav.ak-footer__cols aria-label', '', 'Names the link groups.'], ['h2 per group', '', 'Headings for screen-reader navigation.']],
    states: [['hover', 'Primary text + underline.']], role: 'contentinfo', keyboard: 'Tab through links.', sr: 'Footer landmark with headed groups.',
    dos: ['Phone numbers as tel: links, LTR.'], donts: ['Hiding legal links in a menu.'], cls: ['.ak-footer'],
  },
};
