# Project Guide

TangiWebAi is a responsive restaurant menu website built with Vue, TypeScript, Vite, Vue Router, Tailwind CSS, and Firebase. Visitors can browse, search, and filter Firestore menu products, while product and category management is intended for local development. The project includes a contact page and light/dark themes.

## Install and Run

From the repository root:

```sh
cd TangiWebAi
npm install
npm run dev
```

## Tests and Build

From `TangiWebAi/`:

```sh
npm test
npm run build
```

## Project Rules

- Product and banner images are URL strings only. Do not add file-upload controls, upload storage, or image-upload flows.
- Keep Firebase and Firestore operations in the service layer (currently `src/menu.ts` and `src/firebase.ts`); Vue components should call those services rather than Firebase APIs directly.
- Follow applicable file-specific guidance in `.github/instructions/`.