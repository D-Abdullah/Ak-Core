# PREP-07 step 1: AK Default renumbering (D-08)

Date 2026-12-08, branch `agent/claude/ak-prep`. Status: IMPLEMENTED (not yet independently reviewed). Written by the
implementing subagent; saved by the orchestrator because subagents cannot write report files.

Mapping: 1.0.0-rc.N / rc.N → 0.N.0; 1.0.0 → 0.11.0; 1.0.1 → 0.11.1; 1.1.0 → 0.12.0; 1.1.1 → 0.12.1; 1.2.0 → 0.13.0;
1.2.1 → 0.13.1; 1.3.0 → 0.14.0; 1.4.0 → 0.15.0. Current = 1.0.0, IMPLEMENTED, pending owner approval (D-07).

## Evidence

`build.log` (2 builds, `OK 1.0.0`, exit 0, identical sha256), `grep-after.txt`, `changed-files.txt` (149 files),
`diffstat.txt` (556+/480-).

## Source (5)

- `source/model.ts`: VERSION = '1.0.0'; RELEASE_STATUS added.
- `source/build.ts`: tokens.json meta.status = `${VERSION} — ${RELEASE_STATUS}` (was "IMPLEMENTED (rc) — pending owner
  approval"); inventory "APPROVED (0.15.0); release 1.0.0 IMPLEMENTED, pending owner approval (D-07)" (was "APPROVED
  (1.0.0); release 1.4.0 pending owner re-approval"); Batch 8 "IMPLEMENTED (1.0.0), pending owner approval (D-07)";
  digest "APPROVED (0.15.0; 1.0.0 pending owner approval)"; Expo comment "(0.15.0: was hcDark)".
- `source/components.css`: 4 section comments → 0.11.1 / 0.12.0 / 0.12.1 / 0.14.0.
- `source/templates/layout.md.tpl`: rc.1 / rc.4 → 0.1.0 / 0.4.0.
- `source/templates/gov.md.tpl`: renumber note; mapping table (old, new, date, status at the time, plus a 1.0.0 row); every
  historic number mapped (status rows, changelog, deprecations, DS-01…07/47/48/50); the 0.15.0 status row is literal
  0.15.0 (was `{{VERSION}}`, which would have moved the 2026-12-05 approval onto 1.0.0); new "Release 1.0.0" status row;
  new 1.0.0 changelog entry; the 0.11.0 entry says "released then as 1.0.0"; the `archived/` deprecation row notes it is
  no longer in the repository.

## Hand-maintained (12; not written by build.ts/docs.ts)

`README.md:3`; `governance/migration.md` (title "0.11.0 → 0.15.0 → 1.0.0", note, 34 mapped cells, new "0.15.0 → 1.0.0"
section); `governance/qa-report.md` (top note only; past claims unchanged); `platforms/README.md:1`;
`components/Cover/preview.html:44`; `design-system.json` (lastChange.note only; no version field);
`platforms/{angular,expo}/package.json` (version) and `package-lock.json` (root version only); `qa/aria/Cover.yml:1`
(only changed snapshot, version string only); `qa/run.ts:100` comment.

## Regenerated (132)

tokens.json, components/bundle.css, 107 component preview.html files (title), exports/* (ak-components.css,
ak-default.css, brands, 9 dtcg, expo/theme.ts, font-face.css, sprite.svg, prompt-digest.txt), foundations/04, 06, 08, 09,
10, governance/governance.md, source/build-report.json. Every changed line is a version or status string, except the Node
version in the foundations/08-locale.md header (22.23.5 → 24.16.0; ICU and table unchanged).

## Remaining old numbers (intentional; WCAG 1.4.x excluded)

Mapping table and notes in governance.md and its template, migration.md, README.md:3, design-system.json:17, a comment
in model.ts:6, qa-report.md (historic, explained by its note). Lock files match third-party versions only.

## Open

1. Independent review (Codex + reviewer subagents) pending.
2. `qa/` not run yet; the Cover visual baseline will differ.
3. The 4 restored platform package files no longer match `ai/prep/evidence/ds-restore-sources.txt` (version field only;
   that file records the 1.4.0 state). New `design/ak-default/SHA256SUMS` is generated in PREP-07 step 3.
4. Judgement calls for review: DS-47 "release bar for 0.11.0"; Batch 1–7 components "APPROVED (0.15.0)"; Batch 8 rows
   IMPLEMENTED; design-system.json note rewritten (Cowork-authored); 0.11.1–0.13.1 dated 2026-12-04 (audit dates).
