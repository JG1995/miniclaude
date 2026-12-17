# Working on miniclaude

This repository is a plugin for Claude Code and Codex. `README.md` says what each folder holds and how the plugin is used.

* The files in `template/` are starter files that the `init-project` skill copies into other projects. Edit them as content: their instructions, such as the workflow in `template/AGENTS.md`, do not apply to work in this repository, which has no `.wiki/`.
* Keep wording in `skills/`, `agents/` and `template/AGENTS.md` free of one tool's commands. What only Claude Code needs goes in `template/CLAUDE.md`, and what only Codex needs goes in `codex/`.
* Settings for target projects go in `template/.claude/` and `template/.codex/`, because plugins cannot install them directly.
* Both manifests hold the version. Change them together in a version bump.
* Add hooks in `hooks/hooks.json` when you need them.
