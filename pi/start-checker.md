# Start a checker

How the `check-*` skills in `pi/skills/` run a check. The check has to come from an agent that did not write the code and has not heard your account of it, so do not do it yourself. Pi has no subagents of its own, so each check runs in a second Pi process.

1. Find the repository root with `git rev-parse --show-toplevel`. Run `git status --porcelain` and `git rev-parse HEAD` there, and keep the output.

2. Run this command from the repository root with the `bash` tool and its `timeout` set to `1800` seconds. A check can take many minutes and prints nothing until it is done, so do not set a shorter one:

   ```bash
   pi -p --no-session --no-skills --no-mcp --provider "$PI_PROVIDER" --model "$PI_MODEL" --thinking high --tools <tools> '<message>'
   ```

   - Pi sets `PI_PROVIDER` and `PI_MODEL` to the model of this session. Do not replace them with names of your own.
   - `<tools>` comes from the skill. It is the full list of tools the checker gets, so do not add to it.
   - `<message>` is exactly this text, with the parts in angle brackets filled in from the skill, quoted so that the shell passes it on unchanged:

     ```text
     Read <absolute path of the checklist> and do the check it describes in <repository root>. <Task> Do the check yourself: do not start other agents or use skills. Do not change any file. Reply with the report the checklist asks for.
     ```

   Add nothing about what the work does, who reviewed it, or whether it is correct.

3. The command prints the report when the check is done. When you run several checks, start them all in the same message, each in a `bash` call of its own, so they run side by side. If a command fails, times out or prints no report, say that its check was not done.

4. Run the two git commands from step 1 again. If the output differs, a checker changed something: tell the user what, and do not undo it.

5. Pass on every finding in the report, including those you disagree with.
