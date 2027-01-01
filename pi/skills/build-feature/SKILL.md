---
name: build-feature
description: Implement a feature from its wiki spec. Build directly or delegate independent work and request intermediate reviews when useful.
---

Read `../../../orchestration/build-feature.md` relative to this file and follow it as the main session. Keep difficult work in your session. Respect the project's configured role models. The launcher uses the session model by default and lets research inherit the worker model.

## Start an agent

Use `../../scripts/agent.sh` and the briefs in `../../../agents/`, relative to this file. Resolve them to absolute paths. Pair each role with its brief:

| Role | Brief |
| --- | --- |
| `worker` | `implementer.md` |
| `researcher` | `researcher.md` |
| `reviewer` | `implementation-reviewer.md` |

From the assigned checkout, use the `bash` tool with a timeout of 3600 seconds. Start independent assignments in separate calls in the same message. Give the agent the absolute checkout path even when launching from there. Check that the assigned checkout is accessible and protected under the project's rules.

```bash
cd "<checkout>" && sh "<agent.sh>" start <role> "<short title>" <<'MESSAGE'
Read <absolute brief path> and follow its body in <absolute checkout path>. Ignore the front matter. Do not start other agents.
<assignment>
MESSAGE
```

The result ends with `Agent: <id>`. Continue an agent with the same role from the same directory:

```bash
cd "<checkout>" && sh "<agent.sh>" send <role> "<id>" <<'MESSAGE'
<follow-up>
MESSAGE
```

- In Paseo, when instructed to wait again, run `sh "<agent.sh>" wait "<id>"` in that checkout. An agent may still be running after a timeout. Check its state before reassigning work.
- If the user gave the agent instructions directly, account for them when integrating its work.
- On failure, check the checkout and commits. Resume the agent if appropriate. If the configured model is unavailable, report it and respect the user's model choices. Never silently substitute another model.
- The final branch checks use the separate check skills and their own roles.
