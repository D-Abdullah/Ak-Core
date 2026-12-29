AK Default is the brand-neutral base design system of AK-Core. Every AK-Core product (public website, mobile app, admin dashboard) starts here and gets its own look by replacing **one brand layer**. Components are never edited to re-brand. It is Arabic (right to left) and English, in four modes, with tokens only.

Release: this folder holds `2.0.1`, which waits for the approval of the owner. The last approved release is `2.0.0` (2026-12-27, PD-186). The version and its status are in `source/tokens/release.ts`.

## Start: use it in a project
1. Copy `exports/` and serve the fonts as `exports/fonts/README.md` says. In this order, load `exports/fonts/font-face.css`, `exports/ak-default.css` (tokens and base) and `exports/ak-components.css`.
2. Set the switches on `<html>`: `dir="rtl|ltr"`, `lang="ar|en"`, `data-theme="light|dark|hc|hc-dark"` (leave it out to follow the system; a page with `data-ak-platform="web"` is light without it, even when the system is dark) and `data-ak-platform="web|app|admin"`.
3. Copy the markup of a component from `components/<Name>/preview.html`; its `README.md` beside it has the classes, attributes, states and keyboard path. `foundations/06-component-inventory.md` lists every component, and `foundations/12-recipes.md` says which ones make up a product.
4. Angular and Expo code to build on: `platforms/`. Browsers: Chrome and Edge 123, Safari 17.5, Firefox 125 (older Chrome, Edge and Safari: `governance/migration.md`, row "Browsers").

## Start: run a check

In `qa/`, with Node 22.18 or newer:

```sh
npm ci                                   # once
npx --no-install playwright install chromium   # once
npm run build                            # tokens, exports, cards and all build gates
npm run typecheck
node run.ts --only Button,Dialog         # browser checks of the named cards
```

`npm run all` runs everything, including `platforms/` (which needs its own `npm ci`). The full gate of a release, from the repository root, is `tooling/validators/ds-qa-round.sh <folder for the results>`.

## Start: add a component
1. Add its row to `source/inventory/<family>.ts` and its guideline to `source/docs/<family>.ts`.
2. Add the card `source/previews/<Name>.html.tpl`, and its styles in `source/css/`; a new CSS file also needs its line in `source/css/order.ts`.
3. Add the name to `qa/cards.json`, then run `npm run build`. Never edit a generated file by hand.
4. Run `node run.ts --only <Name>`. Write its accessibility tree with `node run.ts --aria --update --only <Name> --modes light`, and read the result before you keep it.
5. After the last change, `tooling/validators/ds-checksums.sh` writes `SHA256SUMS` again. A new component is not approved until the owner approves a release.

## How to design with AK Default
1. **Load the system, not values.** Use the CSS files above (`tokens.css` and `components/bundle.css` in a preview). In the Claude design-system artifact this folder is `project/`. A raw colour, length or duration in a component is a defect and the build fails on it.
2. **Use semantic tokens** (`color-*`, `space-*`, `density-*`, `radius-*`, `elevation-*`, `motion-*` and component tokens), never `palette-*`.
3. **Set the switches** above. APP is always touch density; Web and Admin may set `data-ak-density="compact|default|touch"`. Arabic is checked first, English second, never only one.
4. **Logical properties only:** `margin-inline-start`, `inset-inline-end`, `text-align: start`. A physical one on purpose carries `/* ak-lint: physical <reason> */`.
5. **One primary action per view.** Only it gets the accent fill; accent as text, border, focus or selection is fine. Signature colour covers at most 3% of a screen.
6. **Hierarchy from type and space first**, before colour, borders or shadows.
7. **Design every state:** default, hover, focus-visible, active, selected, disabled, loading, empty, error, success, offline, forbidden. A missing state is a defect.
8. **Never remove focus.** Keep the two-tone ring, and do not let sticky parts cover the focused element.
9. **Mark components** with `data-ak-component="<Name>"` and `data-ak-variant="<variant>"`.
10. **Real bilingual content**, no lorem ipsum: long Arabic names, large numbers, empty lists, phone numbers and emails inside Arabic. Use `foundations/09-sample-data.md` and `foundations/10-content-glossary.md`; isolate codes and numbers in Arabic with `<bdi dir="ltr">`.
11. **One page, one file** (`AK-CORE.md` 14.7): one `:root` token block, switches for theme, direction, locale, viewport and state, `data-ak-component` markers, and the meta tags `ak:page-id`, `ak:platform`, `ak:section`, `ak:catalog-version`, `ak:design-system-version` (the version in `source/tokens/release.ts`), `ak:states`. Prompts paste `exports/prompt-digest.txt`.

## Principles

| ID | Principle | Test |
| --- | --- | --- |
| P-01 | Content first | Without the decoration the page still works and its hierarchy survives |
| P-02 | Typography is the identity | In grayscale the hierarchy is clear from type and space |
| P-03 | Restraint | One accent hue, one accent-filled action per view, signature at most 3% |
| P-04 | Precision | Every spacing is a `space-*` token and edges align to the grid |
| P-05 | Calm motion | Each animation explains something; only loading loops; all reduce on request |
| P-06 | Every state designed | The card shows all states of rule 7 that apply |
| P-07 | Accessible by construction | WCAG 2.2 AA in four modes and both directions; keyboard path documented |
| P-08 | Fast by default | Only the needed font subsets; the largest element is text or an optimised image |
| P-09 | Bespoke, not generic | Passes the policy below |
| P-10 | Tokens only | No raw colour, size or duration in component CSS |

**Reject and redesign:** a recoloured SaaS template, a gradient hero with a floating screenshot, glassmorphism, bento grids or glow without purpose, purple-blue "AI" gradients, unrelated stock pictures, emoji as icons, everything centred, two accents, shadows everywhere, tiny grey text, desktop-only thinking, forgotten right-to-left, inconsistent radii or spacing, decorative loops.

**Accessibility:** targets are at least 48px in APP, 44px on touch screens and narrow Web, 24px with a fine pointer (the two exceptions: links inside running text, and a calendar day on a narrow phone, which is as wide as its column, about 41px at 320px, at full height); text survives 200% zoom and 320px width; modal layers trap focus and give it back; no meaning by colour alone.

## Brand layer

A product replaces the brand layer only: accent, signature, neutral temperature, typefaces, radius, spacing, motion level and motif. The slots, defaults, swap steps and checks are in `foundations/01-brand-layer.md`; the shape of a client brand is in `exports/brands/` (demos, never ship them).

## Where things are

| Path | Content |
| --- | --- |
| `source/` | Everything that is edited by hand: `tokens/` (the only values), `css/`, `previews/`, `docs/`, `inventory/`, `templates/`, `build.ts` |
| `foundations/` | Brand, colour, type, space, motion, icons, locale, samples, words, documents, recipes |
| `components/` | One card and guideline for each component (generated) |
| `exports/` | CSS, DTCG tokens (the only input for code generation), Expo theme, icons, illustrations, fonts, email, token map, prompt digest |
| `platforms/`, `qa/` | Reference code for Angular and Expo; the checks |
| `governance/` | [governance.md](governance/governance.md) (status, how AK-Core uses the system), [finding-codes.md](governance/finding-codes.md) (what a `DS-nn` code means) |

`exports/prompt-digest.txt` is reference data for a design prompt: the prompt includes it as clearly delimited data (for example inside a fenced block, or a tag that marks it as reference data), never as part of the model's own instructions.

## History
Versions, approvals and changes: [governance.md](governance/governance.md). Upgrading: [migration.md](governance/migration.md). Test reports: [qa-report.md](governance/qa-report.md).
