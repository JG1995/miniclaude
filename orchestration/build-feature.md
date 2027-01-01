# Build a feature

You own the result. Use the project's `AGENTS.md` for scope, architecture, tests, commits and the PR. The platform skill explains how to start agents. If the user wants a solo build, do the implementation yourself.

## Identify ready steps

Use the spec the user named or the one that unambiguously matches the request. If a feature needs a spec, follow the project rules to write it first. Read the spec, the project's rules and the relevant code. Resolve open questions first. Follow the project workflow to create or resume the feature branch. Commit a new spec before implementation so every worktree has it. Preserve unrelated work. On resumption, check the commits, worktrees, code and tests before deciding what remains.

Track step numbers, prerequisites, owners, commits and verification in this session. A step is ready once its direct prerequisites have passed their checks and are present in its checkout. Start with `Requires none.` For a legacy plan without complete dependency declarations, follow the written order. Honour stricter project rules. Fix missing references, cycles and incorrect dependencies in the spec before relying on them. Follow the project's rules for spec corrections and never use a correction to reduce scope.

## Choose who does it

- Build small or tightly coupled changes yourself. Keep architecture decisions, uncertain contracts, hard debugging and integration with the main session. Read code wherever it matters.
- Delegate independent investigations, library comparisons, log analysis and well-defined implementation when that saves time or keeps bulky output out of the conversation. Work on something else while agents run when possible.
- Group related steps for one worker when they share context. A worker can build a chain in order if it verifies and commits each prerequisite first. Split a large assignment at testable boundaries. Keep one owner responsible for integrating and verifying the whole step before dependent steps begin.
- Give each implementation assignment the absolute checkout path, spec path within it, step numbers, base commit, owned files or responsibilities, constraints and expected checks. Give only the context missing from the repository. For research, give the question, checkout, scope and evidence needed. Record the agent ID for follow-up. Keep branches, integration, planning notes and PRs under your control.

## Isolate writes

Use one writer per checkout, including yourself. Run independent readers together against a stable revision. Serialize work touching the same contracts, generated files, lockfiles, services or test data unless you can isolate them too.

For parallel writes, start from a clean feature checkout. For each assignment record the feature branch’s current `HEAD` as the base and run `git worktree add --detach <unique-path> <base>`. Use an accessible path outside the checkout. Verify the worker can reach that path, the correct commit, project instructions, protections and test dependencies. Keep secrets out of the worktree. Assign distinct ports, build directories and disposable test data where needed. If isolation is unavailable, use one writer at a time in the feature checkout.

## Integrate completed work

1. Confirm the worker has finished. Check `git status --porcelain`, inspect `git log --oneline <base>..HEAD` and the diff in its checkout, and match the report to the commits. Decide whether to review as described below.
2. Integrate clean, completed assignments one at a time in dependency order. For a separate worktree, run `git cherry-pick <base>..<worker-tip>` from the clean feature branch. If you have integrated part of the range, use the last integrated worker commit as the lower bound. Skip this command for work already on the feature branch.
3. Resolve conflicts against the spec and rerun affected checks on the combined code before starting dependent work. Bring any required evidence or screenshots back to the feature checkout.
4. Remove only clean worktrees you created after verifying their work is integrated. Preserve unfinished or unexpected changes.

## Decide whether to review

Intermediate review is optional. Ask for an independent review when a shared contract has many dependants, a mistake could lose data, evidence conflicts, or a worker is uncertain. Review several commits together when that gives a clearer picture. Skip routine intermediate reviews when the tests and your inspection settle the question.

Give a fresh reviewer the checkout, spec, steps, exact commit range and any specific risk to examine. Withhold implementation reports and your assessment. For reviewers and researchers, compare `HEAD` and working tree status before and after against a stable checkout. Investigate unexpected changes without discarding them.

Check findings against the code. Send actionable findings back to the same worker while its checkout is current, or fix them yourself. Recheck the affected behaviour. Decide whether another review adds value. If an agent fails or reports a blocker, inspect its progress before resuming, reassigning or taking over. Ask the user when the project rules require it. Never treat a missing report, skipped check or unresolved requirement as success.

## Finish

Verify the integrated branch against every criterion, constraint, edge case and required external check. Run the project's tests, typecheck and lint on the combined result. Always run the project's independent bug, architecture and spec checks on the finished branch with fresh reviewers. Intermediate reviews never replace them. Address findings, recheck fixes and follow the project's reporting and PR rules, including listing corrections to the spec.
