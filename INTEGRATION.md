# Applying this refactor package

This ZIP is an overlay for a fresh clone of `https://github.com/Runner2001/vpn-admin`. It is not a full repository clone.

1. Make a backup or create a new Git branch before applying.
2. Extract the ZIP into the repository root and allow it to merge/replace matching files.
3. Keep the existing `src/services/api.ts`, `src/services/outline.ts`, `src/lib/firebase.ts`, `src/firebaseConfig.ts`, `firestore.rules`, Vite configuration, deployment workflow, and `package-lock.json`. The refactor intentionally does not rewrite those files.
4. Run `npm install` to align the existing dependency tree with the updated `package.json` scripts (no new runtime dependencies are required).
5. Run `npm run build` and `npm run lint`. Fix any environment-specific errors before deploying.
6. Run `npm run test:security`.
7. For the Firestore Emulator tests, run `npm install --save-dev @firebase/rules-unit-testing firebase-tools`, then `npm run test:security:rules`.
8. Run `npm run security:check`. A critical finding is expected until the Outline backend migration is done.
9. Compare the app locally with the existing deployment. Check login, dashboard, customer creation/renewal, payments, access keys, server settings, monitoring, and key delivery.

## What's different

- `src/App.tsx` is now a small entry point.
- `src/app/App.tsx` owns auth/session state, data loading and event handlers.
- `src/components/layout/` contains login, navigation, app header, app shell.
- `src/components/ui/` contains reusable display components.
- `src/features/` contains one page component per dashboard section.
- `src/app/AppModals.tsx` contains dialogs.
- `src/utils/date.ts` owns date display helpers.

## What is intentionally unchanged

- API method names and data operations.
- Firestore collection names and document fields.
- Existing Outline key IDs and customer relationships.
- Vite/GitHub Pages configuration.
- Existing Firebase project config.

## Security reminder

The present Outline API client is browser-side. Do not treat this UI refactor as a security fix. Move Outline API requests to Firebase Cloud Functions or Cloud Run and place the Outline management URL/certificate information in backend-only secrets before production use.
