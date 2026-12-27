The visitor's own settings for text size, motion and contrast, and the skip link of a page. The choices stay in this browser and apply before the first paint.

- **Use it for:** A settings panel or page of a public site or a web app.
- **Don't use it for:** A switch that turns a device setting off: a choice only asks for more.
- **Platforms:** web · **ARIA pattern:** form with a radio group, checkboxes and a status · **Angular:** reactive form; load ak-preferences.js in index.html · **React Native:** — (device settings)

**Variants**

| Variant | Use when |
| --- | --- |
| settings form | Three settings and a status line. |
| skip link | .ak-skip-link with .ak-sr-only, the first stop of every page. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| data-ak-preferences | on the form | exports/web/ak-preferences.js looks after the controls inside it. |
| data-ak-pref | text \| motion \| contrast | On each control; the values are default, large, larger; reduce; more. |
| data-ak-msg-on, -off, -device | text | What the status line says after a change; -device when the device still asks for it. |
| data-ak-msg-unsaved | text, on the form | Added when the browser does not let the choice be saved. |
| data-ak-pref-status | on a role="status" | The status line. |
| .ak-container | on a wrapper | Split, key figures, card grid and page actions inside answer to its width. |

**States**

| State | Behaviour |
| --- | --- |
| without the script | The controls are disabled and a note says so; the device settings apply. |
| storage blocked | The choice works on this page; the status line says that it is not saved. |
| device asks too | Unchecking keeps the device setting and says so. |

**Accessibility** — Role: A form with a radio group, two checkboxes and role="status". Keyboard: Tab moves between the settings, arrow keys choose a text size, Space checks. The skip link is the first stop; Enter moves to the main content. Screen reader: Each control has a label; the status line speaks after a change.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Load ak-preferences.js in `<head>`, without defer or async. Write the labels and messages in the language of the page.  
**Don't:** Hiding the panel from people who use the device settings. Storing the choices on a server without telling the visitor.

**Tokens used** (from `exports/ak-components.css`): `--ak-hit`, `--border-width-control`, `--color-bg-surface-raised`, `--color-border-strong`, `--color-text-secondary`, `--radius-control`, `--size-target-pointer`, `--space-16`, `--space-8`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-md`, `--space-stack-xs`, `--z-toast`
