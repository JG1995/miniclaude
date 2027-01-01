---
name: build-feature
description: Build a feature from its spec in .wiki/features/ by handing each Build Order step to a separate worker agent and having a separate reviewer check it. Use when you implement a spec with three or more Build Order steps. Not for writing a spec, or for smaller features, bug fixes and refactors, which you build yourself.
---

# Build a feature with workers

You coordinate the build. A worker writes the code of one Build Order step, a reviewer checks it, and you decide what happens next. The project's `AGENTS.md` still says how a feature is built. This skill only changes who does the work.

This conversation has to last for the whole feature, so keep code out of it. Read the spec, the reports, `git log` and `git diff --stat`. Leave diffs, source files and test output to the workers and reviewers, and open one only to settle a disagreement between them.

You start the agents with `../../scripts/agent.sh`. The instructions for the worker are in `../../worker.md` and those for the reviewer in `../../step-reviewer.md`. All three are relative to this file, and the commands below name them as `<agent.sh>`, `<worker.md>` and `<step-reviewer.md>`: fill in their absolute paths. You do not need to read them.

## Before the first step

1. Read the spec. When it still lists an open question, ask the user first, as `AGENTS.md` says.
2. Create the feature's branch as `AGENTS.md` describes, and commit the spec on it if it is not committed yet.
3. Run `git status --porcelain`. Start only from a clean working tree, because a worker commits its changes. Ask the user about changes you did not make.

## Build each step

Do the steps in order, one at a time. They build on each other and share one checkout.

1. Note the current commit with `git rev-parse --short HEAD`. It is `<base>` below.

2. Start the worker from the repository root. See [Start an agent](#start-an-agent).

   ```bash
   sh <agent.sh> start worker "Worker: step <number>" <<'MESSAGE'
   Read <worker.md> and follow it in <repository root>. Spec: <path of the spec>. Build Order step: <number>.
   MESSAGE
   ```

   Add to the message only what an earlier step reported for later ones and the spec does not say. Do not explain the step in your own words: the spec is the instruction.

3. Read the report, and check it with `git log --oneline <base>..HEAD` and `git status --porcelain`.
   - `Done.`, with commits and a clean working tree: go on to the review.
   - `Blocked.`: answer from the spec, the wiki or an earlier report when you can, and send the answer to the same worker. When the reason is one of those for which `AGENTS.md` has you stop and ask the user, ask the user.
   - Anything else: send the worker one message that says what is missing.

4. Start the reviewer.

   ```bash
   sh <agent.sh> start reviewer "Reviewer: step <number>" <<'MESSAGE'
   Read <step-reviewer.md> and do the review it describes in <repository root>. Spec: <path of the spec>. Build Order step: <number>. Base commit: <base>.
   MESSAGE
   ```

   Do not pass on the worker's report or your own view of the work.

5. When the review starts with `Pass.` and leaves no required verification outstanding, go on to the next step. Otherwise weigh the findings first, because you know the product and the whole spec. Drop findings about impossible inputs or disproportionate fixes only when no requirement depends on them. Get the user's explicit approval before reducing scope or deferring required verification. Advance only when all required work and checks for the step are complete. Send the remaining findings to the same worker, word for word:

   ```bash
   sh <agent.sh> send worker <worker's ID> <<'MESSAGE'
   A reviewer checked your step. Follow "When you get findings" in your brief.
   <findings>
   MESSAGE
   ```

   Then send the answer to the same reviewer:

   ```bash
   sh <agent.sh> send reviewer <reviewer's ID> <<'MESSAGE'
   The worker answered your findings. Follow "When you review again" in your brief.
   <the worker's answer to each finding>
   MESSAGE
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

- Run each command from the repository root, with the `bash` tool and its `timeout` set to `3600` seconds. It prints nothing until the agent is done.
- It then prints the agent's report and `Agent: <ID>`. Keep the ID, because you need it to send the agent anything.
- In Paseo, the agents show up as subagents of this session, and the user can write to them directly. When a report says that the user did, treat what they asked for as part of the feature.
- When the output says to wait again, do what it says and run `sh <agent.sh> wait <ID>`. The agent has not failed.
- When a command fails in any other way, look at `git status --porcelain` and `git log --oneline <base>..HEAD`, then send the agent a message that asks it to continue. When that fails too, or there is no ID, stop and tell the user.
- When Pi does not know a model or has no access to it, stop and tell the user. Do not pick another model.
- After a review, check that `git status --porcelain` and `git rev-parse HEAD` have not changed. If they have, the reviewer changed something: tell the user what, and do not undo it.
