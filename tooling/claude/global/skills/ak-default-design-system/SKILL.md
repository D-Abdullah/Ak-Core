---
name: ak-default-design-system
description: Use for any UI, page, screen, component, design, theming, RTL/Arabic layout, design-token or Claude Design prompt work, in any project, unless the project names a different design system. Applies the AK Default design system (tokens only, component cards, four modes, Arabic-first RTL). Do not use for backend-only or non-visual tasks.
---
# AK Default design system

AK Default is the default design system for every product unless a project says otherwise.

## Locate it (never hard-code a personal path)

1. `$AK_DEFAULT_DS_DIR` if set.
2. Else the first line of `${XDG_CONFIG_HOME:-$HOME/.config}/ak-default/path` (one absolute path).
3. Else, inside an AK-Core-based repository: `design/ak-default/` at the repository root.
If none resolves, say so and ask for the path; do not invent tokens or components.

## Use it

1. Read `<DS>/README.md` sections "How to design with AK Default", "Principles" and "Brand layer" before producing UI.
2. For prompts to Claude Design or another generator, paste `<DS>/exports/prompt-digest.txt` verbatim.
3. Load `<DS>/exports/ak-default.css` (tokens + components). Reference CSS custom properties only; a raw color, size or
   duration literal in a component is a defect. Use semantic tokens, never `palette-*` directly.
4. Follow the component card in `<DS>/components/<Name>/` for every component that has one. Components listed as PLANNED in
   `<DS>/foundations/06-component-inventory.md` have no approved look: build them from tokens and rules, and flag them as unreviewed.
5. Set `data-theme` (light|dark|hc|hc-dark), `dir`, `lang` and `data-ak-platform` on `<html>`; logical properties only;
   Arabic RTL first, English LTR second; design every state; never remove focus.
6. Re-branding replaces only the brand layer; components are never edited to re-brand.
7. Report the design-system version you used (from `<DS>/README.md` first line or `<DS>/VERSION`).

Validate significant UI work with an independent reviewer; in AK-Core-based repositories use the project's `independent-ds-qa` skill and `ds-*` auditor subagents.
