---
name: build-feature
description: Implement a feature from its wiki spec. Build directly or delegate independent work and request intermediate reviews when useful.
---

Read `${CLAUDE_PLUGIN_ROOT}/orchestration/build-feature.md` and follow it as the main session. Keep the current model for orchestration and difficult work.

Use the Agent tool with these plugin subagents when delegating:

- `miniclaude:researcher` for investigation and `miniclaude:implementer` for bounded changes (Haiku).
- `miniclaude:implementation-reviewer` for independent intermediate review (Sonnet).

Use a stronger model for demanding assignments when needed or handle them yourself. Respect user model choices. Launch independent assignments together and resume an agent for follow-up when its context still applies. Give agents absolute paths and have them work in the exact checkout you prepared. Avoid a second automatic worktree. If an agent cannot access the intended checkout or model, take over or use the sequential fallback in the guide. Follow the project's `CLAUDE.md` for final checks.
