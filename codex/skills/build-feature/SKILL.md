---
name: build-feature
description: Implement a feature from its wiki spec. Build directly or delegate independent work and request intermediate reviews when useful.
---

Read `../../../orchestration/build-feature.md` relative to this file and follow it as the main session. Keep the current model for orchestration and difficult work.

When delegation helps, use `spawn_agent` with `fork_turns: "none"` (or `fork_context: false` on older clients). Request these models when available, subject to the user's choices:

- For implementation, set `reasoning_effort: "xhigh"`. Use `gpt-6-luna` for bounded changes and `gpt-6.2-sol` for demanding changes.
- For research and optional independent reviews, set `reasoning_effort: "high"`. Use `gpt-6-luna` for research and `gpt-6.2-sol` for reviews.

Choose the corresponding brief in `../../../agents/` relative to this file. Send the assignment with this instruction:

```text
Read <absolute path to researcher.md, implementer.md or implementation-reviewer.md> and follow its body in <absolute checkout path>. Ignore the front matter. Run every command in that checkout. Do not start other agents.
```

Subagents share the filesystem. Check worktree access before parallel writes. Start independent tasks before waiting, reuse the same agent for relevant follow-up and use fresh agents for independent checks. If a requested model or isolated checkout is unavailable, handle the work yourself or serialize it as appropriate. For final checks use the project's check skills.
