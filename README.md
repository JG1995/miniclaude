# miniclaude

A plugin for Claude Code, Codex and Pi, with project starter files plus skills and agents for building products with any of them.

## Layout

All three tools install the same repository. What only some of them need is kept apart:

| Path | Holds | Used by |
| --- | --- | --- |
| `skills/` | One folder per skill, each with a `SKILL.md` | All |
| `agents/` | Instructions for implementers, researchers, reviewers and checkers | Claude Code loads them as subagents. Codex and Pi use their bodies as instructions. |
| `orchestration/` | How the main session plans, delegates, reviews and integrates work | All |
| `checklists/` | The bug review checklist, for the tools without a `/code-review` | Codex and Pi |
| `claude/` | The skill that coordinates a build with Claude Code subagents | Claude Code |
| `codex/` | The skills that coordinate builds and start the checkers in Codex | Codex |
| `pi/` | Build and checker skills, the agent launcher and extensions for project instructions, tool limits and `.env` protection | Pi |
| `template/` | Starter files that `init-project` copies into a project | All |
| `.claude-plugin/`, `.codex-plugin/`, `package.json` | The manifest for each tool; `package.json` is Pi's | One each |
| `.claude-plugin/marketplace.json` | Lets you install the plugin straight from this repository | Claude Code and Codex |
| `AGENTS.md`, `CLAUDE.md`, `.claude/` | Rules and settings for working on miniclaude itself; not part of the plugin | All |

The rules for changing these files are in `AGENTS.md`. The instructions in `template/` are meant for other projects, so `.claude/settings.json` keeps Claude Code from loading them while you work on this one.

## Try it locally

```bash
claude --plugin-dir /path/to/miniclaude
```

```bash
pi -e /path/to/miniclaude
```

Codex has no such option: install it from your local checkout as below.

## Install

In Claude Code:

```bash
claude plugin marketplace add JG1995/miniclaude
claude plugin install miniclaude@miniclaude
```

In Codex:

```bash
codex plugin marketplace add JG1995/miniclaude
codex plugin add miniclaude@miniclaude
```

In Pi, where brand-identity is a package of its own:

```bash
pi install git:github.com/JG1995/miniclaude
```

```bash
pi install git:github.com/fatihaydost/brand-identity-skill@3ba008e57b9363cf2a9117303237f951a7c1ef00
```

The miniclaude command for each tool also takes the path of a local checkout, in place of `JG1995/miniclaude` or, in Pi, of everything after `pi install`.

This README writes skills the way Claude Code starts them, such as `/miniclaude:spec`. In Codex, type `$miniclaude:spec` instead, and in Pi `/skill:spec`.

The sections below say "Claude" for whichever of the three tools you use, unless they name a difference.

### What differs in Codex

- **Trust:** Codex reads a project's `.codex/config.toml`, which blocks `.env` files, only after you mark the project as trusted.
- **Approvals:** Codex's default sandbox blocks network access and writes to `.git/` and `.codex/`. Expect a prompt when it commits, pushes, opens a pull request, or runs `init-project`.
- **Checkers:** Codex cannot limit a subagent to reading. The checkers are told to change nothing, and the skill that starts them compares the repository before and after.

### What differs in Pi

- **Approvals:** Pi does not ask before it runs a command. It commits, pushes, opens and merges pull requests, and installs gitleaks without a prompt, so only the instructions in `AGENTS.md` hold back a merge you have not approved.
- **`.env` files:** miniclaude blocks them with an extension instead of a project file. The block works in every project that has a `.wiki/INDEX.md`. It covers Pi's file tools, other tools that take a `path`, and common shell commands such as `cat .env`. A script, or a command it does not know, can still read the file, because Pi has no sandbox. To rule that out, keep the file outside the project folder and [run Pi in a container](https://pi.dev/docs/latest/containerization) that does not have it.
- **Checkers:** each one runs as a separate agent on the model of your session: [in Paseo](#see-the-agents-in-paseo) as a subagent, elsewhere in a second Pi process. The spec checker gets only tools that read. The other two also get a shell, are told to change nothing, and the skill that starts them compares the repository before and after.
- **Skill names:** Pi does not put the package name in front of a skill. When two packages have a skill with the same name, Pi loads the first one and warns about the other.
- **Updates:** `pi update --extensions` moves miniclaude to the newest commit on `main`, also between versions.

### Third-party tools

miniclaude relies on the tools below. Claude Code installs brand-identity along with miniclaude, and `init-project` installs gitleaks. You install the rest yourself, and outside Claude Code, brand-identity too.

| Tool | Needed for | Installed by |
| --- | --- | --- |
| [brand-identity](https://github.com/fatihaydost/brand-identity-skill), at commit `3ba008e` | Choosing the identity that `design-system` turns into `.wiki/DESIGN.md`. `design-system` also runs its scripts to measure contrast and render a specimen. | Claude Code, with miniclaude. In Pi, you, with the [second command](#install). Elsewhere, [by hand](#install-brand-identity-by-hand). |
| Python 3.10 or later | brand-identity's scripts | You |
| [uv](https://docs.astral.sh/uv/), optional | Letting brand-identity's scripts fetch their Python packages into a cached environment of their own. Without it, the skill's `brand.py check` prints the pip commands to run instead. | You |
| A Chromium-based browser, such as Chrome, Chromium, Edge or Brave | brand-identity's renders and the `design-system` specimen. Without one, `design-system` writes the document without rendering it. | You |
| [gitleaks](https://github.com/gitleaks/gitleaks) 8.19 or later | The pre-commit hook | `init-project`, as [Start a new project](#start-a-new-project) describes |
| Git 2.38 or later | Moving the branches of waiting pull requests with `git rebase --update-refs` | You |
| [GitHub CLI](https://cli.github.com/) (`gh`), signed in | Merging pull requests and pointing the next one at `main` | You |

brand-identity downloads fonts from Google Fonts and GitHub, and its Python packages from PyPI. Its [README](https://github.com/fatihaydost/brand-identity-skill#network-and-privacy) lists everything it contacts.

Updating from miniclaude 0.18.0 or earlier also installs brand-identity, but only in Claude Code 2.1.319 or later. An older version updates miniclaude without it, and `claude plugin list` then reports the dependency as missing. Update Claude Code, or install miniclaude again, which adds what is missing:

```bash
claude plugin install miniclaude@miniclaude
```

Claude Code installs no dependencies while non-essential traffic is turned off.

If you installed brand-identity from its own marketplace before, remove that copy, so Claude Code does not have two skills with the same name:

```bash
claude plugin uninstall brand-identity@brand-identity-skill
```

#### Install brand-identity by hand

In Codex, or another tool that reads Agent Skills, clone brand-identity at the pinned commit and link its skill folder into the tool's skills folder. Codex reads `~/.agents/skills/`:

```bash
git clone https://github.com/fatihaydost/brand-identity-skill ~/brand-identity-skill
```

```bash
git -C ~/brand-identity-skill checkout 3ba008e57b9363cf2a9117303237f951a7c1ef00
```

```bash
mkdir -p ~/.agents/skills && ln -s ~/brand-identity-skill/skills/brand-identity ~/.agents/skills/brand-identity
```

The pinned commit is the `sha` of the brand-identity entry in `.claude-plugin/marketplace.json`. When a new miniclaude version changes it, check out the new commit the same way. In Pi, run the [install command](#install) again with the new commit.

## Start a new project

In an empty Git repository, run `/miniclaude:init-project`. It copies `template/` into the repository without overwriting existing files, then fills the placeholders in `AGENTS.md`.

`AGENTS.md` holds the project's rules, and all three tools read it. Claude Code reads it through `CLAUDE.md`, which imports it and adds how Claude runs the checks before a pull request. Put a new rule in `AGENTS.md` unless only Claude Code needs it.

The copied `.claude/settings.json` does two things:

- It stops Claude from reading or writing `.env` files at any depth. `.env.example` stays readable.
- It turns off Claude attribution in commits and pull requests.

The copied `.codex/config.toml` blocks the same `.env` files in Codex. It uses Codex's permission profiles, which are in beta. Codex's documentation says that a `sandbox_mode` setting or a `--sandbox` option turns them off, so check the block with a test file if you use either. Pi needs no copied file, because [miniclaude's extension](#what-differs-in-pi) blocks them there. `AGENTS.md` asks all three tools to leave AI attribution out.

The copied `.gitignore` keeps `.env` files other than `.env.example`, `.claude/`, `.codex/`, `.pi/`, the `brand-identity/` work folder and the wiki's [planning notes](#keep-the-wiki-in-git) out of the project's history. In this repository its patterns are commented out with a `#~ ` prefix, so the template's own files stay tracked; `init-project` removes the prefixes when it copies the file.

The copied `.gitattributes` stores text files with LF line endings, so an editor that writes Windows line endings cannot turn a whole file into a diff.

`init-project` also installs a pre-commit hook. It blocks a commit when:

- it would land on `main` or `master`, except the first commit of a new repository, so work happens on feature branches as the copied `AGENTS.md` asks;
- the staged changes have whitespace errors or leftover conflict markers, found by `git diff --cached --check`; Markdown may keep two trailing spaces for a line break;
- the staged changes contain a secret, such as an API key or token, found by [gitleaks](https://github.com/gitleaks/gitleaks).

The hook ships with the skill, in `skills/init-project/scripts/pre-commit`, and goes into the clone's own `.git/hooks/`, so it never becomes a project file. That also means it lives in one clone only: run `/miniclaude:init-project` again in a fresh clone to install it there. The hook also blocks commits while gitleaks is missing or older than 8.19, which is the first version with the `gitleaks git` command it uses. If the project already sets `core.hooksPath`, for example through husky, the skill leaves the hooks alone.

**`init-project` installs gitleaks without asking** when it is missing or older than 8.19. It runs `skills/init-project/scripts/install-gitleaks.sh`, which:

- does nothing when a usable gitleaks is already on PATH;
- with Homebrew available, runs `brew install gitleaks`, or `brew upgrade gitleaks` when Homebrew installed the old version;
- otherwise downloads the latest release for your OS and CPU from [gitleaks' GitHub releases](https://github.com/gitleaks/gitleaks/releases), checks it against the release's published checksums, and puts the binary in `~/.local/bin`, without `sudo`. If `~/.local/bin` is not on your PATH, it says so and you need to add it.

The script handles Linux and macOS on x64 and arm64. Elsewhere, such as Windows outside WSL, it stops and points you to the [install instructions](https://github.com/gitleaks/gitleaks#installing). It never uses apt or other distribution packages, because they can lag behind and ship a gitleaks older than 8.19.

### Use Codex or Pi on an older project

Projects set up with version 0.11.0 or earlier keep their rules in `CLAUDE.md`. Codex does not read that file. Pi does, but the file names checks that only Claude Code has. A project you only use with Claude Code can stay as it is. `init-project` leaves the rules of such a project alone: it adds the other missing files, but not `AGENTS.md`. To change one:

1. Rename `CLAUDE.md` to `AGENTS.md`, and copy `template/CLAUDE.md` in its place.
2. In `AGENTS.md`, replace the two passages that name `/code-review` and the checker agents, before a pull request and before a version bump, with the ones from `template/AGENTS.md`. Add its rule on AI attribution.
3. Copy `template/.codex/config.toml` to `.codex/config.toml`, and add `.codex/` and `.pi/` to `.gitignore`.
4. In `.wiki/ARCHITECTURE.md`, change the mention of `CLAUDE.md` to `AGENTS.md`.
5. Commit `AGENTS.md`, `CLAUDE.md`, `.gitignore` and `.wiki/ARCHITECTURE.md` on a branch.

## Keep the wiki in git

The project docs in `.wiki/` are tracked, except for three planning notes:

| Tracked | Local only |
| --- | --- |
| `INDEX.md`, `CONCEPT.md`, `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `features/` | `TODO.md`, `BACKLOG.md`, `IDEAS.md` |

The tracked documents change only when the product or its design changes, so their history is worth keeping, and every clone and worktree needs them. The planning notes change with almost every feature and between features, which would fill the history with commits that say nothing about the code. They exist only in the main checkout, so Claude reads them there from a worktree and reports updates instead of making them.

The copied `AGENTS.md` has Claude commit a wiki change together with the code change that caused it. Only a wiki change with no code behind it, such as a new feature spec, gets its own commit.

The tracked documents are as public as the repository. Read them before you push to a public one.

### Track the wiki in an older project

Projects set up with version 0.10.0 or earlier ignore the whole wiki. To change one:

1. Remove its worktrees, because their `.wiki` is a link to the main checkout.
2. In `.gitignore`, replace the `.wiki` line with `/.wiki/TODO.md`, `/.wiki/BACKLOG.md` and `/.wiki/IDEAS.md`.
3. In `.claude/settings.json`, remove `.wiki` from `worktree.symlinkDirectories`.
4. In `CLAUDE.md`, replace the passages that say `.wiki/` is not in git with the ones from `template/AGENTS.md`.
5. Commit `.gitignore`, `CLAUDE.md` and `.wiki/` on a branch.

## Write the design system

First choose a brand identity with the brand-identity skill, one of miniclaude's [third-party tools](#third-party-tools). It writes its sets and guidelines kit to `brand-identity/` at the project root.

Then run `/miniclaude:design-system`. It turns the set you picked into `.wiki/DESIGN.md`: it maps the identity's colours and typefaces onto the template's tokens, decides layout, shapes, and component rules from the product's requirements, and measures the contrast of every colour pairing it specifies. Before it reports, it reviews its own draft for choices that would suit any product and replaces them with ones that have a source in this identity or this product. It then renders a small specimen from the finished document, looks at the result, and corrects the document. Rendering uses brand-identity's script and needs a Chromium-based browser. It asks you a question only when it cannot tell which set you chose or what the product needs, such as the target platform.

Other design skills you have installed help shape the document. `design-system` loads the ones that advise on visual or interface design, but a choice that comes from one still needs a source in this identity or this product, and the identity you picked wins. Once `.wiki/DESIGN.md` is filled in, it guides the product: the copied `AGENTS.md` has Claude follow it when creating UI. Design and creative skills then decide only what the document leaves open, and Claude adds those decisions to it. Some skills keep a design file of their own, such as a `MASTER.md`; Claude does not let one become a second source.

## Specify a feature

Every new feature gets a spec, and so does a change to what an existing feature does. Bug fixes, refactors and small adjustments do not need one.

Run `/miniclaude:spec <feature>`. It settles what the repository, the wiki, and convention already answer, asks you only about the decisions that have no safe default, then writes the spec to `.wiki/features/`. Its report lists what only you can supply, such as accounts and API keys, so the build does not stop for them. Build the feature in a fresh session in the same checkout: the spec is not committed yet, so a new worktree would not have it.

The spec ends with a build order. Each step names the criteria it delivers, the constraints and edge cases it handles and the earlier steps it needs. Each gets tests first and a commit when its checks pass. The numbers give one valid order. For example, a viewer might have this plan.

1. Verify the reader against a representative save and define the records the views share. Requires none.
2. Build the player view. Requires 1. Delivers AC-1.
3. Build the club view. Requires 1. Delivers AC-2.
4. Link a player to their club. Requires 2, 3. Delivers AC-3.

After step 1, either view can go first, or they can be built in parallel. Step 4 waits for both. When the code reveals a missing dependency, Claude updates the spec in the same commit as the code that showed it.

The spec also plans what the feature needs in order to fit the architecture, as the first steps of the build order: refactors that bring drifted code back in line with `.wiki/ARCHITECTURE.md`, changes to a rule that no longer holds, and rules that are missing. In a new project, the first spec also plans the first architecture and the toolchain that enforces it. Claude decides these while it writes the spec, because it then has the whole feature in view and no code is written yet. That also lets you write specs with a stronger model and build with a cheaper one, which follows written steps well but is more often confidently wrong about whether a rule should change. Claude lists the planned architecture changes when it reports the spec, so you can object before the build.

Before planning custom code, Claude checks what the project already provides and searches for libraries and third-party tools that could fill the gap. For example, a tool that reads Football Manager saves should check whether `fm-save` supports the target game version and the records it needs. If it does and fits the project, Claude uses it and builds only the missing parts. The spec records the choice or why the alternatives fell short.

For an external integration, the build order puts checks of uncertain assumptions before the code that relies on them. For example, an installed library can confirm that a method exists. To find out whether it returns a usable record before sign-in, Claude needs evidence such as a documented guarantee or a response from the running service. A mock that returns a record proves nothing about the service.

The copied `AGENTS.md` asks Claude to test behaviour at the lowest level that can show it. A single test can cover several criteria if it checks each outcome. Claude needs your approval to leave out or defer requested work or required verification. Until the agreed work and checks are complete, the step stays open and the PR waits.

### Build a feature

Ask Claude to implement a spec, or run `/miniclaude:build-feature` with its path. In all three tools the main session chooses how to build it. It can write the code itself, group related steps for one worker, or delegate independent work. Ask for a solo implementation to keep all coding in the main session.

The main session keeps responsibility for architecture, uncertain decisions and integration. It can send a researcher to compare libraries or trace a failure while it works. Parallel writers get separate worktrees based on the feature's current commit. When setup, access or shared resources prevent safe parallel work, writers take turns. The main session brings their commits onto the feature branch and checks the combined result.

**Intermediate reviews are optional.** A reviewer can check a shared contract before several steps depend on it, or examine a group of changes together. Routine work can proceed after its tests and the main session's inspection. The [independent checks before a PR](#review-before-a-pull-request) still cover the whole branch.

Delegation keeps lengthy investigations out of the main conversation. Each agent spends time and tokens reading the project, so small changes can be faster to build directly.

#### Models

The main session keeps the model you chose and can take over difficult work. Claude Code and Codex both request `xhigh` effort for implementers. Claude Code uses Haiku for research and bounded implementation and Sonnet for intermediate review. Codex uses GPT-6 Luna for research and bounded changes and GPT-6.2 Sol for demanding changes and intermediate review. Codex keeps research and review at `high` effort.

Pi uses the session model by default. To choose models for individual roles, add the following to `~/.pi/agent/settings.json` or to `.pi/settings.json` for one project.

```json
{
  "miniclaude": {
    "workerModel": "openai-codex/gpt-6-luna:high",
    "researcherModel": "openai-codex/gpt-6-luna:high",
    "reviewerModel": "openai-codex/gpt-6-sol:high"
  }
}
```

Set only the roles you want to change. Research uses the worker model unless you specify one for research. Each value is the provider and model as `pi --list-models` shows them, with an optional thinking level after the colon. The final Pi checkers keep the session model.

#### See the agents in Paseo

When Pi runs in [Paseo](https://paseo.sh), the workers, researchers, reviewers and checkers become subagents of your session. You can open one from the Subagents track to follow its whole conversation, write to it while it works, or stop it. When you write to a worker, it tells your session what you asked for in its report. This needs Paseo 0.22.4 or later, with the `paseo` command on the PATH of the agents it runs. miniclaude recognises Paseo by itself, so there is nothing to set up.

Stopping your session does not stop an agent that is already running in Paseo. Stop that one in Paseo too.

Paseo cannot limit the tools of a Pi agent, so miniclaude's extension does that for the researchers, reviewers and checkers. It has to be installed, not only loaded with `pi -e`, because each agent loads it again.

Without Paseo, each agent is a `pi -p` process. Pi shows nothing from it until it is done, but saves its session, so you can open it afterwards with `/resume`.

### Adopt dependency-aware builds in an existing project

Update the plugin. Merge the workflow bullet beginning “When implementing a feature” from `template/AGENTS.md` into the project rules. Merge section 8, Validation and Changing the Build Order from `template/.wiki/features/README.md` into `.wiki/features/README.md`. Keep project-specific rules.

Existing specs without complete `Requires` declarations still build in their written order. To allow independent steps to run concurrently in an unfinished spec, ask Claude to add the direct prerequisites to every step. Finished specs need no changes.

### Update testing and verification rules in an existing project

Updating the plugin leaves copied project files in place. Merge the changes on scope, reuse, verification and testing from Core Guidelines, Architecture, Workflow and Conventions in `template/AGENTS.md` into the corresponding sections of your project rules. Keep any project-specific rules. Copy the paragraph on external systems from `template/.wiki/INDEX.md` and the matching validation item from `template/.wiki/features/README.md` into the project's wiki.

### Add the build order to an older project

Projects set up with version 0.12.0 or earlier have no build order in their specs or in `AGENTS.md`. If the project still ignores its wiki, [track it](#track-the-wiki-in-an-older-project) first, because Claude commits a changed order together with the code. Then:

1. Copy `template/.wiki/features/README.md` over `.wiki/features/README.md`.
2. In `AGENTS.md`, or in `CLAUDE.md` if the project keeps its rules there, replace the line that starts with "When implementing a feature" with the one from `template/AGENTS.md`.
3. Run `/miniclaude:spec <feature>` for each spec that is not built yet, and ask it to add the criterion IDs and the build order. Specs of finished features can stay as they are.
4. Commit the changed files on a branch.

### Plan architecture changes in the spec in an older project

Projects set up with version 0.14.0 or earlier let Claude change the architecture while it builds. If the specs have no build order yet, [add it](#add-the-build-order-to-an-older-project) first. Then:

1. Copy `template/.wiki/features/README.md` over `.wiki/features/README.md`.
2. In `AGENTS.md`, or in `CLAUDE.md` if the project keeps its rules there, replace everything from the paragraph that starts with "Aside from this requirement" to the end of the Architecture section with the same part of `template/AGENTS.md`.
3. Run `/miniclaude:spec <feature>` for each spec that is not built yet, and ask it to check how the feature fits the architecture.
4. Commit the changed files on a branch.

### Resolve conflicting instructions in an older project

In projects set up with version 0.15.0 or earlier, some instructions contradict each other or leave Claude guessing, such as whether the code or the document is right when they disagree, which work needs a spec, and who approves a pull request. If the project predates the [architecture changes in specs](#plan-architecture-changes-in-the-spec-in-an-older-project), do that update first. Then:

1. Copy `template/.wiki/features/README.md` over `.wiki/features/README.md`.
2. In `AGENTS.md`, or in `CLAUDE.md` if the project keeps its rules there, replace the Core Guidelines, Architecture and Workflow sections with the ones from `template/AGENTS.md`. Keep the product description and any lines the project added.
3. In `CLAUDE.md`, add the Claude Code section from `template/CLAUDE.md`, or replace the one it has.
4. In `.wiki/INDEX.md`, replace the line on planned work and the Documentation lifecycle and Source of truth sections with the ones from `template/.wiki/INDEX.md`. If the project keeps its rules in `CLAUDE.md`, change the mentions of `AGENTS.md` in them.
5. In `.wiki/ARCHITECTURE.md`, replace the paragraph that starts with "This document is not fixed" with the one from the template, with the same change.
6. In `.wiki/CONCEPT.md`, replace the note under Target Audience that starts with "Fill this in first" with the one from the template, also with that change.
7. In `.wiki/TODO.md`, add the Proposed Architecture Changes section from the template, and move proposals already in the file there.
8. Run `/miniclaude:spec <feature>` for each spec that is not built yet, and ask it to name the constraints and edge cases each build step handles.
9. Commit the changed files on a branch. `TODO.md` is not tracked.

## Keep the architecture coherent

The copied `AGENTS.md` asks Claude to build the project as if one developer wrote all of it: each responsibility in the module `.wiki/ARCHITECTURE.md` gives it, and the same pattern wherever the same kind of problem comes up.

When a feature does not fit, Claude asks whether it would fit if the code matched `ARCHITECTURE.md`. If so, the code has drifted, and Claude refactors it first, in commits that do not change behaviour. It may do this at any time, also during a build and across many files, because such a refactor applies the architecture and does not change it. If not, the document may be wrong: Claude changes a rule when its stated reason no longer holds, and then for the whole codebase rather than as an exception for one feature. It decides this when it [writes the spec](#specify-a-feature). When it finds during a build that a rule should change or is missing, it proposes the change in `.wiki/TODO.md`, under Proposed Architecture Changes, and builds without it, and the next spec takes the proposal into account. The architecture checker tests each rule change in more detail before the pull request, and can still find that the document should change. Claude commits each change to the document together with the code that needed it.

Claude makes these decisions without asking. During a build, it stops and asks you only when:

- the spec still lists an open question;
- an acceptance criterion cannot be met, or meeting it would cross one of the spec's non-goals;
- the feature cannot be built cleanly as specified;
- the work would change existing core functionality or behaviour in a way that neither the spec nor your request calls for;
- the work would put data, security or money at risk in a way that neither of them settles.

Claude corrects any other mistake in a spec itself and lists the correction in the pull request, so you see it before you approve.

The Architecture section in `AGENTS.md` is short on purpose. `AGENTS.md` loads into every session, and current models know what a bolted-on feature looks like, so it holds only what Claude cannot see in the code: where to escalate, how a rule may change, and where decisions are recorded. The detailed tests live in the architecture checker.

`AGENTS.md` also has Claude enforce each rule in `ARCHITECTURE.md` with a lint or test check where the stack allows it, and turn on the linter's file-size and complexity rules as warnings. The plugin installs no linter of its own, because the stack is not known when a project starts.

## Review before a pull request

The copied `AGENTS.md` asks for up to three checks of the branch before a pull request. A separate agent does each one:

| Check | Claude Code | Codex and Pi |
| --- | --- | --- |
| Bugs in the changes | `/code-review <base>...<branch>` | `check-bugs` skill |
| Architecture | `miniclaude:architecture-checker` agent | `check-architecture` skill |
| Spec, when there is one | `miniclaude:spec-checker` agent | `check-spec` skill |

All three tools use the same architecture and spec checkers:

- The architecture checker checks the branch against `.wiki/ARCHITECTURE.md`: where each responsibility went, the document's rules, whether the branch solves each problem the way the codebase already does, and whether it bolts a feature onto unrelated code. For each disagreement it says whether the code or the document should change. Claude weighs each finding, changes that side where the finding holds, and says in the pull request why where it does not.
- The spec checker checks the branch against the spec it implements: each acceptance criterion, constraint, and listed edge case, and anything the spec rules out. A bug review cannot find a requirement that was never built, because missing code is not in the diff.

Neither checker sees Claude's account of the work. Both report findings and change nothing. In Claude Code and Pi, the spec checker can only read files. The architecture checker also runs shell commands to read the git history, and its instructions limit it to read-only git commands. Claude fixes gaps that affect correctness, fills missing test coverage and resolves outstanding verification. The spec checker flags external contracts supported only by mocks or synthetic fixtures. Both run on the session's model at high effort. Claude then pushes the branch and opens the pull request without asking.

In Claude Code, `/code-review` reuses the last effort level you typed when none is given, so typing `/code-review high` once sets the depth of later reviews.

## Run the checks in CI

The copied `AGENTS.md` has Claude set up CI as soon as the project has tests. CI runs the tests, the typecheck and the linter, with the commands recorded in `AGENTS.md`, on every pull request, whatever its base branch, and every push to `main`. The plugin ships no workflow file, because the stack is not known when a project starts.

- The run on a pull request shows the test results without relying on Claude's own report. It starts from a clean checkout, so code that depends on a git-ignored file, such as `.env`, fails there even when it works locally. It runs only the checks that cover the changed files or what those files depend on, such as shared code, dependencies, toolchain settings and the CI configuration. A pull request that changes no Rust files, for example, runs no Rust tests.
- The run on `main` runs every check. It finds branches that each pass but break `main` together, and failures that a pull request missed by skipping a check it needed. Claude checks the latest one before it starts a branch and fixes a failure first, so you do not have to watch for failures.
- CI caches dependencies and cancels a run when a newer push to the same branch replaces it. That saves the most after a merge, when Claude pushes every waiting branch again.

Claude merges a pull request only when you have approved it in the conversation and its CI passes, always by rebasing, so `main` has no merge commits, and deletes the branch in the same command. It merges a version bump only after CI has passed on `main` for everything before it. These are instructions, so nothing blocks a merge that ignores them. To have GitHub enforce passing CI, require the CI check in a [branch protection rule](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). On private repositories that needs a paid GitHub plan. A skipped check does not block the merge, because Claude sets up CI to skip it inside a run that starts anyway: GitHub leaves the required checks of a workflow that never starts pending.

### Run fewer checks in CI in an older project

Projects set up with version 0.17.0 or earlier run every check on every pull request. To run only the checks each pull request needs:

1. In `AGENTS.md`, or in `CLAUDE.md` if the project keeps its rules there, replace the line that starts with "Set up CI" with that line and the four below it from `template/AGENTS.md`. If there is no such line, add them to the Workflow section.
2. If the project already has a CI workflow, ask Claude to change it to follow the new lines, because they do not change a workflow that already exists.
3. Commit the changed files on a branch.

## Keep working while a pull request waits

A pull request that waits for your approval does not hold up the next feature. Claude starts the next branch from the branch of the newest waiting pull request and opens its pull request against that branch, so each one shows only its own changes. You still start each feature yourself, and you can approve whenever it suits you, in the session you are working in.

- **Order:** waiting pull requests merge from the oldest up, because each one contains the ones before it. If you approve a later one first, Claude tells you which ones still need your approval and carries on.
- **After a merge:** merging by rebasing gives commits new hashes, so Claude rebases the waiting branches onto `main` and force-pushes them with `--force-with-lease`, which refuses when GitHub has commits that this clone has not fetched. Their CI runs again. Your approval survives that, but Claude asks again if the pull request later changes what it does, for example because a conflict had to be resolved.
- **Review comments:** Claude fixes a comment on the branch of the pull request it is about, then rebases the ones above it.
- **Rejecting one:** the pull requests above it contain its commits. Tell Claude whether to rebuild them without it or to change it first.

The longer the row of waiting pull requests, the more a change to an early one costs, so approve or comment on the oldest first.

Before a merge, Claude points the next pull request at `main`. GitHub documents that it does this itself, but [an open GitHub CLI issue](https://github.com/cli/cli/issues/1168) reports that deleting the branch from the command line closes that pull request instead. `git rebase --update-refs`, which moves all the waiting branches at once, needs Git 2.38 or later.

### Keep working while a pull request waits in an older project

Projects set up with version 0.16.0 or earlier wait for each merge. They also ask you about every mistake in a spec, and do not say that Claude may push a branch and open its pull request. Projects set up with version 0.15.0 or earlier get steps 1 to 3 from [the update that resolves conflicting instructions](#resolve-conflicting-instructions-in-an-older-project): do that one first, then step 4.

1. Copy `template/.wiki/features/README.md` over `.wiki/features/README.md`.
2. In `AGENTS.md`, or in `CLAUDE.md` if the project keeps its rules there, replace the Core Guidelines and Workflow sections with the ones from `template/AGENTS.md`. Keep the product description and any lines the project added.
3. In `.wiki/INDEX.md`, replace the Source of truth section with the one from `template/.wiki/INDEX.md`. If the project keeps its rules in `CLAUDE.md`, change the mentions of `AGENTS.md` in it.
4. If the CI workflow runs only for pull requests into `main`, such as with `branches: [main]` under `pull_request`, remove that limit. Otherwise CI does not run on a pull request that waits on another one.
5. Commit the changed files on a branch.

## Release a version

Run `/miniclaude:release`. Before it bumps the version, Claude has the architecture checker review the whole codebase and the document itself: rules that keep getting in the way, gaps that pile up, decisions whose condition for revisiting has been met, and files that change in most commits and keep growing.

The skill also catches mistakes that keep coming back. Each mistake is fixed in a commit of its own, worded like any bug fix, and at each version bump Claude reads the commits since the previous bump and groups the fixes by the kind of mistake they correct. For a kind of mistake seen three or more times, Claude turns on the linter rule that catches it, or adds the right pattern to the rules in `ARCHITECTURE.md` when the mistake is about how a kind of problem is solved, so the architecture checker enforces it on every pull request. Anything else stays with review, which caught it in the first place. None of this asks you anything or adds lines to `AGENTS.md`.

Changes that come out of this get a pull request of their own, before the one that bumps the version. You can approve both at once: Claude merges the version bump last, after CI has passed on `main`. Pull requests that were already waiting go into the release too, and Claude tells you which ones. The release criteria in `PRD.md` apply to version 1.0.0, so `0.x` versions can ship before they are met. The steps live in a skill because few sessions need them, while `AGENTS.md` loads into every one.

### Use the release skill in an older project

Projects set up with version 0.13.0 or earlier have the release steps in `AGENTS.md`, or in `CLAUDE.md` if the project keeps its rules there. They still work. To load them only when you release, replace the line that starts with "Releases follow SemVer" with the one from `template/AGENTS.md`, and commit the file on a branch.
