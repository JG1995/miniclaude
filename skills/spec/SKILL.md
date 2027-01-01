---
name: spec
description: Shape one feature's spec and write it to .wiki/features/, asking the user only the questions that have no safe default. Use when the user wants to specify, define, or plan a feature, or before building a feature that has no spec. Not for product-level requirements (PRD.md) or for implementing the feature.
argument-hint: "[feature name or idea]"
---

# Write a feature spec

Turn a feature idea into a spec that a later session can build from without asking the user anything.

`.wiki/features/README.md` owns the spec format and its validation rules. This skill covers how to reach a spec that passes them while asking the user as little as the feature allows.

The feature to specify is the one the user named when they started this skill.

## Steps

1. Check that you can start.
   - If `.wiki/features/README.md` does not exist, stop and tell the user to run miniclaude's `init-project` skill first.
   - If the user named no feature, ask which one to specify.

2. Gather what is already decided. If the project's `AGENTS.md` starts new branches from a pull request that waits for approval, and one is waiting, switch to the branch of the newest one first, because the feature will be built on its code. Read `.wiki/features/README.md`, `.wiki/CONCEPT.md`, `.wiki/PRD.md`, `.wiki/ARCHITECTURE.md`, any spec in `.wiki/features/` that this feature touches, the Proposed Architecture Changes in `.wiki/TODO.md`, and the code it will build on. Consult `.wiki/INDEX.md` for references on external systems the feature uses. Read `.wiki/DESIGN.md` when the feature has UI. Placeholder text left in a wiki template is not a decision. If a spec for this feature already exists, revise it instead of writing a second one.

   Before planning custom code for a reusable capability, check existing dependencies and the standard library, then research libraries and third-party tools for any gap. Search relevant registries and upstream repositories. Check promising candidates against current documentation, examples or source for the required versions, behaviour and project constraints. Plan to use a suitable option. In the relevant Build Order step, name the choice and link the evidence, or briefly say what you checked and why custom work is needed. If you could not search, plan the research before the implementation.

3. Draft the spec internally and settle every uncertainty you can without the user. See [Settle before asking](#settle-before-asking). Check how the feature fits the architecture. See [Check the fit](#check-the-fit). Write the Build Order as part of the draft, from that check and the dependencies you saw in the code in step 2. Write `Requires none.` or `Requires 1, 3.` on each numbered step, listing only direct prerequisites by number. Put each prerequisite earlier and check that every step can be reached from a starting step. Do not add a dependency just because two steps come one after the other. Leave assignments, models and review timing to the build. For an older template with “Needed by” notes, keep its required notes consistent with these dependencies.

   For each external contract the feature relies on, check what the evidence establishes for the target version. A default for product behaviour cannot settle how another system works. Where an assumption remains, put the check that will settle it in the Build Order before work that depends on it. Name the source or live check and the result that would confirm the assumption. Include any access needed in your report.

4. Ask the user about what is left. See [Ask](#ask). Ask nothing when step 3 already gives a coherent spec.

5. Write the spec to `.wiki/features/<FEATURE-NAME>.md` from the README template. Record a decision the user chose to defer under Open Questions. Otherwise that section reads `None.`

6. Reread the written spec against each item of the Validation list in the README and fix what fails. Link the spec from each functional requirement in `PRD.md` it covers. Do not add or change requirements in `PRD.md`. When no requirement covers the feature, the template says how to record that.

7. Report the spec path, the decisions the user made, the defaults you chose that materially shape the feature, each architecture change the Build Order plans with its reason, including new rules and a first architecture, the requirement you suggest adding to `PRD.md` when none covers the feature, what only the user can supply and should have ready before the build, such as accounts and API keys, and any open question, which the user has to answer before the build. Leave obvious mechanics and refactor steps out of the report.

Do not start implementing. Suggest building the feature in a fresh session, so the build starts from the spec and not from this interview. Say that the spec is not committed yet, so that session has to start in this checkout: a new worktree does not contain uncommitted files.

## Settle before asking

Resolve each uncertainty with the first of these that gives a safe answer:

1. What the user said and what the wiki has accepted.
2. The closest existing behavior in the application or design system. Inspect the repository instead of asking.
3. Accessibility, security, and platform conventions. Do not offer an option that breaks one.
4. The simplest behavior that is cheap to change later.

Do not ask a question because the template has a field for it. The template checks coverage. It does not ask for product complexity.

## Check the fit

Decide here what the architecture needs for this feature, because the build does not change the architecture on its own.

For each part of the feature, ask whether it would land where `.wiki/ARCHITECTURE.md` puts that responsibility, built the way the codebase already solves that kind of problem. Where it would not, use the tests in the "Code or document" section of `../../agents/architecture-checker.md`, relative to this file, to decide which side should change:

- **The code:** plan a refactor step.
- **The document:** plan a rule-change step. Moving a responsibility to another module counts as one.
- **Neither:** the feature cannot be built cleanly as specified. Ask the user, and recommend the change to the feature that would make it fit.

Two cases have no rule to test against:

- **A missing rule:** when the feature needs a boundary the document does not record, or brings back a kind of problem the code already solves without a rule for it, plan a new-rule step.
- **No architecture yet:** when `.wiki/ARCHITECTURE.md` still holds only placeholders, plan the first architecture, with the toolchain that enforces it, as the first step. Take the system shape from the product's requirements and constraints and from any code that exists, and add only the rules this feature needs.

Plan only what this feature needs in order to fit. General cleanup belongs to the architecture check before a release. Refactors, rules and the first architecture are your decision, like the order, so do not ask the user about them.

## Ask

Ask the user a question only when all of these hold:

- At least two answers are credible for this product. A conventional answer beside a strawman is not a question.
- The answers lead to different requirements, scope, journeys, or acceptance criteria. If you cannot name the spec section that changes, drop the question.
- A wrong default would be unsafe, costly, hard to reverse, or would defeat what the user wants from the feature.

Such questions usually concern scope, destructive or irreversible behavior, persistence and recovery, permissions and privacy, money, external contracts, partial success, and deliberate departures from how the product already behaves. Control mechanics, visual details, exact copy, file formats, and test mechanics are yours to decide unless this feature makes them contractual.

| Situation | Handling |
| --- | --- |
| Closing an ordinary dialog | Use the standard behavior. Do not ask. |
| Closing a form with unsaved edits | Look for the existing policy. Ask only when the product has none. |
| Permanent deletion or recoverable trash | Ask when the product has no deletion policy. |
| A routine button label | Follow existing copy. Ask only when the wording changes consent or an irreversible action. |
| A one-page or multi-step flow, judged by feel | Ask for a prototype or a concrete comparison instead of more questions. |

Run the interview in rounds:

- Ask at most three questions in a round, and ask a decision before the decisions that depend on it.
- For each question, say what it changes, give the credible options, and recommend one.
- Work out what is still open after each round. Do not work through a prepared list.
- When the user says to use the default, apply it to every equivalent choice.
- When the user does not know, default a reversible choice and record a consequential one under Open Questions.
- When many questions remain, propose a narrower feature instead of asking them all. Get explicit approval before narrowing or deferring any requested behaviour or verification.
