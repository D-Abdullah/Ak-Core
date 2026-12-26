AK Default, in the version and release status that the first line of this request names (the same as `VERSION` and
`RELEASE_STATUS` in source/tokens/release.ts; `-dev` = in the making, not a release; internal history before 1.0.0 is
numbered 0.1.0…0.15.0), is a bilingual (Arabic RTL primary, English LTR) brand-neutral design system at
`design/ak-default/` in AK-Core. It is the input to AK-Core stage AK6 (token pipeline -> libs/shared/design-tokens;
libs/kernel/web on Angular CDK; libs/kernel/mobile on Expo). Claude built it and Claude agents reviewed it, so assume
same-model blind spots.

What to look at (the changed files of this part decide which areas apply):

1. Claims vs reality: governance/qa-report.md and governance/governance.md status rows, counts, "0 findings", contrast
   numbers, "typechecked in strict mode", pinned versions, the 0.x renumbering note and mapping table.
2. Token pipeline: source/tokens/*, source/model.ts, source/build.ts, source/checks.ts, source/check-css.ts, source/check-exports.ts,
   source/color.ts, source/viz-solve.ts -> tokens.css, exports/dtcg/*
   (DTCG resolver, version "2025.10"), exports/expo/theme.ts. Every semantic token resolves in 4 modes (light, dark, hc,
   hc-dark) and 3 densities; contrast math correct; gates cannot pass vacuously.
3. Components CSS: source/css/*, and the media queries that source/media-grammar.ts allows. RTL logical properties, focus in forced colors, reduced motion, cascade
   layers, z-index scale, target sizes >= 24 CSS px, truncation that clips text.
4. QA runner: qa/run.ts, qa/gate-parts.ts (parts and their merge), qa/gate-fonts.ts, qa/gate-known.ts, qa/gate-release.ts, qa/card-page.ts,
   qa/qa.ts, qa/accepted.json and qa/known-findings.json (open faults with the task that repairs each; empty in a release). Blind spots, wrong thresholds, timing races, accepted or listed items that should fail.
5. Angular kit platforms/angular/src/lib/*.ts: ARIA patterns, RTL arrows, dialog naming and focus, toasts, busy/pressed,
   describedby wiring, signals, leaks, SSR safety.
6. Expo kit platforms/expo/src/*.tsx: accessibility props, RTL, Arabic font resolver, theme by mode, targets >= 48.
7. Locale: exports/locale/format.ts and foundations/08-locale.md (Arabic Western digits -u-nu-latn, en-GB h12, Hijri).
8. Supply chain: package.json under qa/ and platforms/: exact pins and install scripts. The lock files are not sent.
9. Docs consistency: README.md, foundations/*.md, components READMEs, exports/prompt-digest.txt, governance/*.md.
10. Fitness for AK-Core: anything that blocks consuming exports/dtcg/ as the only input, or conflicts with AK-CORE.md
    14.x (as amended by CR-002…CR-008, CR-022).
