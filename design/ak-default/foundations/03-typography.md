# Typography

Typography is the identity of AK Default. Hierarchy is built from the scale, weight and space before color.

## Families

| Role | Latin | Arabic | License | Use |
| --- | --- | --- | --- | --- |
| Text / UI (`--font-text`) | IBM Plex Sans (variable, 100–700) | IBM Plex Sans Arabic 400 / 500 / 600 / 700 | SIL OFL 1.1 | Everything: UI, body, headings, tables. One family for both scripts, so mixed lines look even. |
| Display (`--font-display`) | Fraunces (variable, opsz 9–144) | IBM Plex Sans Arabic 600; Amiri 400 / 700 as the other choice | SIL OFL 1.1 | Web hero and editorial section titles only. |
| Mono (`--font-mono`) | IBM Plex Mono 400 | falls back to IBM Plex Sans Arabic | SIL OFL 1.1 | Codes, IDs, hashes, keyboard keys. |

Each stack lists the Latin face first and the Arabic face second, so in a mixed sentence each script renders in its own face. The fonts of the system follow, so the first paint is readable before the files arrive.

**The Arabic headline is a brand choice** (`brand.typeface.display`). The default, IBM Plex Sans Arabic, is a clear sans for product pages. Amiri is a Naskh that reads like a printed page; it suits a brand that publishes long reads. A product switches with one value, `font-display` in its theme, and changes nothing else:

`"Fraunces", "Amiri", "Noto Naskh Arabic", Georgia, "Times New Roman", serif`

The build writes it as `--font-display` and as `--font-display-ar`. The home, public and account pages set Arabic headlines in the text face from end to end, and ask for `--font-display-ar` first; a style sheet written by hand states both.

Sizes, weights and line heights stay the same: `font-face.css` draws Amiri at 112 %, because its letters are smaller. The TypeSpecimen card shows both.

**Loading (decision C-07, ADR-0022).** The files are in `exports/fonts/`, unmodified, with their licences. Products serve them from their own address; neither a product nor a card of this system asks another server for a font. Text faces use `font-display: swap`, display faces `optional`. Preload only the text face of the main language. How to copy them: `exports/fonts/README.md`.

| Platform | Faces to ship |
| --- | --- |
| Web | IBM Plex Sans (variable), IBM Plex Sans Arabic 400/500/600/700, IBM Plex Mono 400, Fraunces (variable), Amiri 400/700 only for a brand that uses it |
| Admin | IBM Plex Sans (variable), IBM Plex Sans Arabic 400/500/600, IBM Plex Mono 400 — no display faces |
| APP | IBM Plex Sans + IBM Plex Sans Arabic 400/500/600 as TTF (`exports/fonts/app/`, bundled with expo-font) — no display faces |

## Scale

Web sizes are fluid between 360 and 1440 viewport widths (`var(--font-size-<style>)`, enabled by `data-ak-platform="web"`). APP uses the fixed sizes of the style classes; Admin sets body copy in `body-sm` and steps every heading down one level (page title `heading-lg`, section `heading-md`, card `heading-sm`). Arabic sizes and line heights apply automatically under `:lang(ar)`.

The jump between a headline and its text is clear at every width: a page title is twice the size of the body on a phone and two and a half times on a desktop. Each heading step is at least 1.15 times the next one.

| Style | Family | Latin size (360→1440) | Latin LH | Tracking | Arabic size | Arabic LH | Weight | Use |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `display-2xl` | display | 44→96px | 1.02 | -0.022em | 40→80px | 1.4 | 380 / ar 600 | Web hero headline only. One per page. |
| `display-xl` | display | 40→76px | 1.05 | -0.018em | 36→64px | 1.4 | 380 / ar 600 | Web section openers on editorial pages. |
| `display-lg` | display | 34→60px | 1.08 | -0.015em | 32→52px | 1.4 | 400 / ar 600 | Web numbered section titles; pricing headline. |
| `heading-xl` | text | 32→40px | 1.15 | -0.012em | 32→40px | 1.45 | 600 / ar 600 | Page title (Admin, APP large title, Web content pages). |
| `heading-lg` | text | 26→32px | 1.2 | -0.008em | 26→32px | 1.5 | 600 / ar 600 | Section heading (h2). |
| `heading-md` | text | 21→24px | 1.3 | -0.004em | 22→25px | 1.55 | 600 / ar 600 | Sub-section, dialog title, card title (Web). |
| `heading-sm` | text | 18→18px | 1.4 | 0em | 19→19px | 1.6 | 600 / ar 600 | Card title (Admin), group label. |
| `body-lg` | text | 18→20px | 1.6 | 0em | 19→21px | 1.8 | 400 / ar 400 | Editorial lead paragraphs, article body (Web). |
| `body-md` | text | 16→16px | 1.55 | 0em | 17→17px | 1.75 | 400 / ar 400 | Default body and UI text (Web, APP). |
| `body-sm` | text | 14→14px | 1.5 | 0em | 15→15px | 1.7 | 400 / ar 400 | Admin default body, table cells, secondary text. |
| `caption` | text | 12→12px | 1.4 | 0.005em | 13→13px | 1.6 | 400 / ar 400 | Captions, timestamps, helper text. |
| `label` | text | 13→13px | 1.3 | 0.01em | 14→14px | 1.5 | 500 / ar 500 | Form labels, compact button text, tabs, badges. |
| `overline` | text | 11→12px | 1.3 | 0.08em | 13→13px | 1.5 | 600 / ar 600 | Section eyebrow with numbered marker (01 —). Latin uppercase; Arabic never. |
| `mono-md` | mono | 13→14px | 1.55 | 0em | 13→14px | 1.7 | 400 / ar 400 | Code, IDs, keys, hashes. |

## Arabic rules

- Text and small headings are up to 2px larger in Arabic, because the letters read smaller at the same size. Large headings have the same size. Display sizes are smaller than in Latin: a semibold sans is heavier than Fraunces at the same size.
- Arabic lines are taller (body 1.70–1.80, headings 1.45–1.60, display 1.40), so dots and marks have room. In a box that cuts what leaves it (`overflow: hidden`, an ellipsis), the line height is at least 1.65: the dots of a final yeh reach 0.45em below the line. The QA gate fails when a box cuts them.
- Never letter-space Arabic, never uppercase logic. No false bold or italic: the base layer sets `font-synthesis: none`, so a weight without a file is not faked. The one exception: no italic file ships, so the browser slants `em`, `i`, `cite` and `dfn` in a text that is not Arabic. No kashida stretching for justification; set Arabic ragged (`text-align: start`).
- Emphasis in Arabic = weight (600) or color role, not italics. The base layer gives these four elements the weight under `:lang(ar)`.
- 700 is the heaviest file of IBM Plex Sans Arabic. In a paragraph or a heading that is already 700, `strong` and `b` cannot stand out by weight: they look like the words around them. Do not use them there. Write the words as `em`, which the base layer draws lighter in such a text, or as `mark`, which has a background of its own.

## Mixed direction and numerals

- Wrap Latin brand names inside Arabic in `<bdi>`; phones, emails, amounts and codes in `<bdi class="ak-ltr">` (no wrapping) or `.ak-ltr-wrap` for long URLs.
- Western digits (0–9) are the default in both languages for UI, data and prices; a product may switch Arabic locales to Arabic-Indic digits (٠–٩) through its i18n formatter, never by changing fonts.
- Tables, prices, timers and KPIs use `.ak-num`. All digits of IBM Plex Sans have the same width, so columns line up. The digits of Fraunces and the Arabic-Indic digits of IBM Plex Sans Arabic do not: a single large figure may use Fraunces, a column never. Currency format follows `Intl.NumberFormat` for the locale (`¤12,450.00` in English, `12,450.00 ¤` in Arabic for the sample currency `XXX` — DS-43; products set their own currency).

## Measure and links

- Reading width: `container-prose` (68ch) for Latin, `container-prose-ar` (36rem) for Arabic; never wider than 75 / 65 characters.
- One `h1` per page; never skip heading levels for size — pick the level for structure and the style class for look.
- Links: `color-text-link`, underlined at `--size-underline-offset`, hairline → 2px on hover. Color alone never marks a link.
- Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty` (progressive: Firefox ignores `pretty`).
