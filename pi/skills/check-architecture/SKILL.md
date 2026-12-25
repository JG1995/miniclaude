---
name: check-architecture
description: Have a separate agent check a branch, or the whole codebase, against .wiki/ARCHITECTURE.md. Use before opening a PR and before a version bump. Not a bug review or a spec check; those are check-bugs and check-spec.
---

# Check the architecture

Read `../../start-checker.md`, relative to this file, and follow it with:

- **Checklist:** `../../../agents/architecture-checker.md`, relative to this file.
- **Role:** `checker`
- **Title:** `Architecture check`
- **Task:** `Mode: branch, with base branch <base>.` or, before a version bump, `Mode: whole codebase.`
