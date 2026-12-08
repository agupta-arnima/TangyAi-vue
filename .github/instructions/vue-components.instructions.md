---
name: Vue Component Guidelines
description: "Use when creating or updating Vue single-file components, views, and UI components in TangiWebAi."
applyTo: "TangiWebAi/**/*.vue"
---
# Vue Component Guidelines

- Use Vue single-file components with `<script setup lang="ts">` and the Composition API. Type component props and emitted events.
- Keep route-level pages in `src/views/`; put reusable UI in `src/components/`. Register routes in `src/main.ts` and reuse existing services rather than calling Firestore from components.
- Follow the restaurant UI conventions and shared CSS variables in `src/assets/main.css`; preserve responsive layouts and both light and dark themes.
- Use Headless UI for complex accessible interactions and `@lucide/vue` for icons where appropriate. Give controls labels, keyboard access, and visible focus states.
- For data-driven views, provide clear loading, empty, and error states. Keep user-facing text and state transitions explicit.
