# Accessibility Checklist (Vue single-file components)

Target: WCAG 2.2 AA unless the user states otherwise. Criterion numbers are for citing in findings. Verify each item in the source; do not assume a library such as Headless UI handles it without checking how it is used.

## 1. Keyboard access (2.1.1, 2.1.2, 2.4.3, 2.5.8)
- Interactive elements are native `button`, `a[href]`, `input`, `select`, or `textarea`. Flag `div` or `span` with `@click` that lacks a role, `tabindex`, and key handlers.
- Tab order follows the visual and DOM order. Flag positive `tabindex`. Use `tabindex="-1"` only for programmatic focus.
- Custom widgets implement the expected keys. If `role="tablist"` and `role="tab"` are used, the tabs pattern needs arrow-key navigation and roving `tabindex`. Otherwise use plain buttons with `aria-pressed` or `aria-current`.
- No keyboard traps outside modals. Escape closes dialogs and overlays. Hover-only content has a keyboard and focus equivalent.
- Click targets are at least 24x24 CSS px, including icon-only buttons.

## 2. Names, labels, and structure (1.1.1, 1.3.1, 1.3.5, 2.4.2, 2.5.3, 3.1.1, 3.3.2, 4.1.2)
- Every form control has a programmatic label: a wrapping `label`, `for` and `id`, or `aria-label`. A placeholder is not a label.
- Icon-only buttons have an accessible name. Decorative icons have `aria-hidden="true"`.
- Images have meaningful `alt` text, or `alt=""` when decorative. A failed image load must not leave unnamed or broken content.
- Link and button names make sense out of context ("Edit Salad", not "Edit") and contain the visible label text.
- Required or optional status and expected format are stated in text, not only by color or an asterisk. Personal-data fields set `autocomplete`.
- Each page has one `h1`, no skipped heading levels, and `main`, `nav`, `header`, and `footer` landmarks. Multiple `nav` regions have distinct labels. `index.html` sets `lang` and a meaningful title.
- State is exposed to assistive technology: `aria-selected`, `aria-expanded`, `aria-pressed`, or `aria-current` where the control has state. Do not combine conflicting patterns, for example a changing `aria-label` together with `aria-pressed`.

## 3. Focus behavior (2.4.3, 2.4.7, 2.4.11, 1.4.11, 3.2.1)
- Every interactive element has a visible focus indicator with at least 3:1 contrast. Flag any `outline: none` without a replacement.
- Dialogs: focus moves in on open and stays contained, Escape closes, focus returns to the trigger on close, and the background is inert. The dialog has an accessible name. When using Headless UI `Dialog`, confirm a `DialogTitle` is present and the initial focus target makes sense.
- When user actions add or remove content (opening an edit form, deleting a row, closing a panel), focus is not dropped to `body`. Move it somewhere logical.
- Route changes in the single-page app give a cue to assistive technology, such as an updated title or focus moved to the heading or `main`. Report absence as Advisory.
- Sticky headers or overlays do not hide the focused element.

## 4. Error and status messages (1.4.1, 3.3.1, 3.3.3, 4.1.3)
- Errors say what is wrong and how to fix it, in plain text, and never by color alone. Do not expose raw error codes or stack traces.
- Errors and failures are announced: `role="alert"` for errors, `role="status"` or `aria-live="polite"` for loading and success. Prefer a live-region container that stays in the DOM, because an element inserted together with its content can go unannounced.
- Field-level errors are tied to the control with `aria-describedby` and `aria-invalid`. Browser-native validation messages from `required` or `type="email"` are acceptable. Custom messages must name the field.
- Load failures, empty states, and save or delete failures show visible text and a recovery action such as Retry.
- Destructive actions ask for confirmation.

## 5. Visual and responsive (1.4.3, 1.4.4, 1.4.10, 1.4.11)
- Text contrast is at least 4.5:1 (3:1 for large text) in both light and dark themes (`data-theme`), including text over images such as badges and overlays. Control borders and icons are at least 3:1. Compute from the CSS variables and label results "estimated" if not measured in a browser.
- Content reflows at 320px width and 200% zoom without horizontal scrolling or clipped text.
- Animations and transitions respect `prefers-reduced-motion`.

## Gathering evidence without tooling
- Static inspection of templates, handlers, and CSS covers most items above.
- Vue Test Utils tests can assert roles, labels, and dialog behavior (see existing tests in `src/**/*.test.ts` for the style).
- A browser pass covers focus order, visible focus, contrast, and reflow.
- For missing automated checks, recommend (never install): `eslint-plugin-vuejs-accessibility`, `axe-core` through a Vitest helper, or Playwright with axe.
