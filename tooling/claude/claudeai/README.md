# claude.ai skills

The skills that the owner also uploads to the claude.ai account. Their source is with the other skills in [../project/skills/](../project/README.md), so a project gets them too; this folder holds the upload guide only. They contain no secrets and no client data.

| Skill | Use |
| --- | --- |
| [ak-default-documents](../project/skills/ak-default-documents/SKILL.md) | Writing requirements, specification or project documents and document artifacts with AK Default and the document standards (`design/ak-default/foundations/11-document-standards.md`). |

## Upload

Status: `PARTIALLY_VERIFIED`. The steps are from <https://support.claude.com/en/articles/12512180-use-skills-in-claude>, read on 2026-12-28; they were not tried in an account.

1. Zip the skill folder so that the zip holds the folder with `SKILL.md`, from the root of the repository: `cd tooling/claude/project/skills && zip -r "$HOME/ak-default-documents.zip" ak-default-documents -x '*/check.mjs'`. The zip stays outside the repository.
2. In claude.ai open **Plugins** (claude.ai/plugins), choose **Add**, then **Upload plugin**. Where the sidebar still shows **Customize**: **Customize → Skills**, **+**, **Upload a skill**.
3. Select the zip. The skill appears in the list; enable it.
4. Check it: ask Claude to "draft an SRS section for a request-tracking feature" and confirm that it uses IDs, EARS statements, Given/When/Then and claim labels.

Upload again after every change of `SKILL.md`: the copy in claude.ai does not follow the repository.
