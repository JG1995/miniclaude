# Start a checker

How the `check-*` skills in `codex/skills/` run a check. The check has to come from an agent that did not write the code and has not heard your account of it, so do not do it yourself.

1. Find the repository root with `git rev-parse --show-toplevel`. Run `git status --porcelain` and `git rev-parse HEAD` there, and keep the output.

2. Call `spawn_agent` with:
   - `fork_turns` set to `"none"`. Always set it: the default copies this conversation into the sub-agent, and the check is then no longer independent. Some models get an older version of this tool, which has `fork_context` instead: set that to `false`.
   - `reasoning_effort` set to `"high"`. If the call is rejected because the model does not support that, leave it out: the sub-agent then uses the effort of this session.
   - `message` set to exactly this text, with the parts in angle brackets filled in from the skill:

     ```text
     Read <absolute path of the checklist> and do the check it describes in <repository root>. <Task> Do the check yourself: do not start other agents or use skills. Do not change any file. Reply with the report the checklist asks for.
     ```

   Add nothing about what the work does, who reviewed it, or whether it is correct.

3. Wait for the report. When you run several checks, start them all before you wait. If a sub-agent cannot be started or does not finish, say that its check was not done.

4. Run the two git commands from step 1 again. If the output differs, a sub-agent changed something: tell the user what, and do not undo it.

5. Pass on every finding in the report, including those you disagree with.
