# Start a checker

How the `check-*` skills in `pi/skills/` run a check. The check has to come from an agent that did not write the code and has not heard your account of it, so do not do it yourself. `scripts/agent.sh`, next to this file, starts that agent: as a subagent of this session in Paseo, and in a second Pi process elsewhere.

1. Find the repository root with `git rev-parse --show-toplevel`. Run `git status --porcelain` and `git rev-parse HEAD` there, and keep the output.

2. Run this command from the repository root with the `bash` tool and its `timeout` set to `3600` seconds. A check can take many minutes and prints nothing until it is done, so do not set a shorter one:

   ```bash
   sh <absolute path of scripts/agent.sh> start <role> "<title>" <<'MESSAGE'
   Read <absolute path of the checklist> and do the check it describes in <repository root>. <Task> Do the check yourself: do not start other agents or use skills. Do not change any file. Reply with the report the checklist asks for.
   MESSAGE
   ```

   The role, title, checklist and task come from the skill. Use the message exactly as it is, with the parts in angle brackets filled in.

   Add nothing about what the work does, who reviewed it, or whether it is correct.

3. The command prints the report when the check is done, and then the ID of the agent. When it says to wait again, do what it says and run `sh <absolute path of scripts/agent.sh> wait <ID>`. When you run several checks, start them all in the same message, each in a `bash` call of its own, so they run side by side. If a command fails or prints no report, say that its check was not done.

4. Run the two git commands from step 1 again. If the output differs, a checker changed something: tell the user what, and do not undo it.

5. Pass on every finding in the report, including those you disagree with.
