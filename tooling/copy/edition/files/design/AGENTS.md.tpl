# Design

Applies to `design/`. Project rules: [AGENTS.md](../AGENTS.md).

- `design/ak-default/` is the design system. The team may change it; a change gets one line in [ai/CHANGES-FROM-AK-CORE.md](../ai/CHANGES-FROM-AK-CORE.md).
- Edit only in `design/ak-default/source/`, then build. Generated, never read or edited by hand: `components/`, `exports/`, `tokens.css`, `tokens.json`, `foundations/`, `SHA256SUMS` (all below `design/ak-default/`).
- Checks, in `design/ak-default/qa`: `npm ci`, then `npm run build`, `npm run typecheck`, `node run.ts --only <Card>`.
- The owner approves a design after seeing it. A missing token or component is a question, not a local copy.
- Both text directions and every language of the product are part of the design, not a later pass.
