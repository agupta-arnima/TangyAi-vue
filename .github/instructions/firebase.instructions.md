---
name: Firebase Guidelines
description: "Use when changing Firebase initialization, Firestore access, rules, configuration, local Admin SDK code, or data seeding."
applyTo:
  - "TangiWebAi/src/firebase.ts"
  - "TangiWebAi/src/menu.ts"
  - "TangiWebAi/src/views/MenuView.vue"
  - "TangiWebAi/scripts/local-admin.ts"
  - "TangiWebAi/scripts/seed-menu.mjs"
  - "TangiWebAi/firebase*.json"
  - "TangiWebAi/firestore*.rules"
  - "TangiWebAi/.env.example"
---
# Firebase Guidelines

- Use the modular Firebase Web SDK and reuse the existing initialization and data-access modules. Keep Firestore calls out of page components.
- Treat every `VITE_` value as public browser data. Never put service-account credentials or Firebase Admin SDK imports in browser code; keep credential files outside the repository.
- Keep production Firestore rules least-privilege: public reads only where needed, and no unauthenticated writes. Emulator rules may be permissive only for local development; never deploy them.
- Firebase Admin SDK bypasses Firestore rules. Validate inputs and project IDs server-side, bind local management to loopback, and preserve same-origin checks.
- Use transactions for operations that must preserve product/category integrity. Do not rely on a client-only check for data constraints.
- Use the emulator for integration tests and development writes. Never use live production data as a test fixture; make seed scripts verify the project and avoid overwriting existing records by default.
- Firestore creates common single-field indexes automatically. Add and commit composite index definitions only when a real query requires them; use Firestore's missing-index error to identify the required index.
- Handle Firebase failures with useful user-facing errors, but do not expose credentials, tokens, or sensitive server details.
