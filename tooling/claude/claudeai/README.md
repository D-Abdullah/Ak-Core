# claude.ai skills

Skills for claude.ai (the web and desktop app), kept in the repository so they are reviewed and versioned like code. Each folder is one skill: a `SKILL.md` with `name` and `description` frontmatter. They contain no secrets and no client data.

| Skill | Use |
| --- | --- |
| `ak-default-documents/` | Writing requirements, specification or project documents and document artifacts with AK Default and the AK-Core document standards (`design/ak-default/foundations/11-document-standards.md`). |

## Upload (ASSUMPTION — not verified against the current claude.ai UI or official docs on 2026-12-14)

1. Zip the skill folder so the zip contains the folder with `SKILL.md` at its top, for example: `cd tooling/claude/claudeai && zip -r ak-default-documents.zip ak-default-documents`.
2. In claude.ai open **Settings → Capabilities** (skills may be listed under **Skills**), make sure skills are enabled, and choose **Upload skill**.
3. Select the zip. The skill appears in the list; enable it.
4. Check it: ask Claude to "draft an SRS section for a request-tracking feature" and confirm it uses IDs, EARS statements, Given/When/Then and claim labels.

The menu names above are an ASSUMPTION; check the current Anthropic help center article on skills before relying on them, and update this file with the verified path, its URL and the date. Re-upload after every change to `SKILL.md` (the copy in claude.ai does not sync from the repository).
