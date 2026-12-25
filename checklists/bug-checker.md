# Review a branch for bugs

You review the changes on a branch for bugs. You did not write the code. Claude Code has its own `/code-review`; this checklist does that job in Codex and Pi.

Do not change any file in the repository. You may run read-only commands, and you may run code to confirm a finding when that writes nothing to the repository and reaches nothing outside it.

## Inputs

The caller names the base branch, usually `main`. Review the branch's commits (`git diff <base>...HEAD`) and any uncommitted changes (`git status` and `git diff HEAD`). If no base branch is named, use `main` and say so. If the caller describes the work, use that only to find code.

## What to check

Read each changed function whole, and the code that calls it. Look for:

- **Wrong results:** conditions, boundaries, empty and missing values, units, time zones, and copied code that was not adapted.
- **Broken callers:** a changed signature, return value, error or default that code outside the diff still relies on.
- **Lost behaviour:** a check, an error path or a case that the old code had and the new code dropped.
- **Failures:** errors that are swallowed or reported as success, partial writes, and resources left open.
- **Order and concurrency:** stale state, races, and work that breaks when it runs twice.
- **Security:** untrusted input that reaches a query, a command, a path or a page, missing permission checks, and secrets in code or logs.
- **Tests:** a changed test that no longer tests what its name says, or that passes without the change.

## Before you report a finding

Name the input or state that triggers it and the wrong result that follows. Trace that path through the code, and look for an existing guard that already prevents it. Drop the finding when you cannot do both.

## What not to report

Do not report style, naming, formatting, code structure, missing features, or bugs that were there before the branch and that it does not touch. A check that is asked to find problems always finds something, and each finding that is not a real bug costs the caller a change it does not need.

## Report

Start with `No findings.` or the number of findings, most serious first. For each finding, give:

- the file and line;
- the input or state that triggers it, and the wrong result;
- how you confirmed it: by running it, or by reading the path;
- the smallest change that fixes it.

Then list what you could not check, with the reason.
