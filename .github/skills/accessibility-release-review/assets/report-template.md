# Accessibility Release Review: <release, branch, or scope>

**Date:** <YYYY-MM-DD> | **Mode:** read-only | **Target:** WCAG 2.2 AA (assumed unless stated)

## Verdict
<Ready | Ready with follow-ups | Not ready> - <one-sentence reason>

## Scope
- **Reviewed:** <files, routes>
- **Excluded:** <files and why>

## Assumptions
- <assumption>

## Validation results
| Command | Result | Notes |
|---|---|---|
| `<command>` | <pass / fail / not run> | <relevant output or reason> |

## Findings
Order from Blocker to Advisory. If there are none, write "No findings."

### <ID, e.g. A11Y-1> - <Severity> - <short title>
- **Where:** <path:line>
- **Criterion:** <WCAG number and name>
- **Issue:** <what is wrong and who is affected>
- **Evidence:** <what you saw in the code or app>
- **Suggested fix:** <smallest change that resolves it>

## Checks passed
- <area>: <what was confirmed and how>

## Not verified / missing tooling
- <unchecked behavior or missing tool, and why it matters>

## Recommended next steps
1. <fix, ordered by severity>

No files were changed. To have fixes applied, say "apply fixes", optionally listing finding IDs.

---

## Filling guide (omit from the report)
**Severity**
- **Blocker:** a user cannot complete a core task with a keyboard or assistive technology (for example a dialog that cannot be closed or a form control with no label).
- **Major:** a task is possible but significantly harder or unclear (for example errors not announced, or focus lost after an action).
- **Minor:** a small barrier or inconsistency with an easy workaround.
- **Advisory:** best-practice improvement or unverified risk with no confirmed barrier.

**Verdict**
- **Not ready:** any Blocker, or a failing test, type-check, or build.
- **Ready with follow-ups:** no Blocker, but Major or Minor findings, or material areas not verified.
- **Ready:** no findings above Advisory, validation passes, and nothing material is left unverified.
