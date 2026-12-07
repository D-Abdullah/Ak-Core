# CR-008 — C-07: self-hosted subset WOFF2 fonts and a `font-src 'self'` CSP rule

| Field | Value |
|---|---|
| ID | CR-008 |
| Title | Products self-host subset WOFF2; only design-system previews may load Google Fonts; new 19.2 font rule |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | PROPOSED |
| Class | spec-text (design + security) |
| Sources | AK Default C-07 (`design/ak-default/governance/qa-report.md` §5, line 75); CF-DS-05 (path analysis §4); GAP-014 (19.2 has no font text) |
| Impacted IDs | AK-CORE 14.7, 16.3, 19.2; ASVS/CSP controls (19.1–19.2); performance budgets (16.3) |

## 1. Reason

- `AK-CORE.md:1561` allows fonts "via embedded or reliable CDN with fallback" in exported HTML, and `:1796` only says "fonts subset and `font-display: swap`". 19.2 (`:1907–1918`) names CSP (`:1913`) but has no font rule (G02 F-07).
- AK Default C-07 (`qa-report.md:75`, "Applied"): products self-host subset WOFF2; only design-system previews may load Google Fonts.
- Evidence in the design system (checked 2026-12-07): `design/ak-default/exports/fonts/font-face.css` is a self-hosting `@font-face` template (files under `/assets/fonts/`, per-script `unicode-range`, text faces `swap`, display faces `optional`); `exports/fonts/README.md` describes the product contract (faces under SIL OFL 1.1, pinned packages recorded in `docs/COMPATIBILITY.md`, subset per script, preload one face).
- **Discrepancy (new, not in `ai/prep/CONFLICTS.md`):** C-07 says products self-host WOFF2 "from `exports/fonts/`", but `exports/fonts/` contains no WOFF2 files, only `font-face.css` and `README.md`. Products obtain and subset the faces themselves following the README. The proposed text below says "set up from" (template + instructions), not "copied from". Proposed record: next free CONFLICT-PREP ID (location `qa-report.md:75` vs `design/ak-default/exports/fonts/`; resolution: fix the C-07 wording in the DS source during PREP-07, or ship subset WOFF2 files in the DS with licences).
- Privacy statement in the DS README (visitor IPs sent to a third party; a 2022 German court ruling) is not used as a fact in this CR; it is unverified here (ASSUMPTION) and not needed for the rule, which rests on CSP minimisation and the offline requirement of 14.7.

## 2. Changes

Zero-context hunks against branch `agent/claude/ak-prep`; apply with `git apply --unidiff-zero`. Current text of each changed line is the `-` line of its hunk (exact). `:1913` is an unchanged anchor for the new 19.2 bullet.

| Location | What changes |
|---|---|
| `AK-CORE.md:1561` (14.7 Standalone) | No third-party font host in exports; fonts embedded or relative |
| `AK-CORE.md:1796` (16.3 budgets) | Self-hosted subset WOFF2 per script from the AK Default template; `swap`/`optional`; previews-only exception |
| after `AK-CORE.md:1913` (19.2) | **New** bullet: `font-src 'self'`, no third-party font host |

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1561,1 +1561,1 @@
-- **Standalone:** opens offline by double-click; CSS and JS inline; fonts via embedded or reliable CDN with fallback; images as optimized embedded assets or relative paths inside the export.
+- **Standalone:** opens offline by double-click; CSS and JS inline; fonts embedded or loaded by relative path from inside the export, with system fallbacks (no third-party font host); images as optimized embedded assets or relative paths inside the export.
@@ -1796,1 +1796,1 @@
-- Performance budgets (CI-enforced): initial JS ≤ 170 KB gzip for public routes, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on a mid-range mobile profile; images AVIF/WebP with explicit dimensions; fonts subset and `font-display: swap`.
+- Performance budgets (CI-enforced): initial JS ≤ 170 KB gzip for public routes, LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on a mid-range mobile profile; images AVIF/WebP with explicit dimensions; fonts self-hosted from the product's own origin as subset WOFF2 files per script, set up from `design/ak-default/exports/fonts/` (`font-face.css` template and README): text faces `font-display: swap`, display faces `optional`; no font is loaded from a third-party origin (19.2). Only design-system preview pages may load Google Fonts.
@@ -1913,1 +1913,2 @@
-- Input/output: validation at edges, parameterized queries only, output encoding, CSP, file upload restrictions.
+- Input/output: validation at edges, parameterized queries only, output encoding, CSP, file upload restrictions.
+- Fonts: products serve fonts only from their own origin; the CSP sets `font-src 'self'` and lists no third-party font host. Hosted font services (e.g., Google Fonts) are allowed only in design-system preview pages, never in product code.
````

## 3. Impact

- Security baseline 19.2 gains one control; the CSP of every product (16.3 "CSP with nonces") must include `font-src 'self'`. If a product build inlines fonts as `data:` URLs, the CSP would also need `data:` — not proposed; the owner decides if that case arises (Options).
- 14.7 exports: Claude Design or generated pages that hot-link Google Fonts fail the "standalone" requirement; Design QA (14.9) should flag third-party font requests (the network-isolated sandbox in 15.7 already blocks them).
- Performance: one preloaded text face per primary script (README step 4) supports LCP ≤ 2.5 s.
- Licences: font licences recorded per product (`docs/COMPATIBILITY.md`, `design/brand/ASSETS.md`).
- Effort: 10 minutes for text; CSP template work at T15.x/T16.x.

## 4. Risk and rollback

- Risk: low. Previews (AK Default cards, generated guides) keep loading Google Fonts; they must never be served from a product origin with the product CSP.
- Open question: are Claude Design page exports "design-system previews"? This CR treats them as product designs (offline requirement of 14.7), so no Google Fonts. Option B below if the owner prefers otherwise.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. `font-src 'self'`; exports embed or bundle fonts (this CR) — recommended** | Exports truly offline; no third-party origin in product CSP; matches C-07 |
| B. As A, but page exports may load Google Fonts like previews | Simpler exports; breaks the 14.7 offline requirement and lets prototypes depend on a third party |
| C. `font-src 'self' data:` | Allows inlined fonts in production bundles; widens CSP; only if a build tool requires it |

## 6. Verification

```bash
f=$(mktemp); awk '/^````diff$/{f=1;next}/^````$/{f=0}f' docs/change-requests/CR-008-c07-self-hosted-woff2.md > "$f"
git apply --unidiff-zero --check "$f"                 # before applying
grep -n "font-src 'self'" AK-CORE.md                  # after: one line in 19.2
grep -c 'reliable CDN' AK-CORE.md                     # after: expect 0
ls design/ak-default/exports/fonts/                   # font-face.css, README.md (no .woff2: see CONFLICT note)
```
