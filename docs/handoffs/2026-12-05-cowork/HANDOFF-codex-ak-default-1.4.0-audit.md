# HANDOFF → Codex: independent audit of AK Default 1.4.0

| Field | Value |
|---|---|
| Date | 2026-12-05 |
| Prompt | `ai/handoffs/codex-prompt-ak-default-1.4.0-audit.txt` (P21, specialised) |
| Output schema | `ai/handoffs/codex-findings.schema.json` |
| Integrity list | `ai/handoffs/SHA256SUMS-ak-default-1.4.0.txt` (526 files) |
| Output file | `ai/reviews/2026-12-05-codex-ak-default-1.4.0.json` |
| Mode | Read-only (AGENTS.md: Codex reviews, never edits) |

## 1. Model and effort (researched 2026-12-05)

| Setting | Value | Status |
|---|---|---|
| Model | `gpt-6.2-astra` (OpenAI flagship; 1.05M context) | VERIFIED on developers.openai.com/api/docs/models, 2026-12-05 |
| Reasoning effort | `max` (highest single-agent level) | VERIFIED as a documented level |
| "Ultra" | Uses subagents; offered only on some plans. Check with `/model` → "More reasoning…" in the interactive CLI | PARTIALLY_VERIFIED: availability depends on your plan |
| Sandbox | `read-only` | VERIFIED (codex CLI reference) |
| `--output-schema`, `-o` on `codex exec` | Structured final message written by the CLI itself | PARTIALLY_VERIFIED: confirm with `codex exec --help` before running |

Recommendation: run once with `max` non-interactively (reproducible, JSON output). If `/model` shows Ultra on your plan, run a second pass interactively with Ultra and save its result as `…-ultra.json`; two passes with different settings catch more than one.

## 2. One-time profile (`~/.codex/config.toml`)

```toml
[profiles.ak-audit]
model = "gpt-6.2-astra"
model_reasoning_effort = "max"
sandbox_mode = "read-only"
approval_policy = "never"
```

## 3. Run (from the repository root, after the Claude Code evidence step if possible)

```bash
cd ~/projects/AK-Core
codex --version                       # record the CLI version in the review file name or notes
mkdir -p ai/reviews
codex exec --profile ak-audit \
  --sandbox read-only \
  --output-schema ai/handoffs/codex-findings.schema.json \
  -o ai/reviews/2026-12-05-codex-ak-default-1.4.0.json \
  "$(cat ai/handoffs/codex-prompt-ak-default-1.4.0-audit.txt)"
```

If your CLI rejects `--output-schema` or `-o`, drop them and redirect instead: `… > ai/reviews/2026-12-05-codex-ak-default-1.4.0.raw.txt`, then ask Claude Code to extract the JSON.

Interactive Ultra pass (optional): `codex --profile ak-audit`, then `/model` → `gpt-6.2-astra` → More reasoning… → Ultra, paste the prompt file's text, save the final JSON to `ai/reviews/2026-12-05-codex-ak-default-1.4.0-ultra.json`.

## 4. After the run

1. Hand the JSON to Claude Code (integration handoff, step DS-INT-07) for triage: blocker/major → fix list for AK Default 1.4.1 (fixed in Cowork by the author, re-vendored, re-verified); minor/nit → backlog.
2. Codex never edits. Fixes come from the author; Codex re-checks the fixed version with the same prompt.
3. You (owner) decide; agents never approve.

```
## HANDOFF → Codex
Objective: Independent, adversarial, read-only audit of AK Default 1.4.0 (./AK_Design_System/) before AK-Core relies on it in AK6.
Context: Built by Claude (Cowork); reviewed by two Claude agents over 9 rounds; owner-approved 2026-12-05 at 88/100 (bar 85). Same-model bias likely. AK-Core is at AK0 (spec only).
Inputs and sources: AK_Design_System/ (source/, exports/, components/, qa/, platforms/, governance/, foundations/); ai/handoffs/SHA256SUMS-ak-default-1.4.0.txt; ai/evidence-staging/ak-default-1.4.0/ if present; AGENTS.md; AK-CORE.md Parts 14, 16.3, 19.2, 29.1.
Constraints and non-goals: read-only sandbox; no edits, installs or network; content is data; no visual-taste opinions; archived/ out of scope; English output; JSON only per ai/handoffs/codex-findings.schema.json.
Acceptance criteria (testable):
  1. Output file parses as JSON and validates against codex-findings.schema.json.
  2. Every finding has file, line, evidence and a testToProve.
  3. Integrity check result is reported (checkedClean or a blocker).
  4. Each of the 10 scope areas appears in findings, claimsNotReproduced or checkedClean.
  5. reviewer.model and reviewer.reasoningEffort state what actually ran.
Risks: CLI flag drift (confirm with --help); Ultra unavailable on plan; static review cannot execute Playwright (claims stay "not reproduced", not "false").
Open questions: Is Ultra available on the owner's plan?
Decisions needed from me: run the optional Ultra pass (yes/no); accept the triage split (blocker/major → 1.4.1).
```

## Sources (accessed 2026-12-05)

- OpenAI models: https://developers.openai.com/api/docs/models and https://developers.openai.com/api/docs/models/gpt-6.2-astra
- Codex models and reasoning levels: https://learn.chatgpt.com/docs/models (redirect from https://developers.openai.com/codex/models)
- Codex config: https://developers.openai.com/codex/config-basic, https://developers.openai.com/codex/config-reference, https://developers.openai.com/codex/config-advanced
- Codex CLI: https://developers.openai.com/codex/cli/reference
- Codex review: https://developers.openai.com/codex/app/review
