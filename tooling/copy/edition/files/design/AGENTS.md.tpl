# Design

Applies to `design/`. Project rules: [AGENTS.md](../AGENTS.md).

- `design/ak-default/` is the design system. The team may change it; a change gets one line in [ai/CHANGES-FROM-AK-CORE.md](../ai/CHANGES-FROM-AK-CORE.md).
- Edit only in `design/ak-default/source/`, then build. All paths in the next three lines are below `design/ak-default/`.
- Generated, never edit by hand: `components/`, `exports/`, `tokens.css`, `tokens.json`, `foundations/`, `SHA256SUMS`.
- Do not read, they are large and made for machines: `exports/`, `tokens.css`, `tokens.json`, `SHA256SUMS`, and the `preview.html` and `bundle.css` files under `components/`.
- Do read, although generated: the `README.md` of the one component you use (`components/<Name>/`) and the page of `foundations/` that applies.
- Checks, in `design/ak-default/qa`: `npm ci`, then `npm run build`, `npm run typecheck`, `node run.ts --only <Card>`.
- The owner approves a design after seeing it. A missing token or component is a question, not a local copy.
- Both text directions and every language of the product are part of the design, not a later pass.
