Every non-ready state of the Admin list page: loading, first use, no results, load failed, no access.

- **Use it for:** Reference when building any Admin list; each state keeps the page head and filters (the card omits the sidebar for space) and offers a way out; on first use the page-head action moves into the empty state, so one action shows once.
- **Don't use it for:** One generic "nothing here" for both empty and no-results; spinners over the page.
- **Platforms:** Admin · **ARIA pattern:** region per state; status/alert live regions · **Angular:** state templates · **React Native:** —

**Variants**

| Variant | Use when |
| --- | --- |
| loading | Skeleton in the shape of KPIs and table; filters stay; status announced. |
| first-use | Explains what will appear and offers the primary action. |
| no-results | Names the filter and offers Clear filters. |
| load-failed | Reason in plain words, filters kept, Reload, support reference. |
| no-access | Says which role is missing and who can grant it. |

**Attributes**

| Attribute | Values | Meaning |
| --- | --- | --- |
| state | 'ready' \| 'loading' \| 'first-use' \| 'no-results' \| 'load-failed' \| 'no-access' | 'ready' |

**States**

| State | Behaviour |
| --- | --- |
| ready | TemplateAdminList. |
| loading | aria-busy on the table region; status text announced. |
| first-use | Empty list, primary action Add a request. |
| no-results | Filters kept; Clear filters. |
| load-failed | role=alert; Reload; support reference. |
| no-access | Reason and Request access. |

**Accessibility** — Role: region per state; role=status for loading/no-results counts; role=alert for load failure Keyboard: Focus stays where it was; actions reachable by Tab. Screen reader: "Loading requests", "0 results" announced politely; load failure assertively.

**Forced colours** — System colours replace the tokens. Text, borders and icons stay visible; focus is the shared ring drawn as a Highlight outline; states are carried by text, borders, icons or SelectedItem, never by background, shadow or colour alone. Checked by the QA runner (forced-colours focus walk).

**Do:** Keep filters and search on error.  
**Don't:** Clearing the user's filters to hide an empty result.

**Tokens used** (from `exports/ak-components.css`): `--border-width-hairline`, `--color-bg-surface-sunken`, `--color-border-subtle`, `--color-feedback-danger-bg`, `--color-feedback-danger-border`, `--color-feedback-danger-icon`, `--color-feedback-success-bg`, `--color-feedback-success-border`, `--color-feedback-success-icon`, `--color-feedback-warning-bg`, `--color-feedback-warning-border`, `--color-feedback-warning-icon`, `--color-skeleton`, `--color-text-muted`, `--color-text-secondary`, `--container-prose`, `--duration-loop`, `--easing-standard`, `--radius-card`, `--radius-full`, `--radius-xs`, `--size-avatar-md`, `--size-dialog-md`, `--size-field`, `--size-icon-xl`, `--space-12`, `--space-128`, `--space-160`, `--space-20`, `--space-24`, `--space-4`, `--space-40`, `--space-64`, `--space-8`, `--space-96`, `--space-inline-sm`, `--space-inset-md`, `--space-inset-xl`, `--space-stack-sm`, `--space-stack-xs`
