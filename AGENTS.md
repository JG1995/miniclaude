# Working on miniclaude

This repository is a plugin for Claude Code and Codex, and a package for Pi. `README.md` says what each folder holds and how the plugin is used.

* The files in `template/` are starter files that the `init-project` skill copies into other projects. Edit them as content: their instructions, such as the workflow in `template/AGENTS.md`, do not apply to work in this repository, which has no `.wiki/`.
* Keep wording in `skills/`, `agents/` and `template/AGENTS.md` free of one tool's commands. What only Claude Code needs goes in `claude/` or, for target projects, `template/CLAUDE.md`, what only Codex needs goes in `codex/`, and what only Pi needs goes in `pi/`.
* Settings for target projects go in `template/.claude/` and `template/.codex/`, because plugins cannot install them directly. Pi needs none: the extensions in `pi/extensions/` do that job from the package, and also add to Pi's instructions what differs from `template/AGENTS.md`.
* `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json` and `package.json`, which is Pi's manifest, hold the version. Change them together in a version bump.
* Add hooks in `hooks/hooks.json` when you need them.
