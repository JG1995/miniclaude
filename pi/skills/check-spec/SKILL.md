---
name: check-spec
description: Have a separate agent check a feature branch against the spec in .wiki/features/ that it implements, and report what the branch does not deliver. Use before opening the PR for a feature built from a spec. Not a bug review or an architecture check; those are check-bugs and check-architecture.
---

# Check the spec

Read `../../start-checker.md`, relative to this file, and follow it with:

- **Checklist:** `../../../agents/spec-checker.md`, relative to this file.
- **Role:** `read-only-checker`
- **Title:** `Spec check`
- **Task:** `Spec: <path of the spec>. Changed files: <paths>.` For a UI feature, add `Screenshots: <paths>.` List the changed files with `git diff --name-only <base>...HEAD`.
