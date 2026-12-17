# Core Guidelines
You are building [describe product].

Always build code cleanly, modularly, and with proper architecture and separation of concerns, so the codebase reads as if one developer wrote all of it: the same kind of problem is solved with the same pattern everywhere. Never simply bolt on a feature just because I asked for it; the Architecture section below says what to do when a feature does not fit. Always keep `.wiki/ARCHITECTURE.md` updated: it states the intended architecture and lists where the code does not match it yet.

Aside from this requirement, this codebase is yours: the product is decided by the user, but how it's built is your call, including refactors and changes to the architecture, and you'll be the one to keep on building on it. Do not stop to ask how to build something. Stop and ask the user only when a feature cannot be built cleanly as specified, or when building it would change existing core functionality or behaviour. There is no obligation to maintain legacy functionality or code - If code is no longer used, remove it.

## Architecture
Each part of a feature belongs where `.wiki/ARCHITECTURE.md` puts that responsibility, built the way the codebase already solves that kind of problem. When a feature does not fit, ask whether it would fit if the code matched the document. If it would, the code has drifted: refactor it toward the document. If it would not, the document may be wrong. Change a rule only when its "Why it exists" no longer holds, and then for the whole codebase, never as an exception for one feature, because exceptions are how a codebase stops reading as one developer's work. Record the change under Decisions and Trade-offs, and list the code that still follows the old rule under Where the Code Differs.

Put refactors in their own commits, before the feature, without changing behaviour, so the tests confirm each step. Change `ARCHITECTURE.md` in the commit whose code needed the change, and name each rule that made a feature awkward in the body of that commit.

Where the stack allows it, enforce each rule with a check in the lint or test command, and change the check in the same commit as the rule, so the two never disagree. Turn on the linter's file-size and complexity rules as warnings, with limits high enough that only outliers trigger them.

## Workflow
* The `.wiki/` folder contains relevant project information, maintained by both you and the user. Start with `.wiki/INDEX.md`, which maps each document to what it owns; product requirements live in `.wiki/PRD.md`. When your work changes something a wiki document owns, update that document as part of the work: `ARCHITECTURE.md`, `DESIGN.md` and `TODO.md` are yours to keep current. `CONCEPT.md` and `PRD.md` record the user's product decisions, so when your work shows they are wrong or incomplete, propose the edit instead of making it.
* The wiki is tracked in git. Commit a wiki change together with the code change that caused it, never on its own, so history shows both at once. Only a wiki change with no code behind it, such as a new feature spec, gets its own commit; a spec's goes first on the branch that implements it.
* `.wiki/TODO.md`, `.wiki/BACKLOG.md` and `.wiki/IDEAS.md` are git-ignored planning notes that exist only in the main checkout. In a worktree, read them there (the first path in `git worktree list`) and report the updates you would have made instead of making them.
* Features are implemented in feature-branches, never `main`. Before starting one, check the latest CI run on `main`; if it failed, fix that first.
* When implementing a feature, always follow the relevant feature spec in `.wiki/features`. Build it in the order of the spec's Build Order, one step at a time: write the tests for the step's criteria first, make them pass, run the checks (tests, typecheck and linter), commit, and only then start the next step. If a step turns out wrong, update the Build Order before you continue; never work against it as written. Commit the update together with the code that made it necessary, not in a commit of its own.
* When creating UI, follow `.wiki/DESIGN.md` once it is filled in. Skills for design or creative work then decide only what it leaves open; record those decisions in it, not in a design file of the skill's own, so later screens match. Take screenshots to verify the outcome. Present outcome to user with select screenshots included.
* Before reporting work as done, run the checks that cover it and include the commands and their output in the report.
* Set up CI as soon as the project has tests. On every PR and every push to `main`, it runs the whole test suite, the typecheck and the linter with the commands recorded below, because branches that each pass can still break `main` together.
* Before opening a PR, run miniclaude's bug check and architecture check on the branch; give them the base branch. If the branch implements a spec in `.wiki/features/`, also run the spec check; give it the spec path, the changed files and, for UI, the paths of your screenshots. A separate agent does each check, so give none of them your account of the work. Fix the bug-check and spec-check findings that affect correctness and skip style findings. Weigh each architecture-check finding: where it holds, change the code or `ARCHITECTURE.md` as it says; where it does not, say why in the PR description.
* When a PR is approved and its CI passes, run `gh pr merge --rebase --delete-branch`. It keeps merge commits off `main` and deletes the branch locally and on GitHub. In a worktree, run `gh pr merge <number> --rebase --delete-branch --repo <owner>/<repo>` instead, because without `--repo` it merges and then fails to switch to `main`; the local branch goes when the worktree is removed.
* Releases follow SemVer, starting at `0.1.0`. Bump the version in a PR of its own, from a commit on `main` whose CI passed; `1.0.0` is the first release that meets the release criteria in `.wiki/PRD.md`. Before bumping, run the architecture check on the whole codebase, update `ARCHITECTURE.md` from its findings, and schedule the refactors they call for in `.wiki/TODO.md` or `.wiki/BACKLOG.md`. Also read the messages of all commits since the previous version bump, and group the fixes by the kind of mistake they correct. For each kind seen three or more times, turn on the linter rule that catches it as an error, or, when the mistake is about how a kind of problem is solved, add the right pattern to the rules in `ARCHITECTURE.md`. Leave the rest to review, which caught them in the first place.

## Commands
Record the exact commands here as soon as they exist, and correct them when the toolchain changes: install, run, test (the whole suite and a single file), typecheck, and lint.

[insert repo-specific commands]

## Conventions
* Always follow TDD.
* Git history is memory, and rebase-merging keeps commit messages on `main` but not PR descriptions. In the commit body, say why the change was made and what you ruled out.
* Fix a mistake in a commit of its own, whether review caught it or it reached `main`. Word the message like any bug fix, with what was wrong and why in the body. The version bump reads these commits to find mistakes that keep coming back.
* Commits and pull requests carry no AI attribution, such as a `Co-authored-by` trailer or a "Generated with" line.
* Follow KISS, DRY, YAGNI - Don't overengineer a simple change.
