---
name: accessibility-release-review
description: 'Read-only accessibility review of Vue components before a release or merge. Use when asked to review accessibility, a11y, WCAG, keyboard access, labels, focus behavior, error messages, screen reader support, or release readiness of UI changes in TangiWebAi. Produces a standard report and runs the repository tests and build. Does not edit files unless the user explicitly asks for fixes.'
argument-hint: 'Optional scope: files, routes, or "all"'
---

# Accessibility Release Review

## When to Use
- Before releasing or merging changes to Vue views, components, forms, dialogs, navigation, or theming.
- When the user asks for an accessibility, a11y, WCAG, keyboard, or screen reader review.

Not for visual design review or Firebase security review. Fixes are out of scope unless requested.

## Ground Rules
- **Read-only by default.** Do not edit, create, or delete files, install packages, or commit. Give the report in chat and save it to a file only if asked.
- Running the repository's test and build commands is allowed. The build writes git-ignored `dist/` output.
- In the running app, inspect only. Do not submit, save, or delete anything: the Manage page may be connected to live Firebase data.
- Report only what you verified. Anything unchecked goes under "Not verified".
- Fixes only on an explicit request. Then follow [Vue component guidelines](../../instructions/vue-components.instructions.md) and re-run validation.

## Procedure
1. **Scope.** Use the user's argument if given. Otherwise review files changed on the current branch and uncommitted changes (`git diff --name-only` against the main branch and `git status`). If there are none, review `App.vue` and every view and component reachable from the routes in `TangiWebAi/src/main.ts`. List unused components, such as leftover starter files, as excluded.
2. **Detect tooling.** Read `TangiWebAi/package.json` scripts and dev dependencies and look for lint, accessibility, or end-to-end config. When this skill was written, the repository had Vitest with Vue Test Utils (`npm test`) and `vue-tsc` plus Vite (`npm run build`), but no linter, axe, or browser test runner. Re-check each time. Record any gap under missing tooling and do not install anything.
3. **Inspect components** against [the accessibility checklist](./references/accessibility-checklist.md). Cover keyboard access, accessible names and labels, focus behavior, and error and status messages first. Read the template, script handlers, and the relevant CSS in `src/assets/main.css`, including focus styles, theme colors, and reduced motion. Cite `file:line` for every finding.
4. **Run validation** from `TangiWebAi/`: `npm test` and `npm run build`, plus any lint, accessibility, or end-to-end script found in step 2. Record each command and its result. Check whether existing tests assert accessible behavior such as labels, roles, and dialog closing, and note the gaps without writing tests.
5. **Runtime check (optional).** If a browser tool is available and the app is running, or the user asks you to start it, tab through the main flows in both themes and at a narrow width. Otherwise mark runtime behavior as not verified.
6. **Report** using [the report template](./assets/report-template.md), keeping its section order. Fill in the assumptions, such as the WCAG 2.2 AA target and static-only inspection, and list every missing tool.
7. **Offer next steps.** List fixes by severity and ask whether to apply them. Make no changes until the user says so.

Follow the repository's response-format instruction in the final message.
