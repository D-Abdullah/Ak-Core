# Machine-local and personal
.claude/settings.local.json
.claude/worktrees/
# Temporary output: logs, screenshots, generated files. Personal plans and notes in .scratch/<person>/ are kept in Git.
.scratch/_tmp/
.playwright-mcp/
# Plugin journal (state, not source)
.remember/
# Auto-checkpoint written by the PreCompact hook
ai/CHECKPOINT.md
# Claude Design export ZIPs: never committed
*.zip
# Secrets
.env
.env.*
!.env.example
!.env.*.example
# Dependencies and build output
node_modules/
.nx/
# Adapter run logs (may contain reviewed material)
ai/runs/*
!ai/runs/README.md
# Release build archives of the design system: never committed
/ak-default-*.tar.gz
