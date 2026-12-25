// AK Default — card guidelines, family "buttons". Merged by ../docs.ts. FC: forced-colours text of a card that differs from FC_DEFAULT.
import type { Doc } from '../docs.ts';
export const FC: Record<string, string> = {
  SplitButton: 'Menu items show focus as a Highlight outline drawn inside the item (the inset shadow ring is dropped in forced colours).',
};
export const DOCS: Record<string, Doc> = {
  Button: {
    what: 'Triggers an action on the current page or submits a form. Label is a verb + noun in sentence case.',
    use: 'Any action the user starts: save, confirm, add, download.', avoid: 'Navigation to another page (use Link); toggling a setting that applies immediately (use Switch).',
    variants: [['primary', 'The one main action of a view or dialog (max one per region).'], ['secondary', 'Supporting actions next to primary.'], ['ghost', 'Low-emphasis actions in toolbars, toasts, table rows.'], ['destructive', 'Deletes, cancels or overwrites data; always paired with a confirmation or undo.'], ['link', 'Inline action that looks like text (rare).']],
    props: [['data-variant', 'primary | secondary | ghost | destructive | link', 'Visual weight.'], ['data-size', 'sm | (none) | lg', 'Steps one density down/up; default follows density.'], ['data-full', 'boolean', 'Full inline size (mobile primary).'], ['aria-busy', 'true', 'Loading: spinner + label stays, clicks ignored.'], ['aria-disabled', 'true', 'Unavailable but focusable; pair with aria-describedby reason.']],
    states: [['default', 'Token fill per variant.'], ['hover', 'bg-hover token.'], ['active', 'bg-active token; HC adds strong border.'], ['focus-visible', 'Two-tone focus ring.'], ['loading', 'Spinner (static under reduced motion), label reads "Saving…".'], ['disabled', 'Disabled tokens + visible reason.']],
    role: 'button (native <button>; type="submit" only for form submit).', keyboard: 'Enter and Space activate. Tab reaches aria-disabled buttons so the reason can be read.', sr: 'Name = visible label; busy announced via aria-busy; reason via aria-describedby.',
    dos: ['Use a specific verb + noun ("Confirm request").', 'Keep submit enabled and show field errors on press.', 'Put the primary action at the inline end of a footer (mirrors in RTL automatically).'],
    donts: ['"OK", "Submit", "Yes/No".', 'Two primary buttons in one region.', 'Native disabled without a reason.'], cls: ['.ak-btn', '.ak-spinner'],
  },
  IconButton: {
    what: 'Square button with an icon only. Always has an accessible name.', use: 'Dense toolbars, close, row actions, toggles like bold/pin.', avoid: 'Actions whose icon is not universally understood — use Button with text.',
    variants: [['ghost', 'Default in toolbars and rows.'], ['secondary', 'Needs a visible boundary.'], ['toggle', 'aria-pressed true/false for on/off tools.']],
    props: [['aria-label', 'string', 'Required name (or aria-labelledby a Tooltip).'], ['aria-pressed', 'true | false', 'Toggle state.'], ['data-size', 'sm | (none) | lg', 'sm: compact height (32 px) and 16 px icon, for dense rows; none: the density height; lg: touch height (48 px). In a touch context (coarse pointer, touch density, mobile Web) every size grows to at least 44 px, and to 48 px inside APP.']],
    states: [['hover / active / focus', 'As Button.'], ['pressed', 'Selected tokens.'], ['disabled', 'Disabled tokens; reason in tooltip AND visible nearby.']],
    role: 'button', keyboard: 'Enter/Space; toggles flip aria-pressed.', sr: 'Announces label and "pressed/not pressed".',
    dos: ['Pair with a Tooltip carrying the same name.', 'Mirror directional icons in RTL (arrows, chevrons, send).'], donts: ['Icon without name.', 'Mirroring non-directional icons (search, clock, check).'], cls: ['.ak-iconbtn'],
  },
  Link: {
    what: 'Navigates to another page or resource.', use: 'Inline text references, "View details", external docs.', avoid: 'In-page actions (use Button).',
    variants: [['inline', 'Underlined inside running text; exempt from the 44 px touch target (WCAG 2.5.8 inline exception), so the line box never grows.'], ['standalone', 'A link on its own line or in an action row (data-standalone): medium weight, hairline underline at rest and the strong underline on hover, may carry an icon; 44 px tall on a coarse pointer, at touch density and on mobile Web, 48 px in APP.'], ['external', 'Opens in a new tab: the external icon and a visible hint inside the link, .ak-link__hint "(opens in a new tab)" / "(يفتح في علامة تبويب جديدة)", so sighted and screen-reader users get the same words.']],
    props: [['href', 'URL', 'Required.'], ['data-standalone', 'boolean', 'Standalone styling.']],
    states: [['hover', 'link-hover color, thicker underline.'], ['focus-visible', 'Focus ring.'], ['visited', 'Same as default (product decision).']],
    role: 'link', keyboard: 'Enter activates.', sr: 'Link name must make sense out of context ("Request rules", not "here").',
    dos: ['Keep underline — color is never the only cue.'], donts: ['"Click here".', 'Links styled as buttons for actions.'], cls: ['.ak-link', '.ak-link__hint'],
  },
  ButtonGroup: {
    what: 'Joins related buttons into one shape. As a toggle group it switches a view (aria-pressed).', use: 'Export formats, view switches in toolbars.', avoid: 'Choosing a value in a form (SegmentedControl or Radio); unrelated actions.',
    variants: [['actions', 'role="group" with a name; each button acts on its own.'], ['toggle (toolbar)', 'role="toolbar"; one button pressed; arrows move focus (roving tabindex).']],
    props: [['role', 'group | toolbar', 'With aria-label.'], ['aria-pressed', 'true | false', 'Toggle state on each button.']],
    states: [['pressed', 'Selected fill + selected border.'], ['hover / focus', 'Raised above neighbours so the ring is never clipped.']],
    role: 'group or toolbar', keyboard: 'Toolbar: Tab enters once, Left/Right (mirrored in RTL) move, Space/Enter press.', sr: 'Group name, then button name and pressed state.',
    dos: ['Keep 2–5 buttons.', 'Use text labels; icon-only needs aria-label.'], donts: ['Mixing primary and secondary inside one group.'], cls: ['.ak-btngroup'],
  },
  SplitButton: {
    what: 'A default action plus a menu of related alternatives.', use: 'One common action with rare variants (save and send / save only).', avoid: 'Unrelated actions (use a menu button) or two equally common actions (two buttons).',
    variants: [['primary', 'Main action of the view.'], ['secondary', 'Supporting action.']],
    props: [['aria-haspopup="menu" aria-expanded', 'on the toggle', 'Toggle has its own name ("More save options").'], ['role="menu" / "menuitem"', 'popup', 'APG menu button pattern.'], ['data-destructive', 'menuitem', 'Danger text; still confirmed or undoable.']],
    states: [['menu open', 'Overlay surface; first item focused.'], ['item active', 'bg-hover + hairline.'], ['item disabled', 'Visible reason under the label.']],
    role: 'button + menu button (APG)', keyboard: 'Toggle: Enter/Space/Down opens and focuses first item; Up opens on last. Menu: Up/Down, Home/End, type-ahead, Enter activates, Escape closes and returns focus.', sr: 'Toggle announced "menu button, collapsed/expanded".',
    dos: ['Put the safest common action on the main button.'], donts: ['Hiding the only path to an action in the menu.'], cls: ['.ak-splitbtn', '.ak-menu'],
  },
  Spinner: { what: "Indeterminate progress for short waits (under about 2 seconds) inside a control or an area.", use: "Button busy state; refreshing a card or a value.", avoid: "Page loads and lists (use Skeleton); waits with a known length (use Progress); spinners over a whole page.", variants: [["inline", "Inside a button or next to a status message."], ["lg", "Inside a card or area."]], props: [["data-size", "'md' | 'lg'", "'md'"]], states: [["busy", "Owner has aria-busy; message in role=status; a busy button keeps its normal style and stays focusable (no aria-disabled), like Button."], ["reduced motion", "Static arc, no rotation."], ["forced colors", "The arc uses the text colour (CanvasText) and stays visible."]], role: "The spinner is aria-hidden; the owner carries aria-busy and a status message", keyboard: "Busy buttons stay focusable; repeated presses are ignored by the handler while aria-busy is true.", sr: "'Checking the file…' (status), not 'loading spinner'.", dos: ["Say what is happening, not 'Loading'."], donts: ["Disabling the button while busy (focus is lost and the label turns grey)."], cls: [".ak-spinner", ".ak-loading"] },
};
