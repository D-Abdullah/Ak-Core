# Evidence: round-3 fixes, product part

Verdicts: `ai/prep/reviews/triage-ak-default-1.0.1-r3-product.md`. Environment: Node 24.16.0 (`.nvmrc` asks for 24.23.0), the Chromium that
`qa/package-lock.json` pins, installed with `npm ci`. The web fonts were not installed, so text widths are those of the fallback fonts.
The "before" folder is `git archive a5e0757 design/ak-default`.

| File | What it shows |
|---|---|
| `css-proof-r3.mjs` | Browser checks for CSS, cards and exports: `node css-proof-r3.mjs <ds dir> <ds dir>/qa/package.json` |
| `css-proof-r3-a5e0757.log`, `css-proof-r3-new.log` | Before and after. The new file has more checks: it also tests the added fallback style sheet |
| `avatar-overlap-r3.mjs` and its two logs | R3-A07: the round-2 script, with the pair "MW" judged too |
| `docs-proof-r3.mjs` and its two logs | P21-04, P21-17 to P21-20, TA3-2: `node docs-proof-r3.mjs <ds dir>` |
| `review2-proof.mjs`, `review2-proof-ac95c69.log`, `review2-proof-new.log` | Second-model review, F1 to F3 and F5 to F7: `node review2-proof.mjs <ds dir> <ds dir of a5e0757> <ds dir>/qa/package.json`. "Before" is `ac95c69` |
| `review2-negative.log` | F4: the cases P2-12* of `qa/negative.test.ts` with the current runner and with the one of `4538c27` |
| `qa-changed-cards.log` | `node run.ts --aria --only <changed cards>` in ten groups, build and typecheck (run again after the second-model review) |

Not run: the full gate, the negative-test harness, real devices, screen readers, the pinned Node version.
