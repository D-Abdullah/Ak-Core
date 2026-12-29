A list of notifications by day, opened from a bell that says how many are unread. A panel beside the bell on a wide screen, the whole screen on a phone, or a page of its own.

- **Use it for:** Products where things happen while the person is away: replies, questions, decisions on their requests.
- **Don't use it for:** The result of the action just taken (Toast), a message that needs an answer now (Dialog), a single banner (InAppNotification).
- **Platforms:** Web · Admin · APP · **ARIA pattern:** button + dialog (non-modal) / list; status for new ones · **Angular:** popover + CDK LiveAnnouncer · **React Native:** screen with a section list

**Variants**

| Variant | Use when |
| --- | --- |
| bell + panel | A popover; no script is needed to open and close it. |
| page | The same list without the popover attribute. |
| loading / empty / error | Skeleton rows; what will arrive here and a link to the settings; the reason and Try again. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| popovertarget | on the bell and on Close | Opens and closes the panel. |
| aria-label on .ak-bell | "Notifications, 3 unread" | The number is part of the name; the badge is hidden from screen readers. |
| data-unread | on .ak-notice | Dot, heavier title and the word Unread. |
| data-id | on .ak-notice | A new unread row above the known ones is announced once; older rows below are not. |
| aria-busy="true" | on .ak-notices__body, while the product loads the list | Rows that come then are counted and not announced. Within one step the order counts: add the loaded rows first, then remove it; rows added after that are announced as news. Set it before the first load: without it (the default) every new unread row is announced, the first load too. |
| data-ak-none / data-ak-some / data-ak-new / data-ak-many / data-ak-all | texts | The words of the bell and of the announcements, in the language of the page. |
| ak-notices-read | fired with the ids | The product saves what was read. |

**States**

| State | Behaviour |
| --- | --- |
| unread | Dot and weight, and the word Unread for screen readers: never colour alone. |
| filter Unread | Only unread rows and their days; says so when there are none. |
| marked as read | The focus moves to the next unread row. |
| new while open | Announced politely, once per notification; several at once are announced as one number. |
| phone or low screen | Takes the whole screen and scrolls inside. |

**Accessibility** — Role: dialog (non-modal) for the panel; lists with a day heading; status for announcements Keyboard: Enter or Space on the bell opens; Tab moves through the panel; Escape closes and returns to the bell. Arrows move between the two filter choices. Screen reader: "Notifications, 3 unread, button"; "New notification: ..." once.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Name the object in each title. Link each row to what happened.  
**Don't:** A number on the bell that never goes down. Announcing the whole list again.

**Tokens used** (from `exports/ak-components.css`): `--border-width-default`, `--border-width-hairline`, `--color-action-primary-bg`, `--color-bg-overlay`, `--color-bg-surface`, `--color-bg-surface-sunken`, `--color-border-overlay`, `--color-border-subtle`, `--color-text-primary`, `--color-text-secondary`, `--elevation-overlay`, `--font-weight-regular`, `--font-weight-semibold`, `--radius-card`, `--radius-pill`, `--size-screen`, `--size-side-panel`, `--space-16`, `--space-160`, `--space-2`, `--space-4`, `--space-64`, `--space-8`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-xs`, `--z-sticky`
