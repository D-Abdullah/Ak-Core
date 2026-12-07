---
name: independent-ds-qa
description: Method for independently QA-ing a design system or UI built on one: reproducible build, checksums, axe in four modes and both directions, keyboard and forced-colors walk, contrast of hover/pressed states, reflow 320/390/640, target size, RTL, bilingual copy, docs consistency and honest statuses. Use before a design-system release, after component changes, or when asked to audit UI quality. Not for writing or fixing UI.
---
# Independent design-system QA

The reviewer is never the writer. Run this method in a fresh context (the `ds-tech-auditor` and `ds-design-auditor`
subagents use it) and work in a scratch copy, never in the source tree.

## Checklist (each item → PASS/FAIL with evidence path)

1. Reproducible build: copy the design system to `mktemp -d`, run its documented build with pinned tools; compare against the
   release checksum list (`sha256sum -c`). Record every difference.
2. Install QA tooling only from lockfiles (`npm ci`); browsers from the pinned Playwright version.
3. Automated accessibility: axe on every card/template in light, dark, hc, hc-dark × rtl, ltr. Zero violations is the bar.
4. ID references: every `aria-labelledby`, `aria-describedby`, `aria-controls`, `for` and `href="#…"` resolves.
5. Keyboard walk incl. forced colors: logical order, visible two-tone focus, no traps, Escape closes overlays, focus restored.
6. Contrast of default, hover, pressed, disabled and focus states in all four modes (text 4.5:1, large/UI 3:1).
7. Reflow at 320, 390 and 640 CSS px: no horizontal scroll, no clipped content; target size ≥ 24×24 CSS px.
8. RTL: logical properties only, mirrored icons where meaningful, bidi-safe numbers, phones and emails.
9. Copy: Arabic and English both real, consistent with the glossary, no lorem ipsum, edge cases present.
10. Docs consistency: README, governance, QA report, inventory and generated files agree on versions, counts and statuses;
    PLANNED items are not presented as done.

## Output

Findings table (id, severity blocker|major|minor|nit, file, line, title, evidence, recommendation, testToProve, confidence),
the checklist with PASS/FAIL and evidence paths, and the exact commands run. Full logs are evidence; summaries are not.
