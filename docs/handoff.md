# Handoff - 2026-12-29 Native Form Fields

## Follow-up - Current working tree review (2026-12-30)

- `src/components/messaging/ChatPanel.tsx` now uses the shared single-line `Input`; clicking the composer surface focuses it, Enter submits, and quick-reply line breaks are flattened to spaces. The composer radius uses the `rounded-ds-6` token utility.
- `src/components/layout/Header.tsx` uses the conversation-list search label and placeholder, with the search icon positioned inside the input.
- `src/i18n/LanguageSwitcher.tsx` changes the switcher control height to 26px.
- `src/components/ui/Field.tsx` removes its default export; current `Field` imports use named exports.
- `src/components/modals/KeyDeliveryModal.tsx` is covered by the Key delivery URL copy feedback follow-up below.
- Checks attempted during this work (`npm run tokens:check`, `npm run build`, and `npm run lint`) exited with `SecItemCopyMatching failed -50` before reporting project results. `git diff --check` passed. No tests were run.
- Next action: retry token check, build, and lint after resolving the local keychain error; manually verify composer focus/submission and the header search at supported widths.

## Follow-up - Key delivery URL copy feedback (2026-12-30)

- Updated `src/components/modals/KeyDeliveryModal.tsx` so the usage URL copy button matches the access URL button's primary style, copy icon, and copied label.
- Access and usage URLs now use independent copy feedback states; failure feedback is also scoped to the URL that failed.
- Preserved the pre-existing `items-end` alignment edits in both URL rows.
- Checks: `npm run tokens:check` was attempted but stopped with `SecItemCopyMatching failed -50` from the local security keychain. No build, lint, or tests were run.
- Figma was not accessed; this reuses the existing button styling in the same component without introducing a design change.
- Next action: retry token check if the local keychain error is resolved.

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

## Follow-up - Myanmar vertical trim, context-driven typography, and input sizing (2026-12-31)

### What changed

- Ran `npm run tokens:sync` and `npm run tokens:check` against the refreshed `scripts/figma-export.json`. The export records `leadingTrim: "CAP_HEIGHT"` on all 22 text styles as metadata and updates input control dimensions to compact 32px / standard 40px / comfortable 48px. `src/styles/tokens.css` regenerated; snapshot hash `756b8a71063a`.
- `scripts/sync-figma-tokens.mjs` now generates a Myanmar-only rule in `src/styles/typography.css` applying `text-box: trim-both cap alphabetic` to all 11 `.text-ds-myanmar-*` utilities. English utilities are unchanged. A higher-specificity rule restores `text-box: normal` on native `input`, `select`, and `textarea` controls.
- `src/components/ui/Button.tsx` wraps its label in a `<span>` and applies the Myanmar typography/trim classes to that span only; the flex `<button>` itself computes `text-box: none`, while English button typography remains on the button. Button reads `language` from `useTranslation()` / `LanguageContext`; explicit `lang` still overrides context.
- `src/components/ui/fieldStyles.ts` reads `LanguageContext` in `useFieldLanguage()` instead of observing `document.documentElement.lang`; explicit `lang` still overrides context. Shared `Field`, `Input`, `Select`, and `Textarea` inherit the update.
- Myanmar field label/value classes include the generated `font-ds-regular` weight utility alongside `font-ds-myanmar` and `text-ds-myanmar-*`; `Button` keeps generated `font-ds-semibold` plus `text-ds-myanmar-button` / `text-ds-myanmar-button-large`.
- No padding or translate centering offsets were added. Control heights remain unchanged (Button/Input/Select 40px at 390px and 32px at 1920px; Textarea min-height 96px/80px). English style classes/values and raw Messages native buttons were left unchanged.

### Checks run

- `npm run tokens:sync` — passed; 3 collections, 171 variables, 22 text styles, snapshot hash `756b8a71063a`.
- `npm run tokens:check` — passed with the same counts/hash.
- `npm run build` — passed; existing large-chunk warning only.
- `npm run lint` — passed with 0 errors and existing warnings only, after removing the temporary browser harness.
- `git diff --check` — passed.
- Browser checks via a temporary Vite harness at 390px and 1920px (harness removed after testing) in headless Chrome 159, Brave 159, and Firefox 162:
  - Switching English → Myanmar updates `Button` (no icon, leading icon, trailing icon, both icons, long/short wrapping labels), `Input`, `Select`, and `Textarea` in place without reload (marker persisted), and forcing `document.documentElement.lang = "en"` did not revert classes.
  - All 11 explicit Myanmar text-style paragraphs, field labels/help/error, and Button label spans compute `text-box-trim: trim-both` / `text-box-edge: cap alphabetic`; English styles/controls, explicit `lang="en"`, and flex `<button>` elements compute `none`.
  - Noto Sans Myanmar loaded at weights 400 and 600 (`document.fonts.check` true and font faces `loaded`).
  - Wrapped Myanmar paragraphs and field labels/help/error render without glyph clipping or new line overlap. Against a `text-box: normal` comparison, wrapped paragraphs have unchanged line pitch, block boxes ~4.33px shorter at 120px, and ink aligned within 1px in Chromium/Brave and 2px in Firefox; inter-paragraph gaps retain blank rows.
  - Native `input`/`select`/`textarea` values render pixel-identically to their `text-box: normal` comparison variants after the exclusion rule. Before that rule, Chromium/Brave `<input>` clipped glyph ink and Firefox shifted `<input>`/`<select>` text ~2px.

### Reported rendering observations (not nudged)

- A four-line wrapped Myanmar Button label at a 150px width overflows the fixed 40px/32px Button height (label box 48.28px; white text paints outside the teal button). This is pre-existing fixed-height wrapping behavior retained to keep control heights unchanged; a two-line wrapped label fits.
- Trimmed Button label glyph ink sits about 1px below the geometric center at both control heights; icon wrappers center exactly. No translate/padding nudge was applied.
- Native Chromium `<select>` still computes `line-height: normal` despite the generated 100% utility. Firefox computes its own native input line-height (33px/30px) despite the generated 100% utility. No workaround applied.
- Safari 27.2 could not be verified because Safari's "Allow remote automation" setting is disabled; `safaridriver` failed to start a session.

### Documentation updated

- `docs/design-system/changelog.md` (updated 2026-12-31 entry), `docs/design-system/03-typography.md`, `docs/design-system/token-sync.md`, `docs/design-system/04-layout-and-controls.md`, `docs/design-system/README.md`, `docs/design-system/05-step-by-step-next-actions.md`, `docs/design-system/implementation-compliance-audit.md`, `docs/architecture/i18n.md`, and `docs/architecture/design-token-pipeline.md`.

### Next action

Verify Safari rendering once remote automation is enabled, and decide whether long multi-line Button labels should be allowed to grow beyond fixed control heights. Otherwise the implementation is ready for review/commit.

## Follow-up - Shared Modal component and EditKeyModal migration (2026-12-31)

### What changed

- Created branch `refactor/shared-modal` from the current HEAD (`0da9bec`, `staging`) and preserved the pre-existing uncommitted Myanmar text-trim changes in the working tree; no push, deploy, or commit was made.
- Added `src/components/ui/Modal.tsx` with `open`, `onClose`, `title`, `size` (`sm` 400px / `md` 600px default / `lg` 800px), `children`, optional `footer`, and optional `busy`.
- Implemented overlay, panel, muted header, scrolling body, and optional footer with the specified tokens/typography, app-language Title Small, shared tertiary `IconButton` close with translated `aria-label`, 8px radius, 1px border, no shadow, and footer without divider.
- Implemented the below-600px full-width bottom sheet with top-only rounded corners; panel height caps with `dvh`; only the body scrolls; bottom safe-area padding uses `env(safe-area-inset-bottom)`.
- Implemented portal rendering, `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, initial focus into the dialog, Tab/Shift+Tab trapping, focus restore on close, Escape/close handling blocked while `busy`, overlay click non-dismissal, and background scroll lock. Native controls receive key events normally.
- Migrated `src/components/modals/EditKeyModal.tsx` to the shared `Modal` and linked its footer submit button to the body form with `form="id"`. Validation, submit, loading, and error behavior are unchanged.
- Updated `.agents/skills/vpn-design-system/SKILL.md` (always use shared `Modal`), `docs/design-system/component-inventory.md`, and `docs/design-system/changelog.md`.

### Conflicts / decisions needing owner input

- **Figma access:** The Figma `Modal` component set (`154-557`) could not be opened; implementation follows the values supplied in the task file. Figma parity is not claimed.
- **Width token conflict:** The task specifies 400/600/800px max widths, but generated `size/container/modal/*` tokens are 448/512/672/768px and there is no 800px token. `Modal` uses the task-specified widths; generated token files were not edited. Owner/design-token reconciliation is required before treating the widths as permanent token-backed values.
- **Safe area:** Bottom padding uses `env(safe-area-inset-bottom)`; the existing global viewport meta does not set `viewport-fit=cover`, so the inset resolves to 0 on iOS unless that is enabled later. The global viewport meta was not changed in this task.
- **Overlay padding:** A 16px overlay padding is used at 600px and above (consistent with existing modals), so `lg` at an 800px viewport renders 768px wide (`800px - 2 × 16px`), reaching 800px on wider viewports.

### Checks run

- `npm run tokens:check` - passed (3 collections, 171 variables, 22 text styles, snapshot hash `756b8a71063a`).
- `npm run build` - passed (existing large-chunk warning only).
- `npm run lint` - passed, 0 errors and existing warnings only.
- `npm run test:messaging` - passed, 28/28.
- Temporary Vite + headless Chrome 159 harness (removed after checks) - 45/45 checks passed: 390/800/1920px in English and Myanmar; all three sizes; bottom-sheet geometry; long-content body-only scroll at 390×500; keyboard open/tab/Shift+Tab/Enter submit/Escape/focus restore; busy blocking Escape and close; overlay click non-dismissal; background scroll lock; native Select key passthrough; EditKeyModal render/cancel/Escape at all three widths.
- `git diff --check` - passed.

### Next action

Owner review of `Modal` and `EditKeyModal` on branch `refactor/shared-modal`, plus a decision on the 400/600/800px spec vs generated `size/container/modal/*` tokens. After approval, migrate the remaining `src/components/modals/` files one commit each; leave messaging modals for later.

## Follow-up - Remaining modals migrated to shared Modal (2026-12-31)

### What changed

- Migrated all remaining non-messaging modals to `src/components/ui/Modal.tsx`, one commit each on branch `refactor/shared-modal`:
  - `9379c60` `CustomerModal`
  - `79013e3` `EditCustomerModal`
  - `9082a9e` `EditPaymentModal`
  - `7e1ab48` `EditSubscriptionModal`
  - `616d150` `ServerModal`
  - `84d28eb` `PlanModal`
  - `01c9a47` `KeyDeliveryModal`
- Each modal now gets the shared overlay, panel, header, close `IconButton`, footer, typography, focus trap/restore, Escape/close blocking while busy, background scroll lock, `dvh` cap, and bottom-sheet layout from `Modal`. Removed duplicated shell markup and local `X`/`IconButton` imports.
- Form modals keep their existing validation/submit/loading/error behavior; footer submit buttons link to body forms via `form={formId}` using `useId()`. `KeyDeliveryModal` uses the shared footer for its secondary Close button and keeps both copy controls and independent copy feedback states.
- Updated `docs/design-system/component-inventory.md` and `docs/design-system/changelog.md` to record the rollout; `.agents/skills/vpn-design-system/SKILL.md` already requires the shared `Modal`.

### Checks run

- `npx tsc -b` - passed after each migration.
- `npm run tokens:check` - passed.
- `npm run build` - passed.
- `npm run lint` - passed, 0 errors and existing warnings only.
- `npm run test:messaging` - passed, 28/28.
- `git diff --check` - passed.

### Out of scope / remaining

- Messaging modals (`QuickRepliesModal`, `AutomationSettingsModal`, `ChannelSettingsModal`) and `MessagesPage` still use their existing modal shells; they were not migrated in this step.
- The unresolved 400/600/800px spec vs generated `size/container/modal/*` token conflict and the Figma access caveat from the previous entry still need owner input.
- No push, deploy, or unrelated changes were made; pre-existing uncommitted Myanmar text-trim changes remain untouched in the working tree.
