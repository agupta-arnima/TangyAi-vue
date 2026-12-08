---
description: "Implement a feature from approved requirements and verify the result."
name: "Implement Feature"
argument-hint: "Provide the approved requirements or plan and any constraints"
agent: "agent"
---

Implement the following approved feature: ${input:feature:Provide the approved requirements or plan and any constraints}

## Process

1. Review the approved requirements, relevant project instructions, and existing code and tests. If approval or a decision essential to implementation is missing, ask before proceeding.
2. Implement the requirements using existing project patterns and the smallest practical changes. Preserve unrelated behavior and user changes; do not expand scope without approval.
3. Add or update focused tests and documentation where appropriate. Validate the feature against its acceptance criteria using relevant tests, type-checks, or build commands.
4. Report any unmet requirements, failed or unavailable checks, and remaining risks. Do not claim verification that was not performed.

## Required Final Report

Provide a concise report describing what was implemented, the verification performed and its results, and any remaining blockers or risks.