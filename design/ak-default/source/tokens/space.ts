// AK Default — tokens: space, radius, elevation, sizes, borders, layers, layout and density. Import tokens from ../model.ts, not from here.
import { PRIMS, inkOf } from './color.ts';

// ───────────────────────────────────────────── NON-COLOR
export const SPACE_SCALE = [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160];
export const SPACE_SEM: Record<string, [number, string]> = {
  'space-inset-xs': [4, 'Padding inside chips, badges, tight tags.'],
  'space-inset-sm': [8, 'Padding in compact (Admin) cells, menu items.'],
  'space-inset-md': [16, 'Default card/panel padding (Web, APP).'],
  'space-inset-lg': [24, 'Dialogs, feature cards, Admin page sections.'],
  'space-inset-xl': [32, 'Editorial cards, hero panels.'],
  'space-stack-xs': [4, 'Label → hint, icon → caption.'],
  'space-stack-sm': [8, 'Label → field; related lines.'],
  'space-stack-md': [16, 'Between form fields; paragraphs.'],
  'space-stack-lg': [24, 'Between groups inside a section.'],
  'space-stack-xl': [32, 'Between sub-sections; heading → content block.'],
  'space-stack-2xl': [48, 'Between major blocks (Admin, APP).'],
  'space-stack-3xl': [64, 'Between page sections in Admin/APP. Web uses space-section-*.'],
  'space-inline-xs': [4, 'Icon ↔ label in compact controls.'],
  'space-inline-sm': [8, 'Icon ↔ label in buttons; chip gaps.'],
  'space-inline-md': [12, 'Between buttons in a group.'],
  'space-inline-lg': [16, 'Between toolbar clusters.'],
  'space-inline-xl': [24, 'Between nav items (Web top nav).'],
};
// [name, value, usage, aliasOf?]
export type Row = [string, string, string, string?];
export const RADIUS: Row[] = [
  ['radius-none', '0px', 'Tables, full-bleed media, hairline rules.'],
  ['radius-xs', '2px', 'Kbd, checkbox (refined), tiny targets.'],
  ['radius-sm', '4px', 'Primitive: controls (refined personality).'],
  ['radius-md', '8px', 'Primitive: cards, popovers.'],
  ['radius-lg', '12px', 'Primitive: dialogs, sheets.'],
  ['radius-xl', '20px', 'Bottom-sheet top corners (APP), hero media.'],
  ['radius-full', '9999px', 'Pills, avatars, switches only.'],
  ['radius-control', '4px', 'Semantic: all form controls and buttons.', 'radius-sm'],
  ['radius-card', '8px', 'Semantic: cards, panels, popovers, menus, toasts.', 'radius-md'],
  ['radius-dialog', '12px', 'Semantic: dialogs, drawers, sheets.', 'radius-lg'],
  ['radius-pill', '9999px', 'Semantic: status pills, avatar, switch track.', 'radius-full'],
];
export type ShadowRow = { light: string; dark: string; hc: string; 'hc-dark': string; usage: string; aliasOf?: string };
// Elevation for a set of primitives: light shadows are tinted from that set's palette-neutral-12 (brand.neutral.temperature).
export function buildShadows(prims: Record<string, { hex: string }>): Record<string, ShadowRow> {
  const k0 = inkOf(prims);
  const sh = (al: number[]) => `0 ${al[0]}px ${al[1]}px rgba(${k0}, ${al[2]}), 0 ${al[3]}px ${al[4]}px rgba(${k0}, ${al[5]})`;
  const shd = (top: number, y: number, b: number, o: number) => `0 1px 0 rgba(255, 255, 255, ${top}) inset, 0 ${y}px ${b}px rgba(0, 0, 0, ${o})`;
  const SH: [string, string, string, string][] = [
    ['elevation-0', 'none', 'none', 'Flat. Default for cards (border instead).'],
    ['elevation-1', sh([1, 2, 0.06, 1, 1, 0.04]), shd(0.03, 1, 2, 0.3), 'Resting controls above content (segmented thumb, switch knob).'],
    ['elevation-2', sh([2, 4, 0.05, 4, 12, 0.06]), shd(0.04, 4, 12, 0.32), 'Raised cards on hover, sticky headers.'],
    ['elevation-3', sh([4, 8, 0.05, 12, 24, 0.08]), shd(0.05, 8, 24, 0.4), 'Menus, popovers, dropdowns, toasts.'],
    ['elevation-4', sh([8, 16, 0.06, 24, 48, 0.1]), shd(0.05, 16, 40, 0.48), 'Dialogs, drawers, bottom sheets.'],
    ['elevation-5', sh([12, 24, 0.08, 40, 80, 0.14]), shd(0.06, 24, 64, 0.56), 'Command palette, full-screen takeovers.'],
  ];
  const out: Record<string, ShadowRow> = {};
  for (const [k, l, d, u] of SH) out[k] = { light: l, dark: d, hc: 'none', 'hc-dark': 'none', usage: u };
  for (const [k, of, u] of [['elevation-raised', 'elevation-2', 'Semantic: raised cards, sticky headers.'], ['elevation-overlay', 'elevation-3', 'Semantic: menus, popovers, toasts.'], ['elevation-dialog', 'elevation-4', 'Semantic: dialogs, drawers, sheets.'], ['elevation-palette', 'elevation-5', 'Semantic: command palette.']])
    out[k] = { ...out[of], usage: u, aliasOf: of };
  return out;
}
export const SHADOW: Record<string, ShadowRow> = buildShadows(PRIMS);

export const SIZE: Row[] = [
  ['size-control-compact', '32px', 'Primitive: Admin control height (pointer contexts).'],
  ['size-control-default', '40px', 'Primitive: Web control height.'],
  ['size-control-touch', '48px', 'Primitive: APP and mobile-web control height.'],
  ['size-icon-sm', '16px', 'Icons in compact controls, inline with caption/body-sm.'],
  ['size-icon-md', '20px', 'Default icon in buttons, fields, nav (Web, Admin).'],
  ['size-icon-lg', '24px', 'APP icons, tab bar.'],
  ['size-icon-xl', '32px', 'Feature icons, permission priming, empty states.'],
  ['size-target-touch', '44px', 'Minimum touch target (mobile Web, touch density, coarse pointer; APP controls use size-control-touch). Grow hit area with padding.'],
  ['size-target-pointer', '24px', 'Minimum pointer target on every platform (WCAG 2.5.8), for small controls with a fine pointer: checkboxes, switches, ratings, tabs, segmented options, slider tracks and thumbs, chip remove buttons, table sort and group buttons, links in tables, link buttons, TopNav links, and standalone, breadcrumb, footer, error-summary and source links.'],
  ['size-stroke-icon', '1.5px', 'Icon stroke on the 24px grid.'],
  ['size-underline-offset', '0.18em', 'Link underline offset (relative to the text size).'],
  ['size-visually-hidden', '1px', 'Box of the screen-reader-only utility (.ak-sr-only). Never visible UI.'],
  ['size-mark', '18px', 'Checkbox and radio box.'],
  ['size-tooltip', '280px', 'Tooltip max inline size.'],
  ['size-popover', '320px', 'Popover, menu and combobox listbox min/max inline size.'],
  ['size-screen', '100dvh', 'Height of the screen as it is now, without the bars of a phone browser. Only for the height limit of a surface in the top layer that is placed beside its control; elsewhere use 100%.'],
  ['size-toast', '400px', 'Toast max inline size (full width below 768px).'],
  ['size-field', '480px', 'Max inline size of single text fields in forms.'],
  ['size-dialog-sm', '400px', 'Confirmation dialogs.'],
  ['size-dialog-md', '560px', 'Form dialogs (up to about six fields).'],
  ['size-dialog-lg', '720px', 'Rich dialogs; anything larger becomes a page.'],
  ['size-otp-tracking', '0.6em', 'Letter spacing that turns a single one-time-code input into evenly spaced digits.'],
  ['size-otp-digits', '6ch', 'Inline size of the six digits of a one-time code in the mono face (relative to the font; plus six × size-otp-tracking).'],
  ['size-avatar-xs', '24px', 'Avatar in dense rows and avatar groups.'],
  ['size-avatar-sm', '32px', 'Avatar in lists and tables.'],
  ['size-avatar-md', '40px', 'Avatar in cards and headers.'],
  ['size-avatar-lg', '64px', 'Avatar on profile pages.'],
  ['size-slider-track', '4px', 'Slider track thickness.'],
  ['size-slider-thumb', '20px', 'Slider thumb (hit area grows to the touch target on touch density).'],
  ['size-chart', '240px', 'Default plot height of reference charts.'],
  ['size-dash-length', '4px', 'Dash length of a dashed chart series (target, forecast).'], ['size-dash-gap', '3px', 'Gap between dashes of a dashed chart series.'],
  ['size-side-panel', '480px', 'Side drawer (Admin detail panel); full width below 768px.'],
  ['size-progress', '8px', 'Linear progress bar thickness.'],
  ['size-chat', '720px', 'Max inline size of the assistant chat column.'],
  ['size-logo', '32px', 'Logo strip item height.'],
  ['size-fab', '56px', 'Floating action button (APP).'],
  ['size-tabbar', '64px', 'Bottom tab bar height before the safe-area inset.'],
  ['size-grabber', '36px', 'Bottom sheet grabber width.'],
  ['size-phone', '390px', 'Reference phone width for APP previews and QA (not a layout limit).'],
  ['size-sidebar-expanded', '272px', 'Admin sidebar, expanded (was size-sidebar before 1.0.0).'],
  ['size-sidebar-rail', '64px', 'Admin sidebar, collapsed to an icon rail (labels move to tooltips).'],
  ['size-drawer', '320px', 'Mobile navigation drawer (max; never wider than 100% minus a 48px tap-out edge).'],
  ['size-palette', '640px', 'Command palette inline size.'],
  ['size-nav-panel', '560px', 'Top-nav disclosure panel max inline size.'],
];
export const BORDER: Row[] = [
  ['border-width-hairline', '1px', 'Hairline rules and dividers (1px everywhere; lightness, not sub-pixels, makes it fine).'],
  ['border-width-default', '1px', 'Card, field, button outlines.'],
  ['border-width-control', '1px', 'Form controls and buttons; HC modes override to 2px.'],
  ['border-width-strong', '2px', 'HC control borders; selected-state outlines.'],
  ['border-width-focus', '2px', 'Focus ring width (outer).'],
  ['focus-ring-offset', '2px', 'Gap between control and focus ring, filled by color-focus-ring-inner.'],
];
export const OPACITY: Row[] = [
  ['opacity-disabled-media', '0.48', 'Disabled images/media only. Text and controls use color-*-disabled.'],
  ['opacity-skeleton', '0.64', 'Skeleton shimmer peak.'],
  ['opacity-0', '0', 'Hidden (pre-enter state).'],
  ['opacity-100', '1', 'Visible.'],
];
export const BLUR: Row[] = [
  ['blur-sm', '8px', 'Sticky top bar backdrop (Web only) over a ≥ 92% opaque fill; off under prefers-reduced-transparency and in HC.'],
  ['blur-md', '16px', 'Scrim blur behind APP bottom sheets (optional); same fallbacks.'],
];
export const ZINDEX: Row[] = [
  ['z-base', '0', 'Normal flow.'], ['z-raised', '1', 'Overlapping card, sticky table column.'],
  ['z-sticky', '100', 'Sticky headers, top bar, Admin sidebar.'], ['z-dropdown', '1000', 'Menus, selects, comboboxes.'],
  ['z-overlay', '1100', 'Scrim.'], ['z-modal', '1200', 'Dialogs, drawers, sheets.'],
  ['z-popover', '1300', 'Popovers opened inside modals.'], ['z-toast', '1400', 'Toasts.'], ['z-tooltip', '1500', 'Tooltips (always top).'],
];
export const LAYOUT: Row[] = [
  ['bp-xs', '400px', 'Small phones: Web header moves its secondary action into the menu.'], ['bp-sm', '480px', 'Large phones.'],
  ['bp-md', '768px', 'Tablet: 8-column grid starts.'], ['bp-lg', '1024px', 'Desktop: 12 columns; Admin sidebar docks.'],
  ['bp-xl', '1280px', 'Admin primary width.'], ['bp-2xl', '1440px', 'Wide desktop; fluid type reaches max.'],
  ['bp-3xl', '1920px', 'Large screens: content stays capped.'],
  ['container-prose', '68ch', 'Article body (Latin).'],
  ['container-prose-ar', '36rem', 'Article body in Arabic (≈ 50–65 characters; rem because ch measures the Latin zero).'],
  ['container-content', '1200px', 'Default Web content width.'], ['container-wide', '1440px', 'Wide Web sections, Admin max content.'],
  ['container-full', '100%', 'Full-bleed media and bands.'],
  ['grid-columns-mobile', '4', '< 768px.'], ['grid-columns-tablet', '8', '768–1023px.'], ['grid-columns-desktop', '12', '≥ 1024px.'],
  ['grid-gutter-mobile', '16px', 'Column gap < 768px.'], ['grid-gutter-tablet', '24px', 'Column gap 768–1439px.'], ['grid-gutter-desktop', '32px', 'Column gap ≥ 1440px.'],
  ['grid-margin-mobile', '20px', 'Page side margin < 768px (logical inline).'], ['grid-margin-tablet', '32px', '768–1023px.'],
  ['grid-margin-desktop', '48px', '1024–1439px.'], ['grid-margin-wide', '80px', '≥ 1440px (Web editorial).'],
];
export const SECTION_SPACE: [string, number, number, string][] = [
  ['space-section-sm', 40, 64, 'Between related Web sections.'],
  ['space-section-md', 56, 96, 'Default vertical rhythm between Web page sections.'],
  ['space-section-lg', 72, 160, 'Hero → first section; before the footer CTA band.'],
];

// Density modifier (DS-11): compact = Admin, default = Web, touch = APP + mobile Web.
export const DENSITY: Record<string, { compact: string; default: string; touch: string; usage: string }> = {
  'density-control-height': { compact: '32px', default: '40px', touch: '48px', usage: 'Height of buttons, fields, selects.' },
  'density-control-padding-inline': { compact: '12px', default: '16px', touch: '20px', usage: 'Inline padding inside controls.' },
  'density-control-gap': { compact: '6px', default: '8px', touch: '8px', usage: 'Icon ↔ label gap inside controls.' },
  'density-icon-size': { compact: '16px', default: '20px', touch: '24px', usage: 'Icon size inside controls and list rows.' },
  'density-row-height': { compact: '36px', default: '48px', touch: '56px', usage: 'Table and list row height.' },
  'density-stack': { compact: '12px', default: '16px', touch: '16px', usage: 'Vertical gap between form fields.' },
  'density-inset': { compact: '12px', default: '16px', touch: '16px', usage: 'Card and cell padding.' },
  'density-text-body': { compact: '14px', default: '16px', touch: '16px', usage: 'Body text size (Admin uses body-sm metrics).' },
};
