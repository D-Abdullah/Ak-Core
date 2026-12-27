# Removed source pages

Three saved copies of web pages stood in this folder. They are the text of OpenAI and Anthropic, not ours. This repository is public and under the MIT licence, so the owner decided on 2026-12-27 to remove them from the current files. Git history and tags are unchanged. Below is what our documents took from each page, in our own words. The facts are as of the date read; check the live page before you rely on one.

## Codex and ChatGPT Work pricing (OpenAI)

- Link: <https://learn.chatgpt.com/docs/pricing>
- Date read: 2026-12-06
- Removed file: `source-codex-pricing-2026-12-06.md`
- Used by: `ai/DECISIONS.md` (PD-004), `ai/prep/SETUP-AUDIT.md`

Facts used:

- The Free plan lists GPT-6 Luna as the only current model.
- GPT-6 Luna was the cheapest current model per message: the estimate for Plus was 350 to 3,000 local messages in five hours, against 6 to 50 for GPT-6.2 Astra.

## Codex models (OpenAI)

- Link: <https://learn.chatgpt.com/docs/models.md>
- Date read: 2026-12-06
- Removed file: `source-codex-models-2026-12-06.md`
- Used by: `ai/prep/research/codex-docs-2026-12-06.md` (section 1), `ai/prep/SETUP-AUDIT.md`

Facts used:

- The page recommended GPT-6.2 Astra for demanding work and GPT-6.2 Sol for everyday coding; Sol cost fewer credits per token and was the default selection. Its review example used Sol.
- Other current models were listed beside them, among them GPT-6 Astra and GPT-6 Luna.
- Some older models were retired or deprecated for Codex with ChatGPT sign-in; `codex-docs-2026-12-06.md` has the list and the dates.
- GPT-6 Luna supports reasoning effort up to Max, not Ultra. Max gives one task more reasoning time; Ultra uses subagents in parallel; most tasks need neither.
- GPT-6.2 Astra and Sol support a context window of up to 1 million tokens.
- When no model is set, the client uses a recommended model.

## Claude Design now lives in Claude (Anthropic help article)

- Link: <https://support.claude.com/en/articles/17440474>
- Date read: 2026-12-07
- Removed file: `source-claude-design-move-2026-12-07.txt`
- Used by: `ai/DECISIONS.md` (PD-008), CR-002, CR-011, CR-012, CONFLICT-PREP-011, `AK-CORE.md` 14.1

Facts used:

- New designs, design systems and slide decks are artifacts in Claude.
- The standalone site (claude.ai/design) closes on 14 December 2026.
- Design systems and projects move with "Move to Claude". The move of a project cannot be undone, and its standalone copy becomes read-only for everyone.
- Chats and comments do not move.
- Projects can be downloaded as a ZIP file; a project that is not moved must be downloaded before the closure.
- The article did not mention a redirect after the closure or an action called "Migrate team design systems".
