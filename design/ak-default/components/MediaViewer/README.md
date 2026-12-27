A large view of pictures and video over the page, built on the dialog, with previous and next, zoom, a counter and a caption.

- **Use it for:** Looking closely at pictures or video that belong to a page: a gallery, attachments, a document scan.
- **Don't use it for:** One picture that is already large enough, or content that needs other controls of the page at the same time.
- **Platforms:** all · **ARIA pattern:** dialog (modal) with a picture region · **Angular:** CDK Dialog · **React Native:** Modal + zoomable view

**Variants**

| Variant | Use when |
| --- | --- |
| pictures | Drawings, images or video, one at a time. |
| loading / error | data-state on the item; an `<img>` sets it by itself, for a video the product sets it. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| `<dialog id>` | opened with showModal() | Closing returns the focus to the element that opened it. |
| data-ak-view / data-ak-view-at | id, index | On any button that opens the viewer at an item. |
| data-zoom | 1 \| 2 | Set by the script. |
| data-ak-count | "#n of #total" | The words of the counter, per language. |

**States**

| State | Behaviour |
| --- | --- |
| first / last | The button that cannot move is aria-disabled. |
| zoomed | The stage scrolls; arrows and swipe move the picture, they do not change it. |
| loading | Spinner and words. |
| error | Reason and a retry button; the others still work. The viewer sends "ak-retry" and the focus moves to the picture area. |

**Accessibility** — Role: dialog (modal) Keyboard: Escape closes. Left and Right change the picture (swapped in right-to-left), Home and End go to the first and last, + and - zoom. Tab stays inside. Screen reader: The dialog is named; the counter is announced after a change, and so are loading and error; every picture has a text alternative.

**Forced colours** — The dialog keeps its border; buttons keep their borders and icons; a disabled button is GrayText.

**Do:** Give every picture an alternative and a caption. Give video captions.  
**Don't:** Autoplay with sound. A swipe as the only way to the next picture.

**Tokens used** (from `exports/ak-components.css`): `--border-width-focus`, `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-focus-ring`, `--color-text-secondary`, `--container-content`, `--size-dialog-md`, `--space-128`, `--space-16`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-sm`
