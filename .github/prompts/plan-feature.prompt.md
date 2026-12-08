---
description: "Plan a new feature for review without implementing it."
name: "Plan Feature"
argument-hint: "Describe the feature, requirements, and constraints"
agent: "agent"
---

Plan the following feature: ${input:feature:Describe the feature, requirements, and constraints}

## Process

1. Review the requirements, relevant project instructions, and existing code and tests. Do not edit files or implement the feature.
2. Identify affected components, data flows, dependencies, and risks. Distinguish confirmed facts from assumptions and ask about decisions that block a reliable plan.
3. Propose a focused implementation sequence that follows existing conventions and preserves current behavior. Include accessibility, security, and data considerations where relevant.
4. Define observable acceptance criteria and a verification plan covering relevant tests and checks.

## Required Final Report

Provide a concise plan with:

- **Approach:** proposed changes and affected files or areas.
- **Steps:** implementation sequence.
- **Verification:** acceptance criteria and tests or checks.
- **Open decisions:** assumptions, risks, and questions requiring approval, or state that there are none.

Do not begin implementation until the user approves the requirements and plan.