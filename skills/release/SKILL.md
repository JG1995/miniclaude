---
name: release
description: Release a new version of a project set up with miniclaude. Checks the whole codebase against .wiki/ARCHITECTURE.md, turns mistakes that keep coming back into lint or architecture rules, then bumps the version in a pull request of its own. Use when the user asks for a release or a version bump. Not for merging a feature branch, publishing or deploying.
---

# Release a version

A release is also the moment to look at the whole project instead of one branch. Do that first, then bump the version.

## Steps

1. Check the latest CI run on `main`. If it failed, fix that first. If pull requests are waiting for approval, and the project's `AGENTS.md` starts new branches from them, the release builds on them too: tell the user which ones it will include.

2. Run miniclaude's architecture check on the whole codebase. Update `.wiki/ARCHITECTURE.md` from its findings, and schedule the refactors they call for in `.wiki/TODO.md` or `.wiki/BACKLOG.md`.

3. Look for mistakes that keep coming back. Read the messages of all commits since the previous version bump, or of all commits when there is none, and group the fixes by the kind of mistake they correct. For each kind seen three or more times:
   - turn on the linter rule that catches it, as an error; or
   - when the mistake is about how a kind of problem is solved, add the right pattern to the rules in `.wiki/ARCHITECTURE.md`.

   Leave the rest to review, which caught them in the first place.

4. If steps 2 and 3 changed tracked files, open a pull request for those changes, so the version bump has one of its own. Continue without waiting for approval when the project's `AGENTS.md` starts new branches from a waiting pull request. Otherwise continue once the user has approved it and it is merged.

5. Choose the version by SemVer, from what changed since the previous one. The first version is `0.1.0`. `1.0.0` is the first release that meets the release criteria in `.wiki/PRD.md`; `0.x` versions do not have to meet them.

6. Bump the version everywhere the project records it, in a pull request of its own. Merge it last: once the user has approved it, every pull request below it is merged, and CI has passed on `main` after those merges.
