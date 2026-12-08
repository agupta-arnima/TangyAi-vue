# Tangi Menu

A Vue restaurant menu backed by Cloud Firestore, with local product and category management.

## Setup

Use a Node version supported by `package.json`, install dependencies with `npm install`, and copy `.env.example` to `.env.local`. The example uses the `demo-tangi` Firebase project and the local emulator. Set `VITE_CURRENCY` to an ISO 4217 currency code; it defaults to USD.

To start the Firestore emulator, install the Firebase CLI and a Java version supported by the Firebase Emulator Suite, then run:

```sh
firebase emulators:start --only firestore --project demo-tangi --config firebase.emulator.json
```

In a second terminal run `npm run dev`, visit the shown URL, and use **Manage** to create categories and products. Emulator data is temporary unless the Firebase CLI's import/export options are used. If using another project ID, use the same ID in `.env.local` and the emulator command.

For a real Firebase project, set the API key, app ID, project ID, and auth domain from its web app configuration, and set `VITE_USE_FIREBASE_EMULATOR=false`. To manage live data from this computer, set `TANGI_ADMIN_CREDENTIALS` in `.env.local` to the absolute path of a service-account JSON file outside the project. Its project must match `VITE_FIREBASE_PROJECT_ID`. Restart Vite after changing environment variables and open the local Manage page. Changes immediately affect the live menu. Configure hosting to route application URLs such as `/manage` to `index.html`.

Set `VITE_CONTACT_EMAIL` in `.env.local` to the restaurant's public contact address to enable the Contact page's email-draft form. The form opens the visitor's default email app; it does not send messages from the website.

## Security

Firebase web configuration is visible in the browser and is not a secret. The production `firebase.json` uses `firestore.rules`, which allow public reads of products and categories but deny all client writes. Review and deploy these rules to your project before publishing. The separate `firebase.emulator.json` uses permissive rules intended only for the local emulator; never deploy those rules to a real project.

The local development server listens on loopback and accepts management requests only from the same local origin. It uses the service account on the server, never in the browser. The service-account key grants privileged access: keep it outside the repository, restrict access to the computer and key file, and do not share it. The local server has no user authentication, so anyone with access to this computer can manage live data while it is running. Stop it when not in use. The management endpoint is not included in production builds; authentication, authorization, and audit history remain future work.

Live local-management writes coordinate category assignment and deletion with Firestore transactions. Emulator-mode category deletion uses a non-atomic check, so use a single administrator in the emulator. Other privileged tools can bypass these checks.

## Verification

Run `npm test` for focused unit and component tests and `npm run build` for type-checking and a production build. Tests mock Firestore; use the emulator for end-to-end verification of database operations and security rules.