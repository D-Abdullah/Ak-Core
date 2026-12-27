# Fonts of AK Default: product contract

The font files are in this folder. A product copies them and serves them from its own address. It never loads a font from another company's server: that would send the address of every visitor to a third party (a GDPR risk confirmed by LG München, 20 January 2022) and add an origin to the content security policy.

| File | What it is |
| --- | --- |
| `*.woff2` | The files for Web and Admin |
| `app/*.ttf` | The files for APP |
| `font-face.css` | The `@font-face` rules, generated from `fonts.json` |
| `fonts.json` | Each file with its package, version, address, size and SHA-256. The build compares every file with it |
| `LICENSES.md`, `licenses/` | The licence of each family |

## Web and Admin

1. Copy this folder to `/assets/fonts/` of the product, with `LICENSES.md` and `licenses/`. Admin leaves out Fraunces and Amiri.
2. Load `font-face.css` before `exports/ak-default.css`. The family names match `--font-text`, `--font-display` and `--font-mono`; do not change them.
3. Preload one file: the text face of the main language.
   - Arabic: `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/IBMPlexSansArabic-Regular.woff2">`
   - English: `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/IBMPlexSansVar-Roman-Latin1.woff2">`
4. A browser downloads only the files whose characters are on the page.

## APP

Load the six files of `app/` with `expo-font` and give the theme provider a function that turns a family and a weight into the name you registered. Android draws a weight only from its own file, so each weight has one.

The Expo theme (`exports/expo/theme.ts`) names **Fraunces** as `fontFamilies.display`, and the kit does not ship it for APP: `app/` holds IBM Plex only, and the Fraunces file of this folder is for the Web. This concerns the Latin `display2xl`, `displayXl` and `displayLg` styles (the Arabic ones use IBM Plex Sans Arabic). The components of the kit use none of them. An app that uses one does one of two things in the function that turns a family and a weight into a registered name:

- it returns the name of an IBM Plex Sans file for `Fraunces` (no new file; the weights 380 and 400 become Regular), or
- it loads a Fraunces file of its own, with its licence (`licenses/fraunces.txt`), and returns that name.

## Which faces per platform

| Platform | Faces |
| --- | --- |
| Web | IBM Plex Sans (variable, 100 to 700), IBM Plex Sans Arabic 400, 500, 600 and 700, IBM Plex Mono 400, Fraunces (variable), Amiri 400 and 700 (only for a brand that uses Amiri) |
| Admin | IBM Plex Sans (variable), IBM Plex Sans Arabic 400, 500 and 600, IBM Plex Mono 400 |
| APP | IBM Plex Sans and IBM Plex Sans Arabic 400, 500 and 600 |

## Rules

- **Do not change the files.** No subsetting, no conversion, no new name inside the file. "Plex" is a Reserved Font Name: a changed file may not carry it. The files of IBM are already split by script, so a page does not load what it does not show.
- **Do not install the font packages in a product.** The packages of IBM run a telemetry script after installation. The files here were taken from the archives without running anything.
- **Latin text covers Western Europe.** A product in a language with other letters (Polish, Turkish, Vietnamese) needs more files of the same package; ask for them, do not add them by hand.
- **Digits.** All digits of IBM Plex Sans have the same width, so numbers line up in tables. The digits of Fraunces and the Arabic-Indic digits of IBM Plex Sans Arabic do not: use neither in a column of numbers.

Text faces use `font-display: swap`. Until they arrive, `AK Text Fallback` (Arial, scaled to the width of IBM Plex Sans) stands in, so Latin lines break at almost the same words. Arabic text stands in with Noto Sans Arabic, scaled to IBM Plex Sans Arabic, where the system has it. Fraunces and Amiri use `optional`: a headline never moves after the first paint.
