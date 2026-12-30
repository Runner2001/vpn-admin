# Handoff - 2026-12-29 Native Form Fields

## Follow-up - Main branch field-control conflict resolution (2026-12-30)

- Completed the in-progress rebase of `main` onto `b5bafb5` (`origin/main`).
- The pending `a4086e7` commit only added field-control components already present on `main`; skipped the now-empty commit and retained the `main` versions of `Field.tsx`, `fieldStyles.ts`, `Input.tsx`, `Select.tsx`, and `Textarea.tsx`.
- The incoming-only `fieldContext.ts` was removed as part of dropping that commit.
- Git reports `main` aligned with `origin/main`, no unmerged paths, and a clean worktree. No tests or build checks were run for this conflict-only resolution.
- Next action: none.

## Follow-up - Responsive button sizing

- `Button` and `IconButton` responsive defaults now use `md` styles below 1200px and `sm` styles at 1200px and above; the below-600px `lg` step is removed. Explicit `size="lg"` remains fixed at 48px.
- Updated `docs/design-system/04-layout-and-controls.md`, `docs/design-system/component-inventory.md`, and `docs/design-system/changelog.md` to match the new rule.
- Browser-computed sizing checks: at 390px and 800px, `Button` height is 40px and `IconButton` is 40×40px; at 1920px, `Button` height is 32px and `IconButton` is 32×32px. Explicit `lg` remained 48px at each width.
- `npm run tokens:check`, `npm run build`, and `npm run lint` passed. Lint reports existing warnings in messaging adapters/components and `MonitoringPage`; build reports the existing large-chunk warning.
- Figma metadata confirms the existing 32/40/48px size variants. The responsive mapping could not be independently verified in a Figma design context; no Figma changes were made.

## Follow-up - Content-hugging buttons

- `src/components/ui/Button.tsx` now defaults to `w-fit`, with a `fullWidth` prop for the LoginScreen's explicitly full-width action.
- Modal footer actions now use `flex justify-end gap-2` and content-sized buttons; removed button-level `flex-1`/`w-full` overrides.
- Updated `.agents/skills/vpn-design-system/SKILL.md` with the button sizing rule.
- Checked all eight modal components at 390px and 1920px using a temporary harness, removed after the check. All controls and footers fit without clipping at both widths.
- `npm run build` and `npm run lint` passed; lint reports existing warnings only.

## Scope

Added shared native `Input`, `Select`, and `Textarea` components with a shared `Field` wrapper, then migrated the Quick Replies and Customer forms as the first pilot usage. Existing validation and submit behavior was preserved.

## What changed

- `src/components/ui/Field.tsx`
  - Shared label/help/error wrapper with an 8px label/control gap.
  - Links labels to native fields and provides stable message IDs.
- `src/components/ui/fieldStyles.ts`
  - Shared native field base, error, responsive-size, and textarea-size classes.
- `src/components/ui/Input.tsx`
  - Native input element, forwarded refs and native props, label/help/error support, `aria-invalid`, and `aria-describedby`.
- `src/components/ui/Select.tsx`
  - Native select element, forwarded refs and native props, label/help/error support, and shared field states.
- `src/components/ui/Textarea.tsx`
  - Native textarea element, forwarded refs and native props, label/help/error support, and shared field states.
- `src/components/messaging/QuickRepliesModal.tsx`
  - Migrated the title, category, and content fields to `Input` and `Textarea`.
- `src/components/modals/CustomerModal.tsx`
  - Migrated full name, phone, server, plan, amount, and payment method fields to `Input` and `Select`.

## Design rules

- 4px radius and 1px border.
- Strong default border, text-secondary hover border, focus-ring focus state.
- Destructive border and message in error state.
- Disabled surface and text tokens.
- 12px horizontal padding; `lg` uses 16px.
- Default responsive: 40px/16px below 1200px and 32px/14px from 1200px upward.
- Fixed `lg`: 48px/16px.
- Labels, help text, and errors use generated English/Myanmar Body Small text styles; values use generated English/Myanmar Body or Body Small styles according to size and the 1200px breakpoint.
- Textarea minimum heights: 80px `sm`, 96px `md`, 112px `lg`; responsive 96px below 1200px and 80px at/above 1200px.

## Figma references

- Input: `https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj/?node-id=128-357`
- Select: `https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj/?node-id=128-484`
- Textarea: `https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj/?node-id=128-575`

All three nodes opened successfully. Their Figma status is `Draft`, so this implementation uses the inspected specifications without changing the Figma file.

## Documentation and skill updates

- Updated `docs/design-system/component-inventory.md`.
- Updated `docs/design-system/04-layout-and-controls.md`.
- Added this change to `docs/design-system/changelog.md`.
- Updated `.agents/skills/vpn-design-system/SKILL.md` with native field usage rules.
- Ran `npm run tokens:sync` and `npm run tokens:check`; no token changes were required.

## Checks run

- `npm run tokens:sync` - passed; 171 variables and 22 text styles.
- `npm run tokens:check` - passed.
- `npm run build` - passed.
- `npm run lint` - passed with existing warnings only.
- `npm run test:messaging` - 28/28 passed.
- `git diff --check` - clean.

## Next action

All text, select, and textarea usages have been migrated to the shared controls. The remaining native inputs are file inputs and checkboxes; keep them native until matching shared components exist. The Figma field components remain Draft until their status is changed to Approved.

## Follow-up - Select picker spacing

- Updated `src/components/ui/Select.tsx` to apply the generated `space/2` spacing token (`mr-ds-2`) directly to `::picker-icon`.
- Updated the shared field specification and changelog.
- `npm run tokens:check`, build, and lint passed; lint reports existing warnings and build reports the existing large-chunk warning.

## Follow-up - Shared field migration

- Migrated the remaining controls in `components/modals`, `components/auth`, `components/layout`, `pages`, and `components/messaging`, committing each requested batch separately:
  - `dda1a7b` — modal fields and shared field component foundation.
  - `fc7f52e` — auth, layout, and page fields.
  - `384d99a` — messaging fields.
- Preserved native control props, refs, values, handlers, and validation behavior; added accessible names to search fields.
- Raw native controls intentionally left: `ChatPanel.tsx` file upload; checkbox inputs in `AutomationSettingsModal.tsx`, `FaqBulkImport.tsx`, and `QuickRepliesModal.tsx`.
- `npm run tokens:check` passed. Build and lint passed after each migration batch; lint reported existing warnings only. `git diff --check` passed.

## Follow-up - English/Myanmar language system (2026-12-30)

### Summary

Implemented an application-wide English (`en`) / Myanmar (`my`) UI language system on branch `feature/i18n-myanmar-english`. English remains the default. Switching languages is in-memory plus `localStorage` persistence under `vpn-admin:language`, sets `document.documentElement.lang`, keeps `dir="ltr"`, and does not reload the page or change Firestore/API payloads.

### Architecture and files

- `src/i18n/translations.ts`: central typed dictionary (both languages per key), interpolation, plural helpers, language validation/storage constants, and a pre-existing generated-token-safe typography approach.
- `src/i18n/LanguageProvider.tsx`, `src/i18n/languageContext.ts`, `src/i18n/useTranslation.ts`: provider mounted above routes in `src/main.tsx`; hook exposes `language`, `setLanguage`, stable `t`/`tPlural`, localized `formatDate`, and `timeAgo`.
- `src/i18n/LanguageSwitcher.tsx`: accessible segmented switcher (`English` / `မြန်မာ`) with `aria-pressed`, keyboard focus styles, and visible active state; added to global `Header`, `LoginScreen`, and public `CustomerUsagePage`.
- `src/i18n/labels.ts`: display translations for canonical statuses/payment methods/VPN states without changing stored/API canonical values.
- `src/i18n/errorMessages.ts`: maps known application-owned API, Firebase, messaging backend/client, and usage endpoint errors; unknown/external messages, including provider details, are preserved verbatim.
- `index.html`: pre-paint script restores validated language to avoid flash.
- `docs/architecture/i18n.md`: dictionary update workflow, storage key, UI-vs-stored-content boundary, external message behavior, and Myanmar terminology notes.

### UI migration coverage

Migrated all app-owned UI copy in: app shell (`App`, `Header`, `Sidebar`), auth (`LoginScreen`), dashboard, customers/subscriptions/plans/payments/access keys/monitoring/settings, all modals, shared UI (`StatusBadge`, `AlertBanner`, `LoadingCard`, `Table`, `UsageCell`, `ServerConnectionAlert`), messaging inbox/chat/customer info/quick replies/channel settings/automation/FAQ bulk import and FAQ import hook, public usage page, formatting helpers, navigation, validation, ARIA/title/placeholders, and error surfaces.

Intentionally left untranslated: stored business data, user messages, FAQ bilingual content, automation/quick-reply content, plan/server/customer names, amounts, canonical statuses/API values, provider/product identifiers, and technical examples (`Asia/Yangon`, token placeholder, `EN`/`MY`, `messageFaqs`).

### Design and typography

- Did not hand-edit generated token/typography files.
- Reused existing generated English/Myanmar font utilities and approved tokens; existing `Button`/field styles continue to respond to `document.documentElement.lang`.
- Figma has no approved language-switcher component/spec yet; the switcher is provisional using existing tokens. This remains a design gap to confirm with the design owner.

### Checks run

- `npm run tokens:check`: passed (171 variables, 22 text styles, snapshot hash `e9b018f56fe5`).
- `npm run lint`: passed with existing warnings only (2 unused parameters in `vercel/lib/messaging/adapters/telegram.js` and existing React `set-state-in-effect` warnings in messaging/monitoring components).
- `npm run build`: passed (`tsc -b && vite build`); existing Vite large-chunk warning for the main bundle only.
- `npm run test:messaging`: passed, 28/28 tests.
- `git diff --check`: passed.

### Known gaps and manual checklist

- No frontend component-test script exists in `package.json`; no test script was invented. Manual checklist:
  1. On login, usage, and authenticated header, switch English ↔ မြန်မာ on each screen; verify active button state, keyboard tab/Enter/Space activation, and visible focus.
  2. Reload after switching; confirm language persists, `document.documentElement.lang` matches, `dir` stays `ltr`, and no Flash of English on Myanmar reload.
  3. Navigate every nav page and open each modal (customer, edit customer, plan, subscription, key, key delivery, payment, server, quick replies, channels, automation/FAQ import); verify labels, placeholders, errors, confirmations, empty states, and dates.
  4. Trigger a known validation/API error in each language (for example required-field validation, invalid login, payment/API validation) and verify known messages translate while unknown/external diagnostic text remains readable.
  5. Confirm stored values (customer/plan/server names, amounts, chat messages, FAQ English/Myanmar fields, automation copy, canonical statuses) are unchanged in Firestore/API and display verbatim.
- Myanmar copy is provisional for a few operational terms; review with a Myanmar-speaking product owner before final approval.
- Existing uncommitted `## Follow-up - Main branch field-control conflict resolution (2026-12-30)` section was preserved unchanged.

## Follow-up - Clean Architecture Part 0, 0.5, 1, and Part 2 (`listPlans` reference slice) (2026-12-30)

### What changed

- **Part 0.5:** Created `docs/design-system/implementation-compliance-audit.md` (read-only audit; `npm run tokens:check` passed).
- **Part 1:** Updated `AGENTS.md` (additive), `.agents/skills/vpn-dashboard-starter/SKILL.md`, `.agents/skills/vpn-dashboard-development/SKILL.md`, and `docs/architecture/README.md`; created `.agents/rules/clean-architecture.md`, `.agents/skills/clean-architecture/SKILL.md`, and `docs/architecture/clean-architecture.md`.
- **Part 2 (`listPlans` reference vertical slice):**
  - `src/domain/plans/entities.ts`: `Plan` and `PlanRecord` types (pure, zero framework imports).
  - `src/domain/plans/rules.ts`: pure `sortPlansById` domain ordering helper.
  - `src/application/plans/ports.ts`: `PlanReadRepository` port and `ListPlansUseCase` type.
  - `src/application/plans/useCases.ts`: `createListPlansUseCase`.
  - `src/infrastructure/firebase/planRepository.ts`: `mapPlanRecordToEntity` and `createFirestorePlanReadRepository` (reuses `listDocs("plans")` cache via injection without duplicating Firestore setup).
  - `src/services/api.ts`: wired `listPlans` in the composition root and kept `api.getPlans` delegating to it (preserving `guarded(...)` error translation and return shape).
  - `src/pages/PlansPage.tsx`: switched read call from `api.getPlans()` to `listPlans()` without changing props, UI, or `deletePlan`/`PlanModal`.
  - `tests/plans-list.test.mjs`: 6 offline unit tests covering domain sorting, use-case success/empty/error, and adapter mapping.

### Checks run

- `node --test tests/plans-list.test.mjs`: **6/6 passed**.
- `npm run build` (`tsc -b && vite build`): **passed** (existing large-chunk warning only).
- `npm run lint` (`oxlint`): **0 errors**, 10 existing warnings only.
- `npm run test:messaging`: **28/28 passed**.

### Next action

Review and commit Parts 0.5–2, then proceed to **Part 3** (quick boundary cleanups: `outline` pure helpers, `CustomerUsagePage` fetch extraction, `src/application/faq/errors.ts` i18n import, and `AuthUser`/`LoginScreen` decoupling) or Plans write use cases if prioritized.

## Follow-up - Part 3 Customers: `updateCustomer` (2026-12-30)

### What changed

- `src/domain/customers/entities.ts`: `CustomerStatus`, `UpdateCustomerInput`, `ValidatedUpdateCustomerData`, `UpdatedCustomer`, and pure `CustomerDomainError` (carries HTTP-like `status` code).
- `src/domain/customers/rules.ts`: pure `parseCustomerId` and `validateUpdateCustomerInput` (trims fields, normalizes non-`Active` status to `Inactive`).
- `src/application/customers/ports.ts`: `CustomerUpdateRepository` port and `UpdateCustomerUseCase` type.
- `src/application/customers/useCases.ts`: `createUpdateCustomerUseCase` (preserves exact validation order and 400/404/409 messages).
- `src/infrastructure/firebase/customerRepository.ts`: `createFirestoreCustomerUpdateRepository` (injects existing Firestore helpers, batching, `adminLogs`, and `invalidate`).
- `src/services/api.ts`: maps `CustomerDomainError` to `ApiError` in `translate`, composes and exports `updateCustomer`, and delegates `api.updateCustomer` to it.
- `src/components/modals/EditCustomerModal.tsx`: calls `updateCustomer(...)` instead of `api.updateCustomer(...)`. No UI or prop changes.
- `tests/customers-update.test.mjs`: 6 offline unit tests covering validation, success with own phone, 404, 409, and write error propagation.
- `docs/architecture/clean-architecture.md`: aligned migration status table with Parts 3–9 of the plan.

### Checks run

- `node --test tests/customers-update.test.mjs tests/plans-list.test.mjs`: **12/12 passed**.
- `npm run build` (`tsc -b && vite build`): **passed** (existing large-chunk warning only).
- `npm run lint` (`oxlint`): **0 errors**, 10 existing warnings only.
- `npm run test:messaging` / `npm run tokens:check`: not re-run (no messaging or UI/token files touched).

### Next action

Commit this slice, then continue **Part 3** with the next single Customers use case (`createCustomer`, `deleteCustomer`, or `renewCustomer`).

## Follow-up - Part 3 Customers: `deleteCustomer` (2026-12-30)

### What changed

- `src/application/customers/ports.ts`: added `CustomerDeleteTarget`, `CustomerDeleteDependencies`, `CustomerDeleteRepository`, and `DeleteCustomerUseCase`.
- `src/application/customers/useCases.ts`: added `createDeleteCustomerUseCase` (reuses `parseCustomerId`, checks 404 existence, enforces 409 active-key guard, then cascades delete via port).
- `src/infrastructure/firebase/customerRepository.ts`: added `createFirestoreCustomerDeleteRepository` (injects existing Firestore queries, atomic cascade batch, `adminLogs`, and `invalidate`).
- `src/services/api.ts`: wired and exported `deleteCustomer`, keeping `api.deleteCustomer` delegating to it.
- `src/pages/CustomersPage.tsx`: switched delete call from `api.deleteCustomer` to `deleteCustomer`. No UI or prop changes.
- `tests/customers-delete.test.mjs`: 5 offline unit tests covering 400, 404, 409 active-key guard, cascade success, and write error propagation.

### Checks run

- `node --test tests/customers-delete.test.mjs tests/customers-update.test.mjs tests/plans-list.test.mjs`: **17/17 passed**.
- `npm run build` (`tsc -b && vite build`): **passed** (existing large-chunk warning only).
- `npm run lint` (`oxlint`): **0 errors**, 10 existing warnings only.

### Next action

Commit this slice, then continue **Part 3** with `createCustomer` or `renewCustomer`.

## Follow-up - Part 3 Complete: `listCustomers`, `createCustomer`, `renewCustomer` (2026-12-30)

### What changed

- `src/domain/customers/entities.ts`: added `CustomerPaymentInput`, `ValidatedCustomerPayment`, `CreateCustomerInput`, `ValidatedCreateCustomerData`, `CreateCustomerResult`, `RenewCustomerResult`, `CustomerListUsage`, `CustomerListItem`.
- `src/domain/customers/rules.ts`: added `validateCustomerPaymentInput`, `validateCreateCustomerInput`, `filterCustomersBySearch`, `sortCustomersByIdDesc`.
- `src/application/customers/ports.ts`: added `CustomerCreateRepository`, `CustomerRenewRepository`, `CustomerListRepository` and use-case types.
- `src/application/customers/useCases.ts`: added `createCreateCustomerUseCase`, `createRenewCustomerUseCase`, `createListCustomersUseCase`.
- `src/infrastructure/firebase/customerRepository.ts`: added `createFirestoreCustomerCreateRepository`, `createFirestoreCustomerRenewRepository`, `createFirestoreCustomerListRepository`.
- `src/services/api.ts`: wired and exported `listCustomers`, `createCustomer`, `renewCustomer`; delegated `api.getCustomers`, `api.createCustomer`, `api.renewCustomer`; removed unused legacy `parsePayment` helper.
- `src/pages/CustomersPage.tsx`: switched `api.getCustomers` → `listCustomers`.
- `src/components/modals/CustomerModal.tsx`: switched `api.createCustomer`/`api.renewCustomer` → composed exports.
- `tests/customers-workflows.test.mjs`: 5 offline unit tests covering search/sort, create validation & bundle creation, plan/server/phone guards, renewal eligibility & 400/404/409 guards.

### Checks run

- `node --test tests/*.test.mjs`: **22/22 passed**.
- `npm run build` (`tsc -b && vite build`): **passed** (after removing dead `parsePayment`).
- `npm run lint` (`oxlint`): **0 errors**, 10 existing warnings only.

### Next action

Commit **Part 3** (all 5 Customers use cases migrated), then start **Part 4** (Plans write use cases & Subscriptions).

## Follow-up - GitHub branch workflow (2026-12-30)

### What changed

- Created remote `development` and `staging` branches from `main`.
- Set the promotion flow to topic branches (`feature/*`, `refactor/*`, `ui/*`) → `development` → `staging` (UAT) → `main`.
- Protected `main`: pull requests are required, administrators are included, and force pushes and branch deletion are disabled. No approval count or required status checks were configured.
- Deleted the six remote branches whose pull requests had already merged: `feature/customer-refactor`, `feature/telegram-business-inbox`, `runner2001-responsive-button-sizing`, `runner2001-add-ui-field-components`, `runner2001-replace-blue-styles-with-tokens`, and `runner2001-customer-usage-portal`.
- Kept `feature/i18n-myanmar-english` and `refactor/component-structure`; neither had a merged pull request. `staging` and `development` remain unprotected as requested.

### Checks run

- GitHub API branch listing confirmed `main` is protected, `staging` and `development` exist, and the six selected branches are removed.
- GitHub API protection read confirmed PR-required rules and disabled force pushes/deletions on `main`.
- No application tests were run; no application code changed.

### Next action

Create new topic branches from `development`; merge to `staging` for UAT, then promote to `main`.

## Follow-up - Part 4 Complete: Plans writes & Subscriptions (2026-12-30)

- **Branch:** `refactor/plans-subscriptions` (branched from `development` at `0bc9007`).
- **Plans (`createPlan`, `updatePlan`, `deletePlan`):**
  - `src/domain/plans/entities.ts` & `rules.ts`: added `PlanInput`, `PlanDomainError`, `parsePlanId`, `parsePlanInput`.
  - `src/application/plans/ports.ts` & `useCases.ts`: added `PlanWriteRepository` and create/update/delete use cases (404 + 409 reference guard).
  - `src/infrastructure/firebase/planRepository.ts`: added `createFirestorePlanWriteRepository`.
  - Updated `src/pages/PlansPage.tsx` and `src/components/modals/PlanModal.tsx` to use composed exports.
- **Subscriptions (`listSubscriptions`, `updateSubscription`, `deleteSubscription`):**
  - `src/domain/subscriptions/entities.ts` & `rules.ts`: added `SubscriptionDomainError`, `deriveSubscriptionStatus`, `findStaleSubscriptionIds`, `sortSubscriptionsByExpiryDesc`, `parseSubscriptionId`, `validateUpdateSubscriptionInput`.
  - `src/application/subscriptions/ports.ts` & `useCases.ts`: added `SubscriptionRepository` and list/update/delete use cases (404 + 409 active-key guard).
  - `src/infrastructure/firebase/subscriptionRepository.ts`: added `createFirestoreSubscriptionRepository`.
  - Updated `src/pages/SubscriptionsPage.tsx` and `src/components/modals/EditSubscriptionModal.tsx` (also switched `api.getPlans` → `listPlans`).
- **Composition root (`src/services/api.ts`):** mapped `PlanDomainError`/`SubscriptionDomainError` in `translate`, removed duplicate `parsePlanInput`, delegated `subscriptionStatus` & `refreshSubscriptionStatuses` to domain helpers, wired all 6 use cases, and kept `api.*` compatibility.
- **Tests added:** `tests/plans-writes.test.mjs` (4/4), `tests/subscriptions.test.mjs` (6/6).

### Checks run

- `node --test tests/*.test.mjs`: **32/32 passed**.
- `npm run build` (`tsc -b && vite build`): **passed** (existing large-chunk warning only).
- `npm run lint` (`oxlint`): **0 errors**, 10 existing warnings only.

### Next action

Commit and push `refactor/plans-subscriptions` to merge into `development`, then begin **Part 5** (Payments — trace `confirmPayment` 3-step saga first before editing).
