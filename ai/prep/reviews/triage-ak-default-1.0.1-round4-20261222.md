# Triage: AK Default 1.0.1, review round 4

Date: 2026-12-22. Reviewed: `0f5f0b1..b34341d` on `agent/claude/ak-default-1.0.1-fixes`, the narrowing of PRB-DS-265 (PD-113). **No blocker and no major is open.**

| Reviewer | Result | Basis |
|---|---|---|
| Codex, level final (06:28:16Z to 06:35:16Z; JSON `codex-review-20261222T062816Z-1920528.json`) | 7 minor, 1 nit | Read only: it ran no test and could not compare with 1.0.0 |
| Claude `independent-reviewer`, fresh context | PASS: 1 minor, 2 nits | Own runs in a copy: behaviour suite 414 of 414, surface comparison 974 of 974, 104 low-screen cases measured, confirm dialog driven in both directions at 100% and 200% text |

The Codex run read a copy without the 29 new raw logs, to keep the input small; the README of the logs was included.

**The two faults at 200% text are not new.** At 320 x 256 the result list of the command palette is 8 px high in 1.0.0 and now. The visible part of the last line of a dialog text was 24 px in 1.0.0 and is 48 px now.

| Findings | Decision |
|---|---|
| RC101-R4-06, -07, -08; Claude R4-01, R4-02: the texts of the release understate the known issue, overstate the hydration limit, and use a wrong word for the side | Fix before the gate: the text of a release must be true |
| RC101-R4-01 to -05: gaps in tests and proofs | Fix before the gate, or leave as an open minor with the reason |
| Claude R4-03: PD-113 names a smaller list than the register | PD-115, to be confirmed by the owner |

The fixes change no CSS and no kit code. The full gate runs once, on the commit that holds them.
