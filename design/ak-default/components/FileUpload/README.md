Choose or drop files; limits shown before choosing; each file shows progress, success or a fixable error.

- **Use it for:** Images, contracts, member lists.
- **Don't use it for:** Very large media pipelines (resumable uploader).
- **Platforms:** all · **ARIA pattern:** group (input type=file) + list + progressbar · **Angular:** native input type=file, CDK drag-drop · **React Native:** expo-document-picker

**Variants**

| Variant | Use when |
| --- | --- |
| drop zone | Drag + real file input (label link). |
| file list | done / uploading / error rows with remove or cancel. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| accept / multiple |  | Same limits checked on the server. |
| labelled remove buttons | "Remove `<file name>`" |  |

**States**

| State | Behaviour |
| --- | --- |
| dragover | Selected border + fill. |
| error | Danger row + reason + fix. |
| uploading | Progress + cancel. |

**Accessibility** — Role: group (input type=file) Keyboard: The file button is focusable; drag is never required (WCAG 2.5.7). Screen reader: Each file result announced politely.

**Forced colours** — The drop zone shows the focus of its hidden file input as a Highlight outline.

**Do:** Keep good files when one fails.  
**Don't:** Rejecting after the whole batch uploads.

**Tokens used** (from `exports/ak-components.css`): `--border-width-control`, `--border-width-default`, `--border-width-focus`, `--color-bg-selected`, `--color-bg-surface`, `--color-border-default`, `--color-border-selected`, `--color-border-strong`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-icon`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--focus-ring-offset`, `--input-border-invalid`, `--radius-card`, `--radius-control`, `--size-icon-lg`, `--space-2`, `--space-4`, `--space-inline-sm`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-stack-xs`
