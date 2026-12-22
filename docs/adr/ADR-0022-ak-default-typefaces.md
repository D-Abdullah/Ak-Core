# ADR-0022: Typefaces of AK Default 2.0 and their licences

Status: accepted by the owner on 2026-12-22 (PD-078) · Date: 2026-12-20
Deciders: owner (decides), Claude (draft) · Related: CR-031 (Q3), D-RD-494, D-RD-498, PRB-DS-017, CR-008, `AK-CORE.md` 16.3

## Context and problem

AK Default names five typefaces but ships no font files. Its QA therefore runs on fallback fonts (PRB-DS-017). D-RD-498 asks for open-licence variable families, one Latin and one Arabic, self-hosted. `AK-CORE.md` 16.3 asks for subset WOFF2 files per script from the product's own origin (CR-031, C-8).

Two facts limit the choice:

- The npm package `@ibm/plex-sans-arabic` has static weights only.
- "Plex" is a Reserved Font Name. The OFL FAQ says that removing glyphs is a modification and "would not normally allow the use of RFNs". The advice in `exports/fonts/README.md` (take the `@fontsource` packages and subset them) is therefore unsafe for Plex.

## Decision drivers

| Driver | Weight |
|---|---|
| Arabic and Latin designed as one family | 30 |
| Licence is clear for a public repository and for products | 20 |
| Little change for 1.x users (metrics, look) | 20 |
| Variable files, as D-RD-498 asks | 15 |
| Download size | 15 |

## Considered options

- **A. IBM Plex from IBM's own packages.** Latin variable, Arabic static, files unmodified.
- **B. Inter and Noto Sans Arabic**, both variable, from Fontsource.
- **C. IBM Plex from Fontsource**, as the README says today.

Display faces (Fraunces, Amiri) and the mono face stay the same in every option.

## Weighted decision matrix

Scores from 1 to 5 are the author's judgement.

| Criterion | Weight | A | B | C |
|---|---|---|---|---|
| One family | 30 | 5 | 3 | 5 |
| Licence clarity | 20 | 5 | 4 | 2 |
| Little change | 20 | 5 | 2 | 5 |
| Variable | 15 | 3 | 5 | 2 |
| Size | 15 | 3 | 4 | 4 |
| **Total (of 500)** | | **440** | **345** | **380** |

Sensitivity: with the top weight at 40 or at 20 and the others scaled, A still wins (449 and 431, against 397 and 363 for C).

## Decision

Proposed: **option A**. The WOFF2 files are copied unmodified into `design/ak-default/exports/fonts/`, each family with its licence text. They are never subset or converted.

| Family | Package and version | Files | Size in bytes |
|---|---|---|---|
| IBM Plex Sans (variable) | `@ibm/plex-sans-variable` 1.0.0 | `IBM Plex Sans Var-Roman-Latin1.woff2`, `…-Pi.woff2` | 68,044 and 29,528 |
| IBM Plex Sans Arabic | `@ibm/plex-sans-arabic` 1.1.0 | Regular, Medium, SemiBold, Bold | 71,904; 75,936; 76,408; 73,788 |
| IBM Plex Mono | `@ibm/plex-mono` 2.5.0 | Regular; exact file chosen in B1.1 | not read |
| Fraunces (variable) | `@fontsource-variable/fraunces` 5.3.2 | `fraunces-latin-standard-normal.woff2` | 67,380 |
| Amiri | `@fontsource/amiri` 5.3.1 | `amiri-arabic-400-normal.woff2`, `amiri-arabic-700-normal.woff2` | 108,560 and 99,968 |

**APP.** The table above is for Web and Admin. `expo-font` loads TTF and OTF on Android and iOS, but WOFF2 only on iOS. Variable files would work in SDK 58, which the Expo kit uses, but the Arabic family has none, and Android needs extra setup for each weight. APP therefore gets static files in the weights 400, 500 and 600 for both scripts. The npm packages hold no TTF or OTF. The source is the vendor's release archives on GitHub: `@ibm/plex-sans@1.3.6` (`ibm-plex-sans.zip`, SHA-256 published) and `@ibm/plex-sans-arabic@1.1.0` (`ibm-plex-sans-arabic.zip`, no published digest). ASSUMPTION until B1.1: the archives hold TTF files in these weights, and their drawings equal those of the npm packages. The version numbers differ (no release 2.0.0 exists on GitHub), so B1.1 compares the glyph sets and records a SHA-256 for every file.

Rules:

- **Telemetry.** The three `@ibm` packages run `ibmtelemetry` after installation. Take the files from the package archive without running scripts, and check the archive against the registry's integrity value. Products never install these packages; they copy the files from AK Default.
- **CSS names** stay `IBM Plex Sans`, `IBM Plex Sans Arabic` and so on, so no product changes a font stack.
- **Loading.** Preload one text file for the main script. Admin and APP do not load Fraunces or Amiri.

## Sources

All read on 2026-12-20.

| Fact | Source | Label |
|---|---|---|
| Versions, licence field `OFL-1.1`, install scripts | `https://registry.npmjs.org/<package>` for each package above | VERIFIED |
| File names and sizes | `https://data.jsdelivr.com/v1/packages/npm/<package>@<version>?structure=flat` (a mirror of npm) | PARTIALLY_VERIFIED; hashes are checked in B1.1 |
| Plex: OFL 1.1, Reserved Font Name "Plex" | <https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt> | VERIFIED |
| Fraunces: OFL 1.1, no reserved name | <https://raw.githubusercontent.com/undercasetype/Fraunces/master/OFL.txt> | VERIFIED |
| Amiri: OFL 1.1, no reserved name | <https://raw.githubusercontent.com/aliftype/amiri/main/OFL.txt> | VERIFIED |
| Subsetting, WOFF and bundling rules | <https://openfontlicense.org/ofl-faq/> (2.2, 2.2.1, 2.6, 1.20) | VERIFIED |
| `standard` files hold all registered axes | <https://fontsource.org/docs/getting-started/variable> | VERIFIED for the naming; the axes inside the Fraunces file are checked in B1.1 |
| Inter 5.3.2 and Noto Sans Arabic 5.3.1 on Fontsource, `OFL-1.1` | npm registry | VERIFIED; their own repositories were not read |
| `@fontsource-variable/ibm-plex-sans-arabic` does not exist | npm registry, HTTP 404 | VERIFIED |
| Formats and variable fonts in `expo-font` | Context7 `/expo/expo`, `develop/user-interface/fonts.mdx` | VERIFIED |
| No TTF or OTF in `@ibm/plex-sans` 2.0.0 and `@ibm/plex-sans-arabic` 1.1.0; release archives and digests | `https://data.jsdelivr.com/v1/packages/npm/`, `https://api.github.com/repos/IBM/plex/releases` | VERIFIED; the archives were not opened |

This is a reading of the licence texts, not legal advice.

## Consequences

- **Positive:** QA runs on the real fonts; the licence position is simple; 1.x users see almost no change.
- **Negative:** the Arabic face needs one file per weight, about 298 KB for all four. A page that uses two weights loads about 148 KB. The decision departs from the word "variable" in D-RD-498 (CR-031, C-2).
- **Risk:** the variable Latin file may differ slightly from the static weights. B1.2 checks it.
- **Reversal cost:** two-way door. The typeface is a brand slot; a swap changes values and needs the type checks again.

## Fitness functions guarding this decision

- The build compares each font file with a recorded SHA-256.
- The build fails when a font family has no licence file.
- QA fails on any font request to another origin.
- QA asks the browser which font it really rendered, for Arabic and Latin sample text at every shipped weight. It fails on a fallback font, on false bold or italic, and on a font file that did not load. Hashes alone cannot show this.

## Follow-ups and review date

**Revisit when** IBM publishes a variable Arabic file, when the font weight of a key pattern breaks the LCP limit of 2.5 s, or when a licence text changes. Latest review: before release 3.0.0.
