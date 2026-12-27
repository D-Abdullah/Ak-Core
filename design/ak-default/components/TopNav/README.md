Web header: brand, main links, disclosure panels, language switch and one call to action. Below 1024 px it becomes a menu button that opens MobileDrawer.

- **Use it for:** Public web pages.
- **Don't use it for:** Admin (Sidebar).
- **Platforms:** Web · **ARIA pattern:** navigation + disclosure (mega-menu) · **Angular:** disclosure buttons + CDK a11y (no menu roles) · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| desktop | Links + disclosure panels (APG disclosure navigation, no ARIA menu roles). |
| compact | Brand + CTA + menu button. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| a.ak-skip-link.ak-sr-only | right before the header | Points at the main content, which has tabindex="-1". |
| nav aria-label="Main" |  |  |
| aria-current="page" | link | Underline + primary text. |
| popovertarget + .ak-navpanel[popover] | panel buttons | Opens and closes without script; the browser reports expanded. A product with its own script uses aria-expanded / aria-controls. |
| .ak-topnav__menu with commandfor, command="show-modal" and popovertarget | menu button | Opens the MobileDrawer as a modal dialog. A browser without invoker commands needs the short script of the MobileDrawer card for that; without it the drawer is a popover. |
| .ak-topnav__keep | an action | Stays in the header below the desktop width (hidden under 400 px when it is a button). |
| lang / hreflang | language link | Label in the target language. |

**States**

| State | Behaviour |
| --- | --- |
| hover | Primary text. |
| panel open | Chevron turns; Escape closes and returns focus; outside click closes. |
| below 1024 px | The links move into the menu; the menu button is always shown. |

**Accessibility** — Role: banner + navigation Keyboard: Tab through; Enter/Space opens a panel; Escape closes. Screen reader: Main navigation landmark; expanded state.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Max ~6 top-level items. Sticky header must not hide focused content (WCAG 2.4.11). A long brand name wraps to a second line on narrow screens; carry the full name in title (and in aria-label when the brand is a logo).  
**Don't:** Hover-only panels.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-default`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-canvas`, `--color-bg-hover`, `--color-bg-overlay`, `--color-bg-surface`, `--color-border-overlay`, `--color-border-selected`, `--color-border-subtle`, `--color-text-primary`, `--color-text-secondary`, `--container-wide`, `--density-control-height`, `--easing-standard`, `--elevation-overlay`, `--font-display`, `--font-size-heading-sm`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--motion-duration-feedback`, `--radius-card`, `--radius-control`, `--size-icon-sm`, `--size-nav-panel`, `--size-target-pointer`, `--space-16`, `--space-2`, `--space-4`, `--space-64`, `--space-8`, `--space-inline-lg`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xl`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`
