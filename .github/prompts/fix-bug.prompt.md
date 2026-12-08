---
description: "Investigate and fix a reported bug with the smallest safe change."
name: "Fix Bug"
argument-hint: "Describe the bug, expected behavior, and relevant files or errors"
agent: "agent"
model: Claude Sonnet 5.5 (copilot)
---

Diagnose and fix the following bug: ${input:bug:Describe the bug, error message, or steps to reproduce}

## Process

1. Reproduce or confirm the bug when practical. Read the relevant files and run a focused check when available. If reproduction is blocked, explain why and investigate using the available evidence.
2. Find the root cause. Trace the failure to the responsible logic and distinguish confirmed findings from assumptions. If the cause cannot be established safely, explain the blocker instead of guessing.
3. Apply the smallest, safest fix that resolves the root cause:
   - Prefer a minimal, targeted change over a rewrite or refactor.
   - Do not change unrelated code, formatting, or files.
   - Do not weaken tests, types, or validation to make the bug disappear.
   - Follow the conventions in this project's instruction files (path-specific `.github/instructions/*.instructions.md` and `.github/copilot-instructions.md`).
4. Validate the fix with relevant tests, type-check, or build commands. Add a regression test if one does not already exist and the codebase has a test setup. Report any checks that could not be run and why.

## Required Final Report

End with a concise report in this exact structure:

```text
What was wrong: <root cause, in 1-3 sentences>
What was updated: <files and the specific change made, in 1-3 sentences>
Validation: <commands run and their result, or why verification was not possible>
```

If the bug cannot be safely fixed with a small change (for example, it requires a larger design decision), stop and explain why instead of forcing a risky fix.