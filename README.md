# VPN Admin — Refactored frontend package

This is a refactored source package based on the current `Runner2001/vpn-admin` default branch and the project's `docs/REFACTOR_PLAN.md`. It extracts shared components, separates the eight dashboard sections, moves modal UI into its own module, and keeps existing data-loading and mutation behavior in the app controller.

## Start here

1. Read `INTEGRATION.md` before copying files.
2. Review `docs/PROJECT_OVERVIEW.md` to understand the product.
3. Review `docs/REFACTOR_PLAN.md` for the component structure.
4. Review `docs/SECURITY_REVIEW.md` before using the app with real Outline credentials.
5. Run `npm run build`, `npm run lint`, `npm run test:security`, and `npm run security:check` after merging this package into a fresh clone of the repository.

## Important security status

The UI refactor does **not** secure the Outline Management API. The current `src/services/api.ts` and `src/services/outline.ts` are deliberately left unchanged in your base repository because changing their runtime contract without a deployed trusted backend could break your current VPN operations. The source audit is expected to fail until all Outline management operations are moved behind an authenticated backend and the secrets are removed from browser-readable Firestore documents. To run the Firestore Emulator tests, first install `@firebase/rules-unit-testing` and `firebase-tools` as dev dependencies, then run `npm run test:security:rules`.

## Package scope

This is a merge/overlay ZIP, not a full clone. It includes the changed frontend files, tests and docs; keep your existing Firebase config, services, Vite setup, deployment workflow, and package lock when applying it. Do not overwrite `src/firebaseConfig.ts` with a replacement.
