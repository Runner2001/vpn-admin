# Frontend Refactor Plan and Implementation Notes

## Goal

The original `src/App.tsx` contained approximately 2,100 lines covering authentication, application layout, shared UI, eight dashboard sections, data-loading and mutation handlers, and four modal flows. The aim of this refactor is to separate those responsibilities without changing the existing business logic or Firestore data model.

## Implemented in this package

The package applies the plan's extraction order and completes the first page-separation pass:

1. **Application entry:** `src/App.tsx` now re-exports the app implementation from `src/app/App.tsx`.
2. **Application controller:** `src/app/App.tsx` keeps authentication state, Firestore/API data loading, search, form state, and existing action handlers.
3. **Application shell:** `src/components/layout/AppShell.tsx` renders the sidebar, header, notifications, page content, and modal layer.
4. **Shared layout:** `LoginScreen`, `Sidebar`, `AppHeader`, and the navigation definition are in `src/components/layout/`.
5. **Reusable UI:** `StatusBadge`, `StatCard`, `Stat`, `UsageCell`, and `DataTable` are in `src/components/ui/`.
6. **Feature pages:** each dashboard section has its own component under `src/features/`:
   - `dashboard/DashboardPage.tsx`
   - `customers/CustomersPage.tsx`
   - `subscriptions/SubscriptionsPage.tsx`
   - `plans/PlansPage.tsx`
   - `payments/PaymentsPage.tsx`
   - `access-keys/AccessKeysPage.tsx`
   - `servers/ServerMonitoringPage.tsx`
   - `settings/SettingsPage.tsx`
7. **Page dispatch:** `src/app/PageRenderer.tsx` selects the page component.
8. **Dialogs:** `src/app/AppModals.tsx` owns customer, server, plan, and key-delivery dialogs.
9. **Shared types/helpers:** domain models are in `src/types/`; date formatting is in `src/utils/date.ts`.

A typed `AppPageContext` provides an explicit boundary between the controller and feature views. The controller still owns all business operations; feature pages render data and call callbacks rather than accessing Firestore directly.

## What was deliberately kept unchanged

To reduce the risk of breaking live customer and VPN records, this package does not rewrite:

- `src/services/api.ts` and its current method signatures;
- `src/services/outline.ts`;
- Firebase initialization and `src/firebaseConfig.ts`;
- Firestore collection names, document fields, counters, and key IDs;
- Vite / GitHub Pages deployment configuration.

Keep those files from your current repository when applying the overlay ZIP.

## Remaining improvements

The plan's next stages should be done after this first refactor is merged and smoke-tested:

1. Extract the customer, server, and plan form dialogs into feature-local components if they grow further.
2. Move authentication and page loading into focused hooks only when there is a clear reuse benefit.
3. Replace the transitional controller-to-page context with smaller feature-specific prop interfaces as pages evolve.
4. Add dedicated component tests around important workflows.
5. Perform the separate security migration described in `SECURITY_REVIEW.md`.

## Critical security boundary

**This UI refactor does not make the Outline Management API credential safe.** The unchanged API service still reads the server's management URL from Firestore and calls the Outline API from the browser. Keep the app restricted to trusted admins and do not treat it as production-secure until:

- Outline operations move to authenticated Firebase Cloud Functions or Cloud Run;
- management URLs and certificate fingerprints are stored in backend-only secrets;
- server secrets are removed from browser-readable Firestore documents;
- the backend verifies Firebase identity and admin authorization for every operation;
- server-side TLS certificate validation is enabled;
- existing access-key IDs and user records are preserved during migration.

## Validation

The package includes:

- `npm run test:security` — Node.js source-pattern test fixtures;
- `npm run test:security:rules` — Firestore Emulator tests (requires `@firebase/rules-unit-testing` and `firebase-tools`);
- `npm run security:check` — a static audit of the merged repository. It is expected to fail for the currently known direct browser-to-Outline design until the backend migration is complete.

After merging, run `npm run build`, `npm run lint`, and manual workflow checks for login, customers, renewals, payments, key creation/revocation, server settings, monitoring, and key delivery.
