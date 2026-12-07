# CR-003 — C-01: component state tokens are hyphenated leaves (`bg-hover`)

| Field | Value |
|---|---|
| ID | CR-003 |
| Title | Token naming example in 14.4: `button.primary.bg.hover` → `button.primary.bg-hover` |
| Date | 2026-12-07 |
| Author (agent) | Claude Code (CR-drafting subagent, AK-PREP PREP-05) |
| Status | PROPOSED |
| Class | spec-text (design) |
| Sources | AK Default C-01 (`design/ak-default/governance/qa-report.md` §5, line 69); CF-DS-02 (path analysis §4); GAP-014 |
| Impacted IDs | AK-CORE 14.4; FR-120 (indirect); P31 (indirect) |

## 1. Reason

- `AK-CORE.md:1499` gives the component-tier example `button.primary.bg.hover`. In that path `bg` would be both a token (the resting background) and a group (holding `hover`).
- AK Default C-01 (`qa-report.md:69`, status "Applied"): in DTCG 2025.10 a node is a token or a group, never both; states are hyphenated leaves; the CSS variable stays `--button-primary-bg-hover`.
- Evidence in the repository: `design/ak-default/exports/dtcg/base.tokens.json` and the four `mode-*.tokens.json` sets use leaves `bg-hover` and `bg-active` (`grep -o '"bg-[a-z-]*"'`, 2026-12-07); `exports/ak-default.css` defines `--button-primary-bg-hover`.
- External fact "a node is a token or a group, never both (DTCG 2025.10)": PARTIALLY_VERIFIED — taken from the AK Default governance record and consistent with the resolver `$schema` `https://www.designtokens.org/schemas/2025.10/resolver.json`; the DTCG specification text itself was not re-read for this CR (to confirm with a link at T1.3, see CR-006).

## 2. Changes

Zero-context hunk against branch `agent/claude/ak-prep`; apply with `git apply --unidiff-zero`. Independent of CR-004/CR-005, which change the neighbouring lines 1498, 1500 and 1501.

### `AK-CORE.md:1499` (14.4 Tiers)

Current text (exact): `- Tiers: **primitive** (raw palette, type scale, spacing scale, radii, shadows, durations) → **semantic** (\`color.bg.surface\`, \`color.text.muted\`, \`color.action.primary.bg\`, \`space.inset.md\`, \`motion.duration.enter\`) → **component** (\`button.primary.bg.hover\`).`

````diff
--- a/AK-CORE.md
+++ b/AK-CORE.md
@@ -1499,1 +1499,1 @@
-- Tiers: **primitive** (raw palette, type scale, spacing scale, radii, shadows, durations) → **semantic** (`color.bg.surface`, `color.text.muted`, `color.action.primary.bg`, `space.inset.md`, `motion.duration.enter`) → **component** (`button.primary.bg.hover`).
+- Tiers: **primitive** (raw palette, type scale, spacing scale, radii, shadows, durations) → **semantic** (`color.bg.surface`, `color.text.muted`, `color.action.primary.bg`, `space.inset.md`, `motion.duration.enter`) → **component** (`button.primary.bg-hover`, CSS variable `--button-primary-bg-hover`). A node in a token path is either a token or a group, never both (DTCG 2025.10): interaction states are hyphenated leaf names (`bg-hover`, `bg-active`), never child segments of another token.
````

## 3. Impact

- AK-CORE 14.4 only. No other specification file names `bg.hover` (`grep -rnF bg.hover` over the root `*.md`, 2026-12-07: only `AK-CORE.md:1499`; the other hits are briefs, hand-offs and the DS record of C-01).
- Future token pipeline (T15.1, FR-120) and the design-token lint must accept hyphenated state leaves and reject a token that is also a group.
- Effort: 5 minutes.

## 4. Risk and rollback

- Risk: very low; aligns the example with what the design system already ships.
- Rollback: reverse the diff.

## 5. Options

| Option | Consequence |
|---|---|
| **A. Hyphenated state leaves (this CR) — recommended** | Valid DTCG 2025.10 tree; matches AK Default; CSS variable name unchanged |
| B. Keep `bg.hover`, rename the resting token to `bg.default` | Also valid, but every AK Default token, CSS variable and component card would change |

## 6. Verification

```bash
f=$(mktemp); awk '/^````diff$/{f=1;next}/^````$/{f=0}f' docs/change-requests/CR-003-c01-bg-hover-naming.md > "$f"
git apply --unidiff-zero --check "$f"          # before applying
grep -cF 'button.primary.bg.hover' AK-CORE.md    # after: expect 0
grep -cF 'button.primary.bg-hover' AK-CORE.md    # after: expect 1
```
