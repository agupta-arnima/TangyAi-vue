---
name: Unit Test Guidelines
description: "Use when writing or updating Vitest unit and component tests in this project."
applyTo: "**/*.test.ts"
---
# Unit Test Guidelines

- Use Vitest; write one behavior per test and describe that behavior in the `it`/`test` name.
- Mock the Firebase service layer, never Firestore APIs directly.
- Assert explicit values or user-visible rendered text. Do not use snapshots or test framework internals.
- Focus on filtering, search, form validation, and data utilities.
- Keep each test file beside the unit it covers.
