# Architecture — [Product Name]

> Authority: This document owns the intended shape of the system: its boundaries, the rules code must follow, and the reasons behind decisions. It also lists where the code does not match that intent yet. It does not restate what the repository already shows, such as file layout, configuration, or commands.

This document describes how **[Product Name]** is meant to be put together and why. It answers: where does this code belong, and how do the pieces talk to each other?

The code shows what the system is. This document says what it is supposed to be, so that new work moves the code toward the intended shape instead of copying its drift.

This document is not fixed, but rules are not changed or added the moment a feature seems to need it: the Architecture section of the project's `AGENTS.md` says when they may be. A rule changes for the whole codebase: the decision goes into section 4, and code that still follows the old rule goes into section 3. A rule never gets an exception for one feature.

For the product purpose and domain model, see [CONCEPT.md](./CONCEPT.md). Commands live in the project's `AGENTS.md`.

---

## 1. System Shape

[Describe the intended stack, process model, layers, and how they communicate. Where the code does not match this yet, say so in section 3, not here.]

```text
[ASCII diagram or text outline that shows:
 - layers (frontend, backend, data store, third-party services)
 - communication boundaries and protocols (IPC, HTTP, shared memory, message queue)
 - process boundaries (single binary, client-server, edge workers)
 - deployment boundary (desktop, web, mobile, embedded)]
```

---

## 2. Rules

[The constraints that keep the shape intact: dependency direction, interface boundaries, layer separation, and any naming or placement convention that carries architectural meaning. Once a kind of problem comes up a second time, such as data access, error handling, or validation, add the pattern the codebase uses for it. Add a rule only when its "Why it exists" names something concrete that breaks without it, so the list stays short. Enforce each rule with a linter, type checker, or test where the stack allows it, and write `Convention` only when nothing can check it.]

| Rule               | Enforcement                                 | Why it exists                    |
| ------------------ | ------------------------------------------- | -------------------------------- |
| [Rule description] | [Linter, type checker, test, or convention] | [What breaks when it is ignored] |
| [Rule description] | [Linter, type checker, test, or convention] | [What breaks when it is ignored] |

---

## 3. Where the Code Differs

[Every known gap between this document and the code: structure that is decided but not built yet, existing code that breaks a rule above, and kinds of problem the code solves in more than one way. New code follows this document, not the pattern it would replace. Describe the gap here, and schedule the work to close it in [TODO.md](./TODO.md) or [BACKLOG.md](./BACKLOG.md). Delete an entry when its gap is closed. Write `None.` when the code matches.]

- **[Gap]:** [What the code does, what this document intends, and what to do when working near it.]

---

## 4. Decisions and Trade-offs

- **[Decision]:** [What was chosen, the trade-off, and the concrete condition that would justify revisiting it.]
- **[Decision]:** [What was chosen, the trade-off, and the concrete condition that would justify revisiting it.]
