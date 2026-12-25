---
name: build-feature
description: Build a feature from its spec in .wiki/features/ by handing each Build Order step to a separate worker agent and having a separate reviewer check it. Use when you implement a spec with three or more Build Order steps. Not for writing a spec, or for smaller features, bug fixes and refactors, which you build yourself.
---

# Build a feature with workers

You coordinate the build. A worker writes the code of one Build Order step, a reviewer checks it, and you decide what happens next. The project's `AGENTS.md` still says how a feature is built. This skill only changes who does the work.

This conversation has to last for the whole feature, so keep code out of it. Read the spec, the reports, `git log` and `git diff --stat`. Leave diffs, source files and test output to the workers and reviewers, and open one only to settle a disagreement between them.

The instructions for the worker are in `../../worker.md` and those for the reviewer in `../../step-reviewer.md`, relative to this file. The messages below name them as `<worker.md>` and `<step-reviewer.md>`: fill in their absolute paths. You do not need to read them.

## Before the first step

1. Read the spec. When it still lists an open question, ask the user first, as `AGENTS.md` says.
2. Create the feature's branch as `AGENTS.md` describes, and commit the spec on it if it is not committed yet.
3. Run `git status --porcelain`. Start only from a clean working tree, because a worker commits its changes. Ask the user about changes you did not make.

## Build each step

Do the steps in order, one at a time. They build on each other and share one checkout.

1. Note the current commit with `git rev-parse --short HEAD`. It is `<base>` below. The session of this step is `<feature>-<step number>-<base>`, with only letters, numbers and hyphens in it.

2. Start the worker from the repository root. See [Start an agent](#start-an-agent).

   ```bash
   MINICLAUDE_AGENT=1 pi -p --session-id <session> --model <worker model> <<'MESSAGE'
   Read <worker.md> and follow it in <repository root>. Spec: <path of the spec>. Build Order step: <number>.
   MESSAGE
   ```

   `<worker model>` is the one your instructions name for workers. When they name none, use `"$PI_PROVIDER/$PI_MODEL:$PI_REASONING_LEVEL"`, which is the model of this session.

   Add to the message only what an earlier step reported for later ones and the spec does not say. Do not explain the step in your own words: the spec is the instruction.

3. Read the report, and check it with `git log --oneline <base>..HEAD` and `git status --porcelain`.
   - `Done.`, with commits and a clean working tree: go on to the review.
   - `Blocked.`: answer from the spec, the wiki or an earlier report when you can, and send the answer to the same worker. When the reason is one of those for which `AGENTS.md` has you stop and ask the user, ask the user.
   - Anything else: send the worker one message that says what is missing.

4. Start the reviewer.

   ```bash
   MINICLAUDE_AGENT=1 pi -p --session-id <session>-review --no-skills --no-mcp --model <reviewer model> --tools read,grep,find,ls,bash <<'MESSAGE'
   Read <step-reviewer.md> and do the review it describes in <repository root>. Spec: <path of the spec>. Build Order step: <number>. Base commit: <base>.
   MESSAGE
   ```

   `<reviewer model>` is the one your instructions name for reviewers. When they name none, use `"$PI_PROVIDER/$PI_MODEL:high"`.

   Do not pass on the worker's report or your own view of the work.

5. When the review starts with `Pass.`, go on to the next step. Otherwise weigh the findings first, because you know the product and the whole spec. Drop those about inputs the product will not get, and those whose fix costs more than the problem. When none are left, go on to the next step. Send the others to the same worker, word for word, by running its command again with this message:

   ```text
   A reviewer checked your step. Follow "When you get findings" in your brief.
   <findings>
   ```

   Then run the reviewer's command again with this message:

   ```text
   The worker answered your findings. Follow "When you review again" in your brief.
   <the worker's answer to each finding>
   ```

6. After two rounds of corrections, stop sending findings back. Open the code the remaining findings are about and decide: drop a finding that is wrong, fix a right one yourself, or correct the Build Order when the step itself is the problem.

When a report says that a step was larger than expected, split similar steps that are still to come before you start them.

## After the last step

Go on as `AGENTS.md` describes for a finished branch, with the bug, architecture and spec checks, and then the pull request. They look at the whole branch, which no step review did. Fix small findings yourself, and give larger ones to a new worker, with this message:

```text
Read <worker.md> and follow it in <repository root>, but instead of a Build Order step, fix these findings on the finished branch. Spec: <path of the spec>.
<findings>
```

List in the pull request the corrections to the spec that the workers reported.

## Start an agent

- Use the `bash` tool with its `timeout` set to `3600` seconds. An agent prints nothing until it is done.
- The same `--session-id` continues the same agent, which still knows its work. The warning that no session has that ID is expected the first time.
- When a command fails or times out, look at `git status --porcelain` and `git log --oneline <base>..HEAD`, then run it once more with a message that asks the agent to continue. When it fails again, stop and tell the user.
- When Pi does not know a model or has no access to it, stop and tell the user. Do not pick another model.
- After a review, check that `git status --porcelain` and `git rev-parse HEAD` have not changed. If they have, the reviewer changed something: tell the user what, and do not undo it.
