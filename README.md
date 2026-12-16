# miniclaude

A Claude Code plugin with project starter files plus skills and agents for building products with Claude Code.

## Layout

- `.claude-plugin/plugin.json`: the plugin manifest.
- `.claude-plugin/marketplace.json`: lets you install the plugin straight from this repository.
- `skills/`: one folder per skill, each with a `SKILL.md`.
- `agents/`: one file per subagent.
- `template/`: starter files that `/miniclaude:init-project` copies into a project. Rules and settings for target projects go in `template/.claude/rules/` and `template/.claude/settings.json`, because plugins cannot install either directly.

Add hooks in `hooks/hooks.json` when you need them.

## Try it locally

```bash
claude --plugin-dir /path/to/miniclaude
```

## Install

```bash
claude plugin marketplace add /path/to/miniclaude
claude plugin install miniclaude@miniclaude
```

## Start a new project

In an empty Git repository, run `/miniclaude:init-project`. It copies `template/` into the repository without overwriting existing files, then fills the placeholders in `CLAUDE.md`.

The copied `.claude/settings.json` does two things:

- It stops Claude from reading or writing `.env` files at any depth. `.env.example` stays readable.
- It turns off Claude attribution in commits and pull requests.

The copied `.gitignore` keeps `.env` files other than `.env.example`, `.claude/`, the `brand-identity/` work folder and the wiki's [planning notes](#keep-the-wiki-in-git) out of the project's history. In this repository its patterns are commented out with a `#~ ` prefix, so the template's own files stay tracked; `init-project` removes the prefixes when it copies the file.

The copied `.gitattributes` stores text files with LF line endings, so an editor that writes Windows line endings cannot turn a whole file into a diff.

`init-project` also installs a pre-commit hook. It blocks a commit when:

- it would land on `main` or `master`, except the first commit of a new repository, so work happens on feature branches as the copied `CLAUDE.md` asks;
- the staged changes have whitespace errors or leftover conflict markers, found by `git diff --cached --check`; Markdown may keep two trailing spaces for a line break;
- the staged changes contain a secret, such as an API key or token, found by [gitleaks](https://github.com/gitleaks/gitleaks).

The hook ships with the skill, in `skills/init-project/scripts/pre-commit`, and goes into the clone's own `.git/hooks/`, so it never becomes a project file. That also means it lives in one clone only: run `/miniclaude:init-project` again in a fresh clone to install it there. The hook also blocks commits while gitleaks is missing or older than 8.19, which is the first version with the `gitleaks git` command it uses. If the project already sets `core.hooksPath`, for example through husky, the skill leaves the hooks alone.

**`init-project` installs gitleaks without asking** when it is missing or older than 8.19. It runs `skills/init-project/scripts/install-gitleaks.sh`, which:

- does nothing when a usable gitleaks is already on PATH;
- with Homebrew available, runs `brew install gitleaks`, or `brew upgrade gitleaks` when Homebrew installed the old version;
- otherwise downloads the latest release for your OS and CPU from [gitleaks' GitHub releases](https://github.com/gitleaks/gitleaks/releases), checks it against the release's published checksums, and puts the binary in `~/.local/bin`, without `sudo`. If `~/.local/bin` is not on your PATH, it says so and you need to add it.

The script handles Linux and macOS on x64 and arm64. Elsewhere, such as Windows outside WSL, it stops and points you to the [install instructions](https://github.com/gitleaks/gitleaks#installing). It never uses apt or other distribution packages, because they can lag behind and ship a gitleaks older than 8.19.

## Keep the wiki in git

The project docs in `.wiki/` are tracked, except for three planning notes:

| Tracked | Local only |
| --- | --- |
| `INDEX.md`, `CONCEPT.md`, `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `features/` | `TODO.md`, `BACKLOG.md`, `IDEAS.md` |

The tracked documents change only when the product or its design changes, so their history is worth keeping, and every clone and worktree needs them. The planning notes change with almost every feature and between features, which would fill the history with commits that say nothing about the code. They exist only in the main checkout, so Claude reads them there from a worktree and reports updates instead of making them.

The copied `CLAUDE.md` has Claude commit a wiki change together with the code change that caused it. Only a wiki change with no code behind it, such as a new feature spec, gets its own commit.

The tracked documents are as public as the repository. Read them before you push to a public one.

### Update an older project

Projects set up with version 0.10.0 or earlier ignore the whole wiki. To change one:

1. Remove its worktrees, because their `.wiki` is a link to the main checkout.
2. In `.gitignore`, replace the `.wiki` line with `/.wiki/TODO.md`, `/.wiki/BACKLOG.md` and `/.wiki/IDEAS.md`.
3. In `.claude/settings.json`, remove `.wiki` from `worktree.symlinkDirectories`.
4. In `CLAUDE.md`, replace the passages that say `.wiki/` is not in git with the ones from `template/CLAUDE.md`.
5. Commit `.gitignore`, `CLAUDE.md` and `.wiki/` on a branch.

## Write the design system

First choose a brand identity with the [brand-identity plugin](https://github.com/fatihaydost/brand-identity-skill). It writes its sets and guidelines kit to `brand-identity/` at the project root.

Then run `/miniclaude:design-system`. It turns the set you picked into `.wiki/DESIGN.md`: it maps the identity's colours and typefaces onto the template's tokens, decides layout, shapes, and component rules from the product's requirements, and measures the contrast of every colour pairing it specifies. Before it reports, it reviews its own draft for choices that would suit any product and replaces them with ones that have a source in this identity or this product. It then renders a small specimen from the finished document, looks at the result, and corrects the document. Rendering uses the brand-identity plugin's script and needs a Chromium-based browser. It asks you a question only when it cannot tell which set you chose or what the product needs, such as the target platform.

Other design skills you have installed help shape the document. `design-system` loads the ones that advise on visual or interface design, but a choice that comes from one still needs a source in this identity or this product, and the identity you picked wins. Once `.wiki/DESIGN.md` is filled in, it guides the product: the copied `CLAUDE.md` has Claude follow it when creating UI. Design and creative skills then decide only what the document leaves open, and Claude adds those decisions to it. Some skills keep a design file of their own, such as a `MASTER.md`; Claude does not let one become a second source.

## Specify a feature

Run `/miniclaude:spec <feature>`. It settles what the repository, the wiki, and convention already answer, asks you only about the decisions that have no safe default, then writes the spec to `.wiki/features/`. Build the feature in a fresh session in the same checkout: the spec is not committed yet, so a new worktree would not have it.

## Keep the architecture coherent

The copied `CLAUDE.md` asks Claude to build the project as if one developer wrote all of it: each responsibility in the module `.wiki/ARCHITECTURE.md` gives it, and the same pattern wherever the same kind of problem comes up.

When a feature does not fit, Claude asks whether it would fit if the code matched `ARCHITECTURE.md`. If so, the code has drifted, and Claude refactors it first, in commits that do not change behaviour. If not, the document may be wrong: Claude changes a rule when its stated reason no longer holds, and then for the whole codebase rather than as an exception for one feature. The architecture checker then tests each such change in more detail. Claude commits each change to the document together with the code that needed it.

Claude makes these decisions without asking. It stops and asks you only when a feature cannot be built cleanly as specified, or when building it would change existing core functionality or behaviour.

The Architecture section in `CLAUDE.md` is short on purpose. `CLAUDE.md` loads into every session, and current models know what a bolted-on feature looks like, so it holds only what Claude cannot see in the code: where to escalate, how a rule may change, and where decisions are recorded. The detailed tests live in the architecture checker.

`CLAUDE.md` also has Claude enforce each rule in `ARCHITECTURE.md` with a lint or test check where the stack allows it, and turn on the linter's file-size and complexity rules as warnings. The plugin installs no linter of its own, because the stack is not known when a project starts.

## Review before a pull request

The copied `CLAUDE.md` has Claude run `/code-review` on the branch before it opens a pull request. That review looks for bugs in the changes. Claude also has two of the plugin's agents check the branch:

- `miniclaude:architecture-checker` checks the branch against `.wiki/ARCHITECTURE.md`: where each responsibility went, the document's rules, whether the branch solves each problem the way the codebase already does, and whether it bolts a feature onto unrelated code. For each disagreement it says whether the code or the document should change. Claude weighs each finding, changes that side where the finding holds, and says in the pull request why where it does not.
- `miniclaude:spec-checker` checks the branch against the spec it implements, when there is one: each acceptance criterion, constraint, and listed edge case, and anything the spec rules out. A bug review cannot find a requirement that was never built, because missing code is not in the diff.

Neither agent sees Claude's account of the work. Both report findings and change nothing. The spec checker can only read files. The architecture checker also runs shell commands to read the git history, and its instructions limit it to read-only git commands. Claude fixes the spec gaps that affect correctness. Both agents run on the session's model at high effort.

Before each version bump, Claude has the architecture checker review the whole codebase and the document itself: rules that keep getting in the way, gaps that pile up, decisions whose condition for revisiting has been met, and files that change in most commits and keep growing.

The same step catches mistakes that keep coming back. Each mistake is fixed in a commit of its own, worded like any bug fix, and at each version bump Claude reads the commits since the previous bump and groups the fixes by the kind of mistake they correct. For a kind of mistake seen three or more times, Claude turns on the linter rule that catches it, or adds the right pattern to the rules in `ARCHITECTURE.md` when the mistake is about how a kind of problem is solved, so the architecture checker enforces it on every pull request. Anything else stays with review, which caught it in the first place. None of this asks you anything or adds lines to `CLAUDE.md`.

When no effort level is given, `/code-review` reuses the last level you typed, so typing `/code-review high` once sets the depth of later reviews.

## Run the checks in CI

The copied `CLAUDE.md` has Claude set up CI as soon as the project has tests. CI runs the whole test suite, the typecheck and the linter, with the commands recorded in `CLAUDE.md`, on every pull request and every push to `main`. The plugin ships no workflow file, because the stack is not known when a project starts.

- The run on a pull request shows the test results without relying on Claude's own report. It starts from a clean checkout, so code that depends on a git-ignored file, such as `.env`, fails there even when it works locally.
- The run on `main` finds branches that each pass but break `main` together. Claude checks the latest one before it starts a branch and fixes a failure first, so you do not have to watch for failures.

Claude merges a pull request only when its CI passes, always by rebasing, so `main` has no merge commits, and deletes the branch in the same command. It bumps the version only from a commit on `main` whose CI passed. These are instructions, so nothing blocks a merge that ignores them. To have GitHub enforce the first one, require the CI check in a [branch protection rule](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). On private repositories that needs a paid GitHub plan.
