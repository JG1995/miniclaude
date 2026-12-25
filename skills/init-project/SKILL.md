---
name: init-project
description: Populate the current repository with the miniclaude starter files (AGENTS.md and CLAUDE.md, Claude Code and Codex project settings, .gitignore and .gitattributes entries, a pre-commit hook, and the .wiki/ project docs). Use when the user asks to initialise, bootstrap, or set up a new project with miniclaude. Not for updating an already initialised project's wiki content.
disable-model-invocation: true
---

# Initialise a project

Copy the starter files from the plugin's `template/` folder into the root of the current Git repository, without overwriting anything the project already has.

`<plugin>` below is the plugin's root folder, two levels above the folder that holds this file. Use its absolute path.

In Codex, the sandbox blocks three commands below, because they write to `.codex/` or `.git/` or use the network: the copy in step 3, and the hook install and the gitleaks script in step 8. Ask for approval the first time you run each one, and say what it writes.

## Steps

1. Find the target root with `git rev-parse --show-toplevel`.
   - If the current directory is not a Git repository, stop and ask the user whether to run `git init` first. If they decline, stop: the skill needs a Git repository for its ignore patterns and hook.
   - If the target root is not the current directory, the current directory sits inside another repository. Stop and ask the user whether to set up that repository's root, or to run `git init` in the current directory to make it a repository of its own. Continue only with the root they choose.

2. List the template files and check which already exist in the target:

   ```bash
   cd "<plugin>/template" && find . -type f | sort
   ```

   For each path, test whether `<target-root>/<path>` exists. Keep two lists: files to copy and files that already exist.

3. Copy only the missing files, preserving directories:

   ```bash
   cp -Rn "<plugin>/template/." "<target-root>/"
   ```

   `-n` never overwrites an existing file.

   `AGENTS.md` and `CLAUDE.md` belong together: `AGENTS.md` holds the project's rules, and `CLAUDE.md` imports it and adds what only Claude Code needs. When the target has exactly one of them, do not add the other, because the project already keeps its rules somewhere else. Use this command instead of the one above, and tell the user which file was left out:

   ```bash
   cd "<plugin>/template" && find . -type f ! -path ./AGENTS.md ! -path ./CLAUDE.md -exec sh -c 'for f; do [ -e "$0/$f" ] || { mkdir -p "$0/$(dirname "$f")" && cp "$f" "$0/$f"; }; done' "<target-root>" {} +
   ```

   If the target has only `CLAUDE.md`, add that Codex does not read it, and that the miniclaude README describes the move to `AGENTS.md`.

4. Activate the template's ignore patterns. In the template `.gitignore`, every pattern is commented out with a `#~ ` prefix so the miniclaude repo itself still tracks those files, and the file opens with a `# Template note:` comment block that explains this.
   - If `.gitignore` was copied in step 3, delete the template note block (and the blank line after it) and strip the `#~ ` prefix from every line:

     ```bash
     sed -i -e '/^# Template note:/,/^$/d' -e 's/^#~ //' "<target-root>/.gitignore"
     ```

   - If the target already had a `.gitignore`, append each template line it lacks instead of replacing the file: section comments as they are, patterns without the `#~ ` prefix, and never the template note.

5. If the target already had a `.gitattributes`, append each template line it lacks instead of replacing the file. The template stores text files with LF line endings. If the repository already has commits, also run `git -C "<target-root>" add --renormalize .`, so files committed with Windows line endings are stored with LF from the next commit on, and tell the user these files are now staged.

6. If the target already had a `.claude/settings.json`, merge the template's settings into it instead of replacing the file:
   - Append the `permissions.deny` rules it lacks, in the template's order. A `!` rule only exempts paths from the rules listed before it.
   - Set `attribution.commit` and `attribution.pr` to `""`, so commits and pull requests carry no Claude attribution.
   - Leave every other key as it is.

7. If the target already had a `.codex/config.toml`, leave it as it is. When it does not block `.env` files, show the user the template's version and say that the project's own file was kept.

8. Install the pre-commit hook. It blocks a commit on `main` or `master` (except the first commit of a new repository), a commit whose staged changes have whitespace errors or leftover conflict markers, and a commit whose staged changes contain a secret, found by gitleaks. It also blocks while gitleaks is missing or older than 8.19. It ships with this skill rather than the template, so it goes into the clone's own hooks folder and never becomes a project file.
   - If `git -C "<target-root>" config --get core.hooksPath` prints a path, the project uses its own hooks folder, for example through a hook manager such as husky. Do not install the hook; tell the user they can call `<plugin>/skills/init-project/scripts/pre-commit` from their own pre-commit hook.
   - Otherwise find the hooks folder with `git -C "<target-root>" rev-parse --path-format=absolute --git-path hooks`. If it already has a `pre-commit` file, leave it as it is. If not, install the hook:

     ```bash
     mkdir -p "<hooks-dir>" && cp "<plugin>/skills/init-project/scripts/pre-commit" "<hooks-dir>/pre-commit" && chmod +x "<hooks-dir>/pre-commit"
     ```

   - Install gitleaks if it is missing or too old, without asking: the README tells users that the skill does this. Run the bundled script, in Codex with approval, and keep its output for the report:

     ```bash
     sh "<plugin>/skills/init-project/scripts/install-gitleaks.sh"
     ```

     It does nothing when a usable gitleaks is already on PATH. Otherwise it uses Homebrew when available, or downloads the latest release from GitHub, checks it against the published checksums and puts it in `~/.local/bin`. Do not install gitleaks any other way: if the script fails, report its error instead.

9. Fill the placeholders in the target `AGENTS.md`, only if it was copied in step 3:
   - `[describe product]`: ask the user for a one-sentence product description, unless they already gave one, and word it to fit the sentence it goes in.
   - `[insert repo-specific commands]`: list the install, run, test, typecheck, and lint commands you can find in the repository (for example in `package.json`, `Makefile`, `pyproject.toml`, or `Cargo.toml`). If there are none yet, replace the placeholder with `None yet.` and say so.

10. Report what was copied, what was merged or skipped because it already existed, and any placeholder left unfilled. Tell the user that `.claude/settings.json` stops Claude from reading or writing `.env` files other than `.env.example` and turns off Claude attribution in commits and pull requests, that `.codex/config.toml` blocks the same `.env` files in Codex but only after the user marks the project as trusted there, that miniclaude itself blocks them in Pi, where a shell command can still get around the block, that `.env` files other than `.env.example`, `.claude/`, `.codex/`, `.pi/` and the planning notes `TODO.md`, `BACKLOG.md` and `IDEAS.md` in `.wiki/` are git-ignored, that the rest of `.wiki/` is tracked and so is as public as the repository, and that `.gitattributes` stores text files with LF line endings. Say whether the pre-commit hook was installed, that it keeps commits off `main` so work starts on a feature branch, and what the gitleaks script did: which version it found or installed, and where. If it failed, or printed that `~/.local/bin` is not on PATH, pass that on and say that commits are blocked until gitleaks 8.19 or later is on PATH. Tell the user that the hook lives in this clone only, so a fresh clone has no hook until this skill runs there again; files that already exist are skipped. Point the user to `.wiki/INDEX.md` as the starting point.

Do not commit. The `.claude/` and `.codex/` folders and the planning notes in `.wiki/` are git-ignored by design.
