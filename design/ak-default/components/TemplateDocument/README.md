Long-form requirements document (BRS, PRD, SRS, TRD; a BRD is written as a BRS) built from system components only: header block, change log, numbered sections, requirement table, NFR table with metric/threshold/method/environment, traceability matrix, claim labels as StatusTags, ADR and risk callouts, open questions, owner-only sign-off. Rules: foundations/11-document-standards.md.

- **Use it for:** Any requirements, specification or project document rendered as a page or exported to PDF.
- **Don't use it for:** Marketing pages; documents without IDs, owners or statuses; client data inside AK-Core.
- **Platforms:** Web · **ARIA pattern:** main + region per table (caption, row/column headers) · **Angular:** route + standalone components · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| srs | Functional and non-functional requirements with traceability. |
| brs / prd / trd | Same layout; the section skeleton and owned ID types change (foundation 11). |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| header block | DescriptionList | Document, Product, Owner, Version, Date, Status, Owns, Related, Standards. |
| requirement table | Table with row headers | ID, Statement, Rationale, Source, Priority, Acceptance (Given/When/Then + verification method T/I/A/D), Owner, Status. |
| NFR table | Table with row headers | ID, Quality characteristic (ISO/IEC 25010), Statement, Metric, Threshold, Method, Environment, Status; sample thresholds carry ASSUMPTION. |
| claim label | StatusTag | VERIFIED `<date>` `<source>` / PARTIALLY_VERIFIED / UNVERIFIED / ASSUMPTION / CONTRADICTORY; text always. |

**States**

| State | Behaviour |
| --- | --- |
| draft | Warning tag in the head; sign-off pending. |
| signed off | Owner, date and scope recorded in the sign-off block; never set by the author. |
| print | Breadcrumbs and page actions hidden; each table row stays on one page. |
| loading | Skeleton in the document shape; status announced. |
| empty | No requirements yet; says what to add first. |
| load-failed | role=alert, nothing changed, Reload and a support reference. |
| no-access | Names the role that can grant access. |

**Accessibility** — Role: main; each table is a labelled, focusable scroll region named by its section heading (or a caption when no heading names it) Keyboard: Tab reaches each scrollable table, then the two actions; nothing else is interactive. Screen reader: Headings give the outline; tables read with row and column headers; status text is read, colour is extra.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Number sections and keep IDs stable; cite IDs owned by other documents instead of copying them. Give every NFR a metric, threshold, method and environment.  
**Don't:** Vague words without numbers (fast, easy, user-friendly). Marking anything VERIFIED without a date and a source.

**Tokens used** (from `exports/ak-components.css`): `--ak-grid-col1`, `--ak-grid-col2`, `--ak-grid-ring`, `--ak-hit`, `--border-width-default`, `--border-width-focus`, `--border-width-hairline`, `--border-width-strong`, `--color-bg-canvas`, `--color-bg-hover`, `--color-bg-selected`, `--color-bg-surface`, `--color-bg-surface-raised`, `--color-bg-surface-sunken`, `--color-border-default`, `--color-border-selected`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-danger-text`, `--color-feedback-info-bg`, `--color-feedback-info-border`, `--color-feedback-info-icon`, `--color-feedback-info-text`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-success-text`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-feedback-warning-text`, `--color-focus-ring`, `--color-focus-ring-inner`, `--color-text-muted`, `--color-text-primary`, `--color-text-secondary`, `--density-control-height`, `--density-inset`, `--density-row-height`, `--density-text-body`, `--focus-ring-offset`, `--font-size-caption`, `--font-text`, `--font-weight-medium`, `--font-weight-semibold`, `--radius-card`, `--radius-xs`, `--size-icon-sm`, `--size-target-pointer`, `--size-visually-hidden`, `--space-128`, `--space-160`, `--space-2`, `--space-32`, `--space-4`, `--space-40`, `--space-48`, `--space-64`, `--space-8`, `--space-inline-md`, `--space-inline-sm`, `--space-inline-xs`, `--space-inset-lg`, `--space-inset-md`, `--space-inset-sm`, `--space-inset-xl`, `--space-stack-lg`, `--space-stack-md`, `--space-stack-sm`, `--tone-bg`, `--tone-border`, `--tone-icon`, `--z-raised`
