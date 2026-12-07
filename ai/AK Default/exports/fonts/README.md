# Self-hosted fonts — product contract

Products built on AK Default never hot-link Google Fonts (privacy: visitor IPs go to a third party, a GDPR risk confirmed by LG München, 20 Jan 2022; CSP: an extra origin). They ship subset WOFF2 files from their own origin.

1. Get the faces (all SIL OFL 1.1): IBM Plex Sans, IBM Plex Sans Arabic, IBM Plex Mono, Fraunces, Amiri. Pin the exact package versions in the product's lockfile (e.g. the `@fontsource/*` and `@fontsource-variable/fraunces` packages) — record them in `docs/COMPATIBILITY.md`.
2. Subset per script with the ranges in `font-face.css` (Arabic and Latin files are separate, so a page downloads only the script it shows).
3. Copy `font-face.css` into the app, keep the family names exactly (they match `--font-text`, `--font-display`, `--font-mono`).
4. Preload only the text face's 400 weight for the page's primary script: `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/ibm-plex-sans-arabic-arabic-400.woff2">`.
5. Ship per platform:

| Platform | Faces |
| --- | --- |
| Web | Plex Sans + Plex Sans Arabic 400/500/600/700, Fraunces (variable), Amiri 400/700, Plex Mono 400 |
| Admin | Plex Sans + Plex Sans Arabic 400/500/600, Plex Mono 400 |
| APP (expo-font) | Plex Sans + Plex Sans Arabic 400/500/600 |

Text faces use `font-display: swap`; display faces use `optional`, so a hero never shifts layout after first paint. The system Arabic fallbacks in the stacks keep first paint readable.
