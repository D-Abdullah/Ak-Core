# Typography

Typography is the identity of AK Default. Hierarchy is built from the scale, weight and space before color.

## Families

| Role | Latin | Arabic | License | Use |
| --- | --- | --- | --- | --- |
| Text / UI (`--font-text`) | IBM Plex Sans 300–700 (+ italic 400) | IBM Plex Sans Arabic 300–700 | SIL OFL 1.1 | Everything: UI, body, headings, tables. Same superfamily → matched metrics and color in mixed runs. |
| Display (`--font-display`) | Fraunces (variable, opsz 9–144, wght 300–700) | Amiri 400 / 700 | SIL OFL 1.1 | Web hero and editorial section titles only. High-contrast optical serif ↔ classical high-contrast Naskh: contrast pairs with contrast. |
| Mono (`--font-mono`) | IBM Plex Mono 400 / 500 | falls back to Plex Sans Arabic | SIL OFL 1.1 | Codes, IDs, hashes, keyboard keys; numeric columns when alignment beats `.ak-num`. |

Each stack lists the Latin face first and the Arabic face second, so in a mixed sentence each script renders in its own face. Fallbacks after the brand faces are system Arabic UI fonts (Segoe UI, Geeza Pro, Noto Sans Arabic, Tahoma) so first paint is readable before web fonts arrive.

**Loading (decision C-07).** This design system's own previews load the faces from Google Fonts. **Products never do**: hot-linking sends visitor IPs to a third party (GDPR risk in eu/uk) and adds a CSP origin. Products self-host subset WOFF2 with `exports/fonts/font-face.css` (unicode-range split Arabic / Latin; text faces `font-display: swap`, display faces `optional`) and preload only the text face's 400 weight for the page's primary script.

| Platform | Faces to ship |
| --- | --- |
| Web | IBM Plex Sans + Plex Sans Arabic 400/500/600/700, Fraunces (variable), Amiri 400/700, Plex Mono 400 |
| Admin | IBM Plex Sans + Plex Sans Arabic 400/500/600, Plex Mono 400 — no display faces |
| APP | IBM Plex Sans + Plex Sans Arabic 400/500/600 (bundled with expo-font) — no display faces |

## Scale

Web sizes are fluid between 360 and 1440 viewport widths (`var(--font-size-<style>)`, enabled by `data-ak-platform="web"`). APP uses the fixed sizes of the style classes; Admin sets body copy in `body-sm` and steps every heading down one level (page title `heading-lg`, section `heading-md`, card `heading-sm`). Arabic sizes and line heights apply automatically under `:lang(ar)`.

{{TYPE}}

## Arabic rules

- Arabic reads smaller at the same nominal size: Arabic styles are equal or up to 4px larger (body and UI +1px) and use taller line heights (body 1.70–1.80, headings 1.45–1.60, display 1.35–1.40) so dots and marks never clip.
- Never letter-space Arabic, never uppercase logic, never synthetic bold or italic (Amiri has 400/700 only — display Arabic stays 400 or 700). No kashida stretching for justification; set Arabic ragged (`text-align: start`).
- Emphasis in Arabic = weight (600) or color role, not italics.

## Mixed direction and numerals

- Wrap Latin brand names inside Arabic in `<bdi>`; phones, emails, amounts and codes in `<bdi class="ak-ltr">` (no wrapping) or `.ak-ltr-wrap` for long URLs.
- Western digits (0–9) are the default in both languages for UI, data and prices; a product may switch Arabic locales to Arabic-Indic digits (٠–٩) through its i18n formatter, never by changing fonts.
- Tables, prices, timers and KPIs use `.ak-num` (tabular, lining figures). Currency format follows `Intl.NumberFormat` for the locale (`¤12,450.00` in English, `12,450.00 ¤` in Arabic for the sample currency `XXX` — DS-43; products set their own currency).

## Measure and links

- Reading width: `container-prose` (68ch) for Latin, `container-prose-ar` (36rem) for Arabic; never wider than 75 / 65 characters.
- One `h1` per page; never skip heading levels for size — pick the level for structure and the style class for look.
- Links: `color-text-link`, underlined at `--size-underline-offset`, hairline → 2px on hover. Color alone never marks a link.
- Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty` (progressive: Firefox ignores `pretty`).
