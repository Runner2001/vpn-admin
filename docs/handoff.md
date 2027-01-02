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

---

# Consolidated historical handoff notes

The following sections preserve the complete contents of the earlier standalone handoff and work-summary files.


---

## Source: `work-summary-2026-12-19-to-2026-12-28.md`

# Work Summary — 2026-12-19 to 2026-12-28

This document wraps up the work completed over the nine days ending 2026-12-28:
the committed messaging/automation/architecture work and the working-tree
design-token synchronization work. It is a historical summary; the durable
architecture references are linked at the end.

## Commit timeline (since 2026-12-19)

| Commit | Date (local) | Summary | Diff |
|---|---|---|---:|
| `3e1a5ee` | 2026-12-21 | Add Telegram Business messaging integration | 45 files, +8060 / -25 |
| `d4b9ad7` | 2026-12-21 | Merge pull request #3 (`feature/telegram-business-inbox`) | merge commit |
| `2918fc5` | 2026-12-21 | Fix Vercel backend ES module configuration | 2 files, +6 |
| `465d1d6` | 2026-12-24 | AI Automation Added to the system | 12 files, +2382 / -112 |
| `290bc66` | 2026-12-28 | Refactor messaging with clean architecture and add design system docs | 59 files, +3742 / -1848 |

Across these commits: 97 files changed, +12,230 / -25 before the uncommitted
token-sync work described below.

## 2026-12-21 — Telegram Business messaging integration

Added the social messaging inbox foundation:

- **Frontend inbox:** `MessagesPage` plus `ConversationList`, `ChatPanel`,
  `CustomerInfoPanel`, `ChannelSettingsModal`, `AutomationSettingsModal`,
  `QuickRepliesModal`, and `ProviderIcon` components.
- **Vercel messaging API:** authenticated channel management, conversation
  history/send, Telegram Business connection refresh, AI suggest-reply and
  summarize endpoints, and Telegram webhook ingestion.
- **Telegram adapter:** normalizes ordinary bot chats, Telegram Business
  Connections, business messages, edits, deletions, and connection
  enable/disable/update events. Business replies fail closed unless the
  connection is enabled, `can_reply` is true, and the 24-hour reply window is
  open.
- **Messenger/TikTok:** adapters and webhook routes are explicit
  not-enabled/unimplemented scaffolds; they do not fake ingestion.
- **Security:** platform tokens encrypted at rest with AES-256-GCM
  (`TOKEN_ENCRYPTION_KEY`) in `messageChannelSecrets`; webhook routes are
  provider-verified; messaging endpoints require a Firebase ID token and admin
  UID allow-list; secrets never enter `VITE_*` variables or React.
- **Tests:** `vercel/test/telegram-business.test.mjs` covers business
  connection normalization, business message handling, reply eligibility,
  dedupe/event IDs, and adapter behavior with stubbed `fetch`.

The follow-up commit `2918fc5` made the Vercel backend package explicitly use
ES modules and added the corresponding `.gitignore` entry.

## 2026-12-24 — AI automation

Added configurable FAQ keyword automation and AI-assisted drafting:

- **FAQ management UI:** `FaqBulkImport` component and starter FAQ library.
- **Starter library:** 14 bilingual (English + Myanmar) FAQs with confirmed
  business facts. FAQ 14 (checkout completed) is `manualOnly` and hard-excluded
  from keyword auto-replies even if its flag is cleared.
- **Bulk import:** validates bilingual fields, re-checks duplicates against
  fresh data, and saves imported FAQs disabled to `messageFaqs` in one atomic
  Firestore batch.
- **Automation:** keyword matching replies in Myanmar when the customer writes
  Myanmar script and a Myanmar answer exists; unknown VPN-app questions route
  to the setup FAQ or human handover without naming unconfirmed apps; payment
  claims never receive verified/delivered claims from FAQ 14.
- **AI FAQ draft endpoint:** `POST /api/messaging/ai/faq-draft` generates an
  editable English + Myanmar draft using only confirmed facts, redacts secrets
  from prompts/responses, and never writes to Firestore or sends messages.
- **Tests:** `vercel/test/faq-library.test.mjs` covers the starter library,
  manual-only FAQ 14, English/Myanmar matching, payment-claim safety,
  unknown-app routing, bulk import dedupe/validation/error copy, and AI prompt
  redaction/safety/parsing.

## 2026-12-28 — Clean architecture refactor and design-system documentation

### Messaging Clean Architecture refactor (`290bc66`)

Split the messaging/FAQ module into explicit layers without changing product
behavior:

- **Frontend domain:** `src/domain/faq/` (entities, pure validation/dedupe
  rules, 14-entry starter library) and `src/domain/messaging/` (entities and
  shared constants/defaults).
- **Frontend application:** `src/application/faq/` (ports, use cases, errors)
  and `src/application/messaging/` (ports and use-case assembly).
- **Frontend infrastructure:** Firestore repositories for conversations, FAQs,
  linked customers, messaging settings, and quick replies; HTTP messaging API
  client in `src/infrastructure/http/`.
- **Frontend presentation:** `src/presentation/hooks/useFaqImport.ts`.
- **Composition root:** `src/services/messaging.ts` wires the layers and keeps
  the existing component-facing surface stable.
- **Backend domain/application/infrastructure:** pure FAQ and AI-safety rules
  in `vercel/lib/messaging/domain/`, prompt/automation use cases in
  `vercel/lib/messaging/application/`, and the OpenAI-compatible provider
  client in `vercel/lib/messaging/infrastructure/aiProvider.js`. `ai.js` and
  `automation.js` remain thin compatibility facades used by existing handlers
  and tests.

The same commit added the initial design-system handoff docs under
`docs/design-system/`, `AGENTS.md`, the starter project skills under
`.agents/skills/`, and updated `DOCUMENTATION.md`.

### Uncommitted design-token synchronization work (2026-12-28, included in this commit)

Connected the frontend to the live Figma design system with an idempotent,
validated token-sync workflow while keeping Tailwind CSS v3.

**Live Figma source (read-only; no Figma variables, styles, or components were
changed):**

- File: `VPN Dashboard — Design System` (`bmaIkylfvVZOvSIjeLE3Cj`).
- Collections/modes: `Primitives — Color` (`Value`, 37),
  `Semantic — Color` (`Light`, 55), `Dimensions` (`Value`, 69) — 161 variables
  total, matching the baseline inventory with no extra local/remote
  collections.
- Text styles: 18 separate styles (9 English `Roboto`, 9 Myanmar
  `Noto Sans Myanmar`), kept outside the 161-variable count. Myanmar sizes are
  1px smaller; all styles use 100% line height and 0 letter spacing. The
  earlier `Myanmar Sans Pro` mismatch is resolved in the live file.
- Snapshot hash: `58e7765de954`.

**Export and generation:**

- `scripts/figma-export-plugin/` is a read-only local Figma Plugin API exporter
  (`getLocalVariableCollectionsAsync`, `getLocalVariablesAsync`,
  `getLocalTextStylesAsync`). A manual Figma Desktop export is required because
  the Figma Variables REST API is documented as Enterprise-only and this
  workspace does not have that access.
- `scripts/figma-tokens.export.json` is the machine-generated export snapshot.
  No token values were hand-typed or duplicated in Tailwind/React config.
- `scripts/sync-figma-tokens.mjs` validates the snapshot and generates:
  - `src/styles/tokens.css` — 157 CSS custom properties using Figma
    `codeSyntax.WEB` names, with a `DO NOT EDIT MANUALLY` banner. All 55
    semantic aliases are emitted as `var(--target)` references.
  - `src/styles/typography.css` — separate generated typography metadata for
    the 18 text styles; no vertical-trim claim.
  - `src/styles/tokens.meta.js` — counts, four literal breakpoint values
    (`600px`, `840px`, `1200px`, `1600px`), and namespaced Tailwind v3 theme
    maps.
- Validation fails loudly on missing/duplicate names, unresolved aliases or
  cycles, unsupported variable types, missing modes, malformed code syntax, and
  incorrect dimension/breakpoint shapes. Generation is deterministic and
  excludes the export timestamp.
- Added `npm run tokens:sync` and `npm run tokens:check` (drift check with line
  diff and non-zero exit). `tokens:check` passes with a valid snapshot key.
- Added `"enablePrivatePluginApi": true` to the plugin manifest so
  `figma.fileKey` is available; the plugin and sync script now reject a
  missing/null/empty file key instead of silently substituting `null`, and the
  expected key remains `bmaIkylfvVZOvSIjeLE3Cj`.

**Tailwind v3 and frontend foundation:**

- Kept Tailwind on v3 (`3.4.19`) and removed the unused v4
  `@tailwindcss/vite` dependency from `package.json`/`package-lock.json`.
- `tailwind.config.js` imports generated `tailwindTheme` into `theme.extend`;
  defaults are not overridden. Token-backed utilities use a non-breaking `ds-*`
  namespace (colors, spacing, radius, border widths, controls, icons,
  containers, layout including the preserved 80px header, grid columns,
  breakpoint variants, and typography).
- `src/index.css` imports the generated token/typography CSS and uses
  `var(--font-family-ui)`, `var(--color-background-canvas)`, and
  `var(--color-text-primary)` for the global body foundation.
- `index.html` loads Roboto and Noto Sans Myanmar weights 400–700 from Google
  Fonts (hosted, not bundled).
- Component color/typography migration was audited but intentionally not
  performed broadly; see `docs/design-system/token-audit.md` for the 84
  remaining palette classes (49 confirmed token matches / 706 uses, 14
  intentional one-off / 19 uses, 21 unresolved / 140 uses) and the unused
  legacy `src/App.css` with undefined custom properties.
- Updated design-system docs and project skills to require `tokens:check`,
  prohibit hand-editing generated files, and document the `ds-*` workflow.

## Verification performed

- `npm run tokens:sync` run twice produced identical generated-file hashes;
  `npm run tokens:check` passed with a valid snapshot key and detected simulated
  drift.
- Negative tests rejected duplicate CSS names, unresolved aliases, unsupported
  variables, and null/missing/empty/wrong file keys.
- Independent comparison verified all 157 declarations, 55 aliases, 4
  breakpoints, and 18 text styles against the snapshot, including key values
  (canvas `#F9FAFB`, text `#1E293B`, primary action `#2563EB`, spacing
  8/16/24px, radii 2/4/8px, standard button 40px, header 80px, overlay
  `rgba(0, 0, 0, 0.5)`).
- Tailwind v3 probe compiled all tested `ds-*` utilities, grid columns, and
  breakpoint variants; production `npm run build` passed and the compiled
  bundle contained the token declarations, font families, and global body
  rules with 0 unresolved app custom-property references.
- `npm run lint` exited 0 with pre-existing warnings only (no findings in the
  new scripts); `npm run test:messaging` passed 28/28.

## Known limitations and next steps

- **Re-export the snapshot before relying on `tokens:check`:** the current
  `scripts/figma-tokens.export.json` was produced before the plugin reload and
  contains `source.figmaFileKey: null`. The validation now fails loudly for
  that reason. Run the updated plugin in Figma Desktop (manifest import/reimport
  required after `enablePrivatePluginApi` was added), save the JSON over the
  snapshot, then run `npm run tokens:sync && npm run tokens:check`. Do not
  hand-edit the snapshot.
- **Manual Figma export step:** Figma REST Variables access is not available on
  this plan, so future Figma token changes require the documented plugin export
  before syncing.
- **Vertical trim:** mentioned in Figma style descriptions but not exposed in
  exported style metadata and not implemented/claimed in CSS.
- **Component migration:** shared React components and broad migration of
  palette/typography classes remain future work; see
  `docs/design-system/05-step-by-step-next-actions.md`.
- **Fonts are externally hosted** via Google Fonts; offline deployments need a
  self-hosted font decision.
- **Figma Desktop plugin UI import/download** has not been exercised in this
  environment; verify it on the next manual export.

## Related documentation

- `docs/architecture/messaging-inbox-and-automation.md`
- `docs/architecture/design-token-pipeline.md`
- `docs/design-system/README.md`
- `docs/design-system/token-sync.md`
- `docs/design-system/token-audit.md`
- `DOCUMENTATION.md`


---

## Source: `handoff-2026-12-28-docs-reconciliation.md`

# Handoff — 2026-12-28 Documentation Reconciliation (after PR #4)

## Scope

Docs-only reconciliation of agent instructions and project documentation after PR #4 (`434a33e`), against the current `scripts/figma-export.json`, generated token metadata, and `src/components/ui/Button.tsx`. No source code or generated files were edited. Dated historical files `docs/design-system/token-audit.md` and `docs/work-summary-2026-12-19-to-2026-12-28.md` were left unchanged.

## What changed

- Added the agent workflow (ChatGPT / Claude / Antigravity / OpenCode roles, single-editor rule, Figma-before-code, handoff note requirement) to `AGENTS.md`.
- Updated the design-system skill and `figma-structure.md` reference to the seven Figma pages `00`–`06`, with the changelog at `docs/design-system/changelog.md`.
- Updated design-system and architecture docs for teal primary `#0097A9`, 168 variables (44 Primitives — Color + 55 Semantic — Color + 69 Dimensions), 20 text styles (11 English incl. Button/Button Large + 9 Myanmar), 4 `Button/*` effect styles, and the current export input `scripts/figma-export.json`.
- Updated `component-inventory.md` with Button's verified code status, usage, and known gaps.
- Updated `changelog.md` with the teal primary and GitLab-inspired flat Button entries.
- Deleted `docs/design-system/antigravity-task.md`.
- Updated `scripts/figma-export-plugin/README.md` to point to `scripts/figma-export.json`.

## Checks run

- `npm run tokens:check` — passed: 3 collections (44 + 55 + 69), 168 variables (164 CSS custom properties + 4 literal breakpoints), 20 text styles, snapshot hash `a92bd16e3a90`.
- `git diff --check` — passed (no whitespace errors).

## Conflicts found (reported, not silently resolved in code)

1. **Text style count:** the requested update mentioned 22 text styles, but `scripts/figma-export.json`, `src/styles/typography.css`, `src/styles/tokens.meta.js`, and `scripts/sync-figma-tokens.mjs` (`EXPECTED_TEXT_STYLE_COUNT = 20`) all contain **20** text styles: 11 English (nine scale styles + `English/Button` + `English/Button Large`) and 9 Myanmar. Documentation records 20 to match the repository source of truth. If live Figma actually has 22 styles, re-export the snapshot and update the baseline deliberately.
2. **Generated typography banner:** `src/styles/typography.css` (generated from the sync script template) still says `separately from the 161 Figma Variables`, while the actual count is 168. Left unchanged because generated files were out of scope; update the generator template and resync in a code task.
3. **Export tooling stale strings/shape:** `scripts/sync-figma-tokens.mjs` contains an error message referring to the removed old export path, and the local plugin (`scripts/figma-export-plugin/code.js` / `ui.html`) still emits the legacy schema without `effectStyles`, suggests the old default filename, and has old blue UI colors. The plugin README was updated, but the plugin/script code was not.
4. **Button implementation vs tokens/Figma:** `src/components/ui/Button.tsx` uses several CSS variable names that are not in the generated token set (`--color-surface-default`, `--color-surface-muted`, `--color-surface-strong`, `--color-text-on-primary`, `--color-action-disabled-bg`, `--color-action-disabled-text`); only some have fallbacks. It also uses `font-normal` (400) with explicit sizes rather than the generated `English/Button` (500) and `English/Button Large` text styles, and does not apply the exported `Button/*` shadow effect tokens (the current design is flat, 4px radius, with a 1px white + 3px focus-ring shadow). Recorded as known gaps in `component-inventory.md`, `03-typography.md`, and the architecture reference; verify against Figma before broader adoption.
5. **Previous changelog inaccuracies:** the earlier entry said Button was piloted only on `PaymentsPage` and claimed applied `Button/*` inset shadows. Actual PR #4 uses Button across `LoginScreen`, five pages, and eight modal dialogs, and the current flat Button does not apply the shadow tokens. Changelog updated to match the repository.
6. **Historical files remain stale by design:** `docs/design-system/token-audit.md` and `docs/work-summary-2026-12-19-to-2026-12-28.md` still mention the earlier 161-variable/18-text-style/provisional-blue snapshot and old export path. They were kept unchanged as requested.
7. **Deleted task brief was outdated:** `antigravity-task.md` referenced `design-tokens/figma-export.json`, 8px radius, applied inset shadows, 2px focus ring, and 22-ish text styling expectations; deleted per instructions.

## Next action

Review the conflicts above. If the live Figma file truly has 22 text styles, refresh `scripts/figma-export.json` and update `EXPECTED_TEXT_STYLE_COUNT` plus docs to match. Plan a separate code task to align Button token variable names/text styles and modernize the local export plugin to the compact shape with `effectStyles` and the new export path.


---

## Source: `handoff-2026-12-29-blue-token-migration.md`

# Handoff — 2026-12-29 Blue Token Migration and Button Verification

## Scope

Re-checked the repository after `origin/main` advanced to PR #5 (`2795138`, “Replace blue primary styles with design tokens”) and reset the local `fix/button-token-alignment` work on top of it. Verified the existing docs/Button/token changes, completed the one remaining primary-blue migration, and recorded the retained blue exceptions.

`docs/handoff.md` was requested but does not exist in this branch, local `main`, `origin/main`, or any other local/remote branch. The latest available handoff was `docs/handoff-2026-12-28-docs-reconciliation.md`; it predates the later 22-text-style/1-effect-style verification and is superseded by this note. Historical files `docs/design-system/token-audit.md` and `docs/work-summary-2026-12-19-to-2026-12-28.md` were left unchanged.

## What changed

- Rebased the uncommitted docs/Button/token work onto `origin/main` as commit `3d91d93` (`Align docs, tokens, and Button with latest Figma export`).
- Migrated the remaining primary-blue unread count badge in `src/components/messaging/ConversationList.tsx` from `bg-blue-600` to `bg-[var(--color-action-primary-default)]`.
- Updated `docs/design-system/changelog.md` to record the full primary-action/link/focus/badge migration and the retained informational and brand-blue roles.
- Updated `docs/design-system/token-sync.md` and `docs/README.md` to reflect the completed migration scope and this handoff.

## Kept blue/sky/indigo references and reasons

| Location | Reference | Reason |
|---|---|---|
| `src/components/ui/StatusBadge.tsx:4` | `bg-blue-100 text-blue-700` | Informational `Open` status badge; status colour must remain distinct from primary action. |
| `src/components/ui/UsageCell.tsx:31` | `bg-blue-500` | Usage progress threshold colour below 70%; informational traffic state. |
| `src/pages/MonitoringPage.tsx:97` | `bg-blue-500` | Outline server usage progress threshold below 70%; informational traffic state. |
| `src/components/modals/ServerModal.tsx:106` | `bg-blue-50 border-blue-200 text-blue-800` | Informational certificate-trust notice to the operator. |
| `src/components/messaging/FaqBulkImport.tsx:129` | `border-blue-200 bg-blue-50 text-blue-800` | Informational `localInfo` status banner. |
| `src/components/messaging/ChatPanel.tsx:410,411,413,418` | `bg-blue-50`, `text-blue-900`, `text-blue-600`, `text-blue-500`, `hover:text-blue-800` | AI conversation summary informational panel and dismiss action. |
| `src/components/messaging/ChatPanel.tsx:516` | `bg-blue-50 text-blue-800` | AI suggestion informational notice. |
| `src/components/messaging/ChatPanel.tsx:331` | `bg-sky-100 text-sky-700` | Telegram Business identity badge (third-party brand). |
| `src/components/messaging/ChatPanel.tsx:387` | `bg-sky-50 text-sky-800` | Telegram Business connection informational banner (third-party brand). |
| `src/components/messaging/ConversationList.tsx:172` | `bg-sky-500` | Telegram provider avatar brand colour. |
| `src/components/messaging/ConversationList.tsx:174` | `bg-indigo-600` | Messenger provider avatar brand colour. |
| `src/components/messaging/ConversationList.tsx:194` | `bg-sky-100 text-sky-700` | Telegram Business identity badge (third-party brand). |
| `src/components/messaging/ChannelSettingsModal.tsx:255` | `bg-sky-500` | Telegram channel icon brand colour. |

Generated `src/styles/tokens.css` still contains the primitive blue palette by design; generated files were not hand-edited.

## Checks run

- `npm run tokens:check` — passed: 3 collections, 168 variables (164 CSS custom properties + 4 literal breakpoints), 22 text styles, snapshot hash `a92bd16e3a90`.
- `npm run build` — passed (`tsc -b && vite build`), with only the existing large-chunk Vite warning.
- `npm run lint` — passed with existing warnings only (unused Telegram adapter parameters and `set-state-in-effect` warnings); no errors and no new warnings from this change.
- `npm run test:messaging` — passed, 28/28 tests.
- `git diff --check` — passed.

## Decisions / conflicts

- No `docs/handoff.md` exists; this dated handoff follows the existing dated-handoff convention.
- The prior 2026-12-28 reconciliation handoff lists older counts and open conflicts; later work in this branch resolved them and current generated metadata/docs match 22 text styles and 1 `Button/Focus` effect style.
- PR #5 had already migrated the primary blue classes in Sidebar, messaging modals/panels, Dashboard, Messages, and Plans; only the unread badge in `ConversationList.tsx` remained as a primary-blue use and was migrated here.

## Next action

Review the rebased branch and push/merge when ready. Future UI work should use the semantic teal variables for primary actions, links, focus rings, selected states, and primary badges; keep blue only for informational/status or third-party brand roles.


---

## Source: `handoff-2026-12-31-header-mobile-actions.md`

# Handoff — Header actions hidden on compact screens

Date: 2026-12-31

## Change

Updated `src/components/layout/Header.tsx` so the header action group containing search, language selection, and notifications is hidden below the documented 600px medium breakpoint. The mobile menu button and page title remain visible. This uses the existing `hidden` and `ds-medium:flex` utilities and does not change tokens.

## Checks

- `npm run tokens:check` — could not complete. The command runner reported `ERROR: SecItemCopyMatching failed -50` / `error: daemon terminated` (exit 139 on a direct generator invocation).
- `npm run build` — could not start; the command runner reported `ERROR: SecItemCopyMatching failed -50` (exit 139).
- No component or browser test was run. The repository manifest has no UI test script.

## Decisions and conflicts

- Applied the requested mobile visibility behavior to the selected action-group container.
- The repository had pre-existing edits in other files, including the general handoff and design-system documentation. They were preserved.
- No Figma frame was supplied or inspected for this small behavior change; the 600px breakpoint is documented in `docs/design-system/04-layout-and-controls.md` and implemented by the existing `ds-medium` variant.

## Next action

Retry the token drift check in a functioning command environment. If the header responsive behavior has a corresponding approved Figma annotation, compare it at compact and medium widths.

## Follow-up - New full-width header and grouped side navigation (2027-01-01)

### What changed

- Added branch `feature/new-header-side-navigation` and implemented the full-width 64px header above the sidebar/content shell.
- `src/components/layout/Header.tsx`: gradient header (`--color-action-primary-default` → provisional `#008494`), dark-background logo, desktop centered 493×40 search with `⌘K`/`Ctrl + K` hint, tablet 280×40 search without hint, phone full-width search overlay with close button, Cmd/Ctrl+K focus, route-scoped search clearing, notifications popover, header language toggle at ≥768px, phone language switcher in the account menu, `onPrimary` controls, photo/initial avatar, desktop username truncation, and account menu with localized role and Escape/outside close.
- `src/components/layout/Sidebar.tsx`: grouped Overview/Business/Service + divider + Settings navigation, Phosphor icons (`regular`/`fill`), 40px items/4px radius/8px gap/16px icons, active `action/primary/subtle` + border + darker teal text, surface background/right border, 240px desktop sidebar collapsing to 64px with try/catch localStorage persistence and title/accessible names, 32px Collapse menu footer, light-background logo and close button only in the 280px focus-trapped drawer below 1200px (Escape/overlay/navigation close, body scroll lock, focus restoration, not mounted when closed).
- `src/components/layout/UserAvatar.tsx`: photo or initial avatar; `AuthUser.photoURL` mapped in `src/services/api.ts`.
- `src/App.tsx`: header above sidebar/content, generates the page `h1` with generated Heading Small typography, keeps routes/auth/logout unchanged, and resets search/drawer state on route changes (including back navigation).
- Removed duplicate page `<h3>` titles from Customers, Subscriptions, Plans, Payments, and Access Keys.
- `src/utils/navigation.ts`: grouped nav metadata, Phosphor icon imports, search-route helper, route title helper.
- `src/i18n/typography.ts` + translation keys: literal generated-class lookup for English/Myanmar text styles, localized group labels and header/sidebar/account/role labels.
- Shared UI: `Button`/`IconButton` gained `onPrimary`; `Input` gained `variant="header"`; `LanguageSwitcher` uses generated caption typography; added `useMediaQuery`.
- Installed `@phosphor-icons/react@2.1.10`; logo SVGs in `src/assets/` are committed (owner files; not redrawn or recolored).
- Updated `.agents/skills/vpn-design-system/SKILL.md`, `docs/design-system/component-inventory.md`, `docs/design-system/changelog.md`, and `docs/design-system/04-layout-and-controls.md`.

### Decisions, conflicts, and missing inputs

- Figma file `bmaIkylfvVZOvSIjeLE3Cj`: desktop sample `172-462` was rendered/inspected. Variant nodes header `171-653`, sidebar `171-594`, nav item `171-413`, and account menu `171-664` returned HTTP 403 and were not individually opened; styling uses the detailed task specification and matched desktop sample.
- Missing asset: header right-edge leaf decoration (12% opacity, clipped, `aria-hidden`) was not present in `src/assets/` and was omitted as instructed.
- Missing token: gradient end `#008494` has no generated token; kept in one commented `HEADER_GRADIENT` constant in `Header.tsx` pending token/design decision.
- Notification data does not exist; bell has no unread dot and opens the "No notifications" / "အသိပေးချက်များ မရှိပါ" popover.
- Phone (<768px) language switching lives in the account menu; tablet and desktop keep the header language control.
- Known `Admin` role from `AuthUser` is localized in the account menu; unknown role strings remain verbatim data.

### Checks run

- `npm run tokens:check` — passed (3 collections, 171 variables, 22 text styles, snapshot hash `756b8a71063a`).
- `npm run build` — passed (`tsc -b && vite build`; existing large-chunk warning only).
- `npm run lint` — passed with 0 errors and 10 existing warnings (no new warnings from this change).
- `npm run test:messaging` — passed, 28/28 tests.
- `git diff --check` — passed.
- Temporary browser harness (removed before commit): headless Chrome at 390px, 800px, 1200px, and 1920px in English and Myanmar; 60/60 desktop checks, 45/45 responsive checks, and route-reset/role checks passed. Screenshots were captured and visually inspected at all four widths plus collapsed sidebar, desktop/tablet/phone drawer states, mobile search, account menus, and long Myanmar names. Verified header geometry/padding/gradient, search sizing/centering/shortcut/route clearing and route visibility, all nine route headings/active nav states, notification and account menu Escape/outside/close behavior, language persistence and phone language switching, avatar photo/initial fallback, sidebar collapse persistence/reload/expand, drawer focus trap/Escape/overlay/navigation close and restoration, Myanmar text-style classes and label fit, and long-name truncation without horizontal overflow.

### Next action

Review and merge the branch when ready (no push/deploy performed). Follow up with the design owner for the missing leaf decoration asset, a token for `#008494`, and verification of the variant frames that were inaccessible (403). Do not hand-edit generated token/typography files.

## Follow-up - Light/dark browser favicon (2027-01-01)

### What changed

- Updated `index.html` to replace the removed `/favicon.svg` reference with the supplied favicon folders: `/favicon_io_light/` for `prefers-color-scheme: light` and `/favicon_io_dark/` for `prefers-color-scheme: dark`.
- Linked 16×16/32×32 PNGs, ICO, and 180px apple-touch-icon for each scheme from `public/favicon_io_light/` and `public/favicon_io_dark/`. Assets are used as provided without redraw or recolor.
- Updated `.agents/skills/vpn-design-system/SKILL.md` and `docs/design-system/changelog.md`.

### Decisions and gaps

- Folder mapping follows the supplied names: light folder for light browser chrome, dark folder for dark browser chrome.
- `site.webmanifest` and `android-chrome-192x192.png` / `android-chrome-512x512.png` in each folder were left unlinked: their generated manifest icon paths are root-relative and placing the manifests under subfolders would make those paths incorrect; browser tab favicons only need the linked icon assets.

### Checks run

- `npm run tokens:check` — passed (3 collections, 171 variables, 22 text styles, snapshot hash `756b8a71063a`).
- `npm run build` — passed (`tsc -b && vite build`; existing large-chunk warning only).
- `npm run lint` — passed with 0 errors and 10 existing warnings.
- `npm run test:messaging` — passed, 28/28 tests.
- Verified built `dist/index.html` and copied favicon folders; checked all linked favicon URLs return HTTP 200 and matched the expected light/dark folders under emulated color schemes.
- `git diff --check` — passed.

### Next action

Review and merge the favicon follow-up when ready (no push/deploy performed). Keep the supplied folders and scheme-specific links intact; do not restore `/favicon.svg` or recolor/redraw the icons.

## Follow-up - Sidebar link press feedback (2027-01-01)

- Added the same pressed focus-ring box shadow used by enabled `Button` controls to sidebar `NavLink` items. The route-selected background remains intact while pressing.
- Preserved pre-existing Sidebar edits to nav label truncation and group spacing.
- `npm run tokens:check` was attempted but stopped with `SecItemCopyMatching failed -50`; no token changes were made. Build and lint were not run.
- Figma was not accessed; this reuses the established Button interaction styling without changing the visual design specification.
- Next action: retry the token check, then build/lint if the local keychain error is resolved.

## Follow-up - Mobile sidebar drawer motion (2027-01-01)

- Kept the mobile drawer mounted and added a 300ms ease-out slide with a matching backdrop fade for open and close transitions.
- Closed drawer is inert, hidden from assistive technology, and ignores pointer input. Added `motion-reduce:transition-none` for reduced-motion preferences.
- Figma was not accessed; this smooths the existing mobile drawer interaction without changing its layout or styling tokens.
- Checks could not be run in this environment because commands are failing with `SecItemCopyMatching failed -50`.
- Next action: verify mobile drawer open/close, route selection, focus return, reduced-motion, and viewport resize in browser once the local command environment works.


## Follow-up - Staff dashboard and launch documentation (2027-01-01)

Consolidated the staff feature work below from the temporary handoff notes. Earlier entries record the state at the time; the shared dashboard guide describes the current behavior. Future handoffs belong in this file.

### Project onboarding handoff

#### Scope

Reviewed the repository, project instructions, architecture and design-system documentation, frontend entry points, service wiring, deployment configuration, and tests. No application code or design files were changed.

#### Findings

- The React/TypeScript/Vite frontend uses Tailwind v3, HashRouter, Firebase Auth and Firestore. The dashboard covers customers, subscriptions, plans, payments, access keys, monitoring, messages, and settings.
- Outline provisioning and usage requests are largely made from the admin browser. Payment confirmation coordinates Firestore and Outline with a claim, provision/extend, commit, and rollback workflow.
- `vercel/` hosts public usage and authenticated messaging endpoints. Telegram and Telegram Business are implemented; Messenger and TikTok are scaffolds. `cloudflare/` is legacy.
- Clean Architecture is being adopted incrementally. Messaging/FAQ and customer workflows have layered boundaries, and the plans list is migrated. `src/services/api.ts` remains the compatibility facade for remaining legacy workflows.
- Figma is the visual authority. Generated token and typography files come from `scripts/figma-export.json` via the sync script. The UI supports English and Myanmar.

#### Checks

- `npm run tokens:check` passed, with 171 variables and 22 text styles.
- `npm run lint` passed with 10 warnings.
- `npm run test:messaging` passed, 28 tests.
- `node --test tests/*.test.mjs` passed, 22 tests.
- `npm run build` passed with a large-chunk warning.

#### Decisions and limitations

The review used checked-in documentation and code. Live Figma, Firebase, Outline and Vercel environments were not verified. Git status reported `staging...origin/staging` alongside a daemon termination message, so working-tree cleanliness could not be confidently established.

#### Next action

Route future work through the relevant specialist skills and verify the affected package. For business logic, consult the migration status in `docs/architecture/clean-architecture.md`; for UI, consult `docs/design-system/` and the approved Figma reference.

### Employee access planning handoff

#### Scope and findings

Reviewed `firestore.rules`, `src/services/api.ts`, `src/services/outline.ts`, the customer and payment screens, and the Vercel messaging authentication helper. The current Firestore allow-list grants both admins broad access. The browser handles Outline management credentials and payment confirmation. The UI currently labels signed-in users as Admin.

#### Proposed direction

Add a restricted employee role and a server-authorized new-customer provisioning workflow. Keep Outline management credentials and privileged writes on the server. Scope employee history to records they created, and expose only approved fields. Owners retain access to all activity and audit records. Decide whether employee issuance requires owner approval or can use a controlled plan entitlement before implementing payment behavior.

#### Checks and decisions

Read-only planning review. No security rules or application code changed. No live Firebase, Vercel, or Outline configuration was verified. The employee role, issuance policy, and visibility of issued keys need owner decisions.

#### Next action

Agree on approval and key-delivery rules, then implement and test authorization at both API and Firestore boundaries before granting employee access.

#### Updated requirement

Staff will verify payments for their own new customers and issue keys without owner approval. The verification method and whether staff can view issued keys remain to be confirmed. Record the verifier, time, payment reference and provisioning outcome in a server-controlled audit trail visible to owners. Restrict staff to their own onboarding records and approved plans. If verification is manual, record it as staff attestation rather than independent payment confirmation.

#### Confirmed staff workflow

- Staff receives customer funds in their own account and settles with owners later.
- Staff may renew only customers they originally created.
- Track customer payment collection separately from staff-to-owner settlement. Owners should be able to reconcile collections, amounts owed and settlement records.
- Staff can attest to receiving funds and trigger authorized provisioning or renewal for their own customers. Keep verification and provisioning records attributable to the authenticated staff UID.
- Key visibility/delivery, settlement schedule, and any commission or fees remain open decisions. No permissions have been changed.

#### User management in Settings

The owners want to create staff accounts and assign permissions from Admin Settings. Propose an owner-only Users & Permissions section with account creation, role presets, scoped permissions, enable/disable, and an audit history. Provision Firebase Auth accounts through a trusted server endpoint so the owner session stays signed in. Store role and permission assignments where staff cannot modify them. Enforce permissions and customer ownership on every backend operation and in any applicable Firestore rules. Protect against staff privilege escalation and accidental removal of the last owner. Existing owner access needs a controlled bootstrap and migration plan.

The current Settings page contains Outline server management and account information. New UI should reuse approved components and follow the Figma-before-code workflow. No user management implementation or live account creation has occurred.

### Main design synchronization

The staff feature was originally developed on `development` at `675b873`, which lacked the latest header, sidebar, branding and responsive changes. Fetched origin and fast-forwarded local `main` to `cb0ea35` (tag `1.1.0`).

Created `feature/staff-permissions-on-main` from that commit and reapplied the staff changes. Resolved the application shell, sidebar and navigation conflicts by retaining the main layout and adding the staff route and restricted navigation to it. The pre-update work remains in the Git stash named `staff permissions before updating to main` as a recovery copy.

Build, lint, token checks and staff, messaging and core tests passed. The local Node 22 installation reported Firebase engine warnings and npm reported four high-severity advisories in the main-branch dependency tree. No deployment was performed. Verify the latest design and owner/staff login in a browser against staging.

### Staff access implementation handoff

#### Changes

Added owner-only user and permission management in Settings, a restricted staff workspace, authenticated Vercel endpoints, server-side customer ownership and key provisioning, payment collection tracking, owner settlements and sales activity, and review handling for ambiguous provisioning. Added Firestore denial rules for server-managed staff collections and English/Myanmar UI copy.

#### Decisions and limitations

The existing two owners remain on the admin allow-list. Staff permissions are stored server-side. Staff collection is a manual attestation and the outstanding balance assumes full-price MMK sales without commissions. Existing owner workflows remain on the legacy browser integration and do not share staff provisioning locks. The Figma Settings and staff workspace patterns are drafts pending design approval. No production accounts, rules or deployments were changed.

#### Checks

The frontend build and token drift check passed. Staff tests passed 10/10 using in-memory fakes. Messaging tests passed 28/28 and core tests passed 22/22. Lint passed with warnings, including effect-loading warnings in the new screens. The Vite build reports the existing large-chunk warning. See `docs/architecture/staff-access.md` for deployment and staging checks.

#### Next action

Configure the Vercel service account, frontend API URL and trusted Outline TLS, then verify authorization and provisioning in staging before deploying to production. Review the draft design and decide whether commissions are needed.

### Owner login regression fix

The new staff session gate made existing owner login depend on the Vercel staff API. Owner access now checks the existing Firestore admin permission with a server read of `meta/counters`. Staff still require a verified backend session. Access errors report the relevant connection or configuration problem.

The build and lint passed before the final error-message refinement. No live Firebase login or deployment was performed. Verify owner login with the deployed Firestore rules and staff login after configuring the staff API.

### Local Staff API testing

Added `npm run dev:staff` and a loopback-only adapter for the production Staff handler. The local frontend environment now points at port 3000. Local environment files remain ignored by Git.

The local API returned 401 for an unauthenticated POST and 204 for a localhost preflight. Vite served the local API URL. Lint passed. Authenticated testing still requires a server-side Firebase service account. No live customer, payment or Outline operation was performed.

See `docs/architecture/staff-access.md` for setup. Use staging credentials for write tests.

#### Configuration correction

The service-account path was placed in the frontend environment and referenced a missing file. Moved the path to the server environment using the matching Firebase Admin SDK key. The SDK initialized successfully and the restarted endpoint rejected an invalid token with 401. A signed-in session remains to be verified in the browser.

### Staff password setup handoff

Added a public dashboard password setup page. The Staff API generates a Firebase reset code and puts it in the dashboard URL fragment. The page verifies the code and uses Firebase Authentication to set the password. Codes are removed from the address bar after success.

Local development defaults to http://localhost:5173/. Restart the Staff API after changing STAFF_SETUP_URL in vercel/.env.local. Production requires STAFF_SETUP_URL in the Vercel backend environment, set to the public dashboard base URL including any project path. Deploy both frontend and backend, then generate a fresh link in Settings → Users & Permissions.

Checks completed: staff tests, build, lint (existing warnings), and token drift check. Link generation and URL validation have offline tests. A live password change has not been performed because it requires a private one-time code and changes an account. Verify with a staging staff account. The page reuses the login layout and shared controls. A dedicated approved Figma frame was not available for comparison.

### Staff key issuance handoff

The staff account has key issuance and collection permissions. Read-only checks found that the configured Outline endpoint uses a self-signed certificate without a hostname SAN. The local Staff API rejected it with DEPTH_ZERO_SELF_SIGNED_CERT. One existing sale is marked needs_review and its customer is locked.

Added per-server SHA-256 certificate pinning and a read-only TLS/server-info preflight before recording new sales. A verified fingerprint must be obtained from the server over trusted SSH. Configure STAFF_OUTLINE_CERT_SHA256 in the server environment as documented in architecture/staff-access.md. The local API was restarted. No live sale, lock, payment or key was changed during diagnosis.

Staff tests pass. A local HTTPS test accepted the correct pin and rejected a wrong pin before any HTTP request reached the server. Live issuance remains unverified until the trusted fingerprint is configured. The existing locked sale needs one-time reconciliation against Outline and the payment record. Successful subsequent sales require no owner approval.

The verified fingerprint was configured in the ignored local server environment for server 1. The read-only live GET /server succeeded with pin verification. Corrected the preflight endpoint to /server. Restarted the local Staff API. No live key or payment was created.

### Staff shared dashboard handoff

Replaced the separate staff workspace with the shared dashboard shell and sidebar. Staff see account-scoped Customers, Subscriptions, Payments and Access Keys according to the existing permission settings. Owner-only pages remain unavailable to staff.

The Staff API projects owned records and validates current permissions and ownership on edits. Customer edits update name and phone. Payment edits update method and reference, preserving the recorded amount, plan and status. Key edits update the Outline name and data limit. Staff subscriptions are read-only, with renewals initiated from Customers. Usage is shown when the Outline server is reachable.

Build, lint, token checks and staff tests were run. Ownership and payment correction tests use in-memory data. A live read-only projection succeeded, but the current database has no customer documents linked to the enabled staff account. Historical sales whose underlying customer/payment documents were removed cannot appear in the shared lists. No live customer, payment or key was changed during verification.

Restart the local Staff API to load the new handlers. Sign in with the staff account to verify the shared pages. Deploy both frontend and backend for production.

### Staff dashboard documentation handoff

Added [the staff dashboard guide](staff-dashboard-guide.md) and linked it from the architecture index. It explains the shared UI, authorization, ownership, provisioning, payment corrections and settlements. The launch checklist covers production configuration, staging tests, deployment and rollback.

Checked the guide against the current routes, Staff API, Firestore rules and deployment workflow. `git diff --check` reported no whitespace issues. No application code or production settings were changed for this documentation task.

Next action is to review the checklist and resolve the listed launch decisions before merging into main.

## Follow-up - Delete staff login and remove review table (2027-01-01)

- Added an owner-only Delete staff action with confirmation. It disables staff access, deletes the Firebase Auth login and retains a staff identity record for ownership and accounting. Customers, keys, sales, payments and settlements are preserved.
- Deleted staff with an outstanding balance remain visible in Settings for settlement. A failed Auth deletion leaves access disabled and can be retried.
- Removed the Provisioning requiring review table and its dialog from Settings. The owner-only review and voidSale API actions and provisioning locks remain available for exceptional reconciliation.
- Build and token checks passed. Staff tests passed 20/20, including deletion preservation, permission denial and retry. Lint passed with existing warnings. No live account was deleted.
- Next action: verify deletion with a staging staff account and confirm its customers, keys and outstanding balance remain intact before production deployment.

## Follow-up - Part 5 Payments: `confirmPayment` 3-step saga (2027-01-01)

- **Branch:** `feature/staff-permissions-on-main` (kept on this branch per user request, after `ef71470`).
- **What changed:**
  - `src/domain/payments/entities.ts`: `ClaimedPayment`, `ConfirmPaymentContext`, `ConfirmPaymentResult`, `PaymentDomainError`, and constants (`PAYMENT_STALE_CLAIM_MS`, `DAY_MS`, `BYTES_PER_GB`).
  - `src/domain/payments/rules.ts`: pure `parsePaymentId`, `isStalePaymentClaim`, `computePlanBytes`, `buildOutlineKeyName`, `computeSubscriptionDates`.
  - `src/application/payments/ports.ts`: `ConfirmPaymentPersistencePort`, `ConfirmPaymentOutlinePort`, `ConfirmPaymentOutlineClient`, `ConfirmPaymentCommitInput`, `ConfirmPaymentUseCase`.
  - `src/application/payments/useCases.ts`: `createConfirmPaymentUseCase` preserving the exact 3-step saga order (claim → gather & Outline → atomic batch commit) and rollback (`releaseClaim`, `deleteKey`, `invalidateCache`, rethrow).
  - `src/infrastructure/firebase/paymentRepository.ts`: `createFirestoreConfirmPaymentPersistence` adapter.
  - `src/services/api.ts`: mapped `PaymentDomainError` in `translate`, composed and exported `confirmPayment`, delegated `api.confirmPayment` to it.
  - `src/pages/PaymentsPage.tsx`: switched owner confirmation call from `api.confirmPayment` to `confirmPayment` (staff view/mode untouched).
  - `tests/payments-confirm.test.mjs`: 10 offline unit tests covering domain rules, new-key order, renewal extension + token retention, unlimited renewal limit removal, concurrent-claim 409, post-create rollback, and unlinked subscription 409.
  - `docs/architecture/clean-architecture.md`: marked Part 5 `Partial (confirmPayment migrated)` and recorded the new staff feature direct-infrastructure imports as temporary exception #7.
- **Checks run:** `node --test tests/*.test.mjs`, `npm run test:staff`, `npm run test:messaging`, `npm run build`, `npm run lint` (results reported in completion response).
- **Next action:** Review and commit Part 5 `confirmPayment`; remaining Payments methods (`getPayments`, `updatePayment`, `deletePayment`) can migrate in the next small slice, or continue to Part 6 (Access Keys & Outline).

## Follow-up - Part 6 Access Keys & Outline integration (2027-01-01)

- **Branch:** `feature/staff-permissions-on-main`.
- **What changed:**
  - `src/domain/accessKeys/entities.ts`: `BYTES_PER_GB`, `AccessKeyRecord`, `AccessKeyServer`, `AccessKeyListItem`, `UpdateKeyInput`, `ValidatedUpdateKeyData`, `AccessKeyDomainError`.
  - `src/domain/accessKeys/rules.ts`: pure `parseAccessKeyId`, `validateUpdateKeyInput`, `sortAccessKeysByIdDesc`, `isOutlineNotFoundError`.
  - `src/application/accessKeys/ports.ts`: `AccessKeyOutlineClient`, `AccessKeyOutlinePort`, `AccessKeyRepository`, and 5 use-case types.
  - `src/application/accessKeys/useCases.ts`: `createListKeysUseCase`, `createEnsureUsageLinkUseCase`, `createUpdateKeyUseCase`, `createDeleteKeyUseCase`, `createRevokeKeyUseCase` (preserves Outline-first delete/revoke and 404-ignore semantics).
  - `src/infrastructure/firebase/accessKeyRepository.ts`: `createFirestoreAccessKeyRepository`.
  - `src/services/api.ts`: mapped `AccessKeyDomainError` in `translate`, wired and exported all 5 use cases, delegated `api.getKeys`/`ensureUsageLink`/`updateKey`/`deleteKey`/`revokeKey`, removed unused `GB` import.
  - `src/pages/AccessKeysPage.tsx` & `src/components/modals/EditKeyModal.tsx`: switched owner calls to composed exports (staff mode untouched).
  - `tests/access-keys.test.mjs`: 6 offline unit tests covering domain rules, descending sort, token creation & revoked guard, update rename + baseline limit, delete 404 tolerance, and revoke ordering/failure abort.
- **Checks run:** `node --test tests/*.test.mjs` (**38/38 passed**), `npm run build` (**passed**), `npm run lint` (**0 errors**, 11 existing warnings).
- **Next action:** Commit Parts 5–6 on `feature/staff-permissions-on-main`, then proceed to **Part 7** (Monitoring & Settings).

## Follow-up - Part 7 Monitoring & Settings (2027-01-01)

- **Branch:** `feature/staff-permissions-on-main`.
- **What changed:**
  - `src/domain/servers/entities.ts`: `CreateServerInput`, `ValidatedCreateServerData`, `UpdateServerInput`, `ServerPatch`, `CreatedServerResult`, `ServerMonitoringRow`, `ServerMonitoringSummary`, `SettingsSummary`, `ServerDomainError`.
  - `src/domain/servers/rules.ts`: pure `cleanServerApiUrl`, `isValidServerApiUrl`, `serverHostOf`, `parseOptionalServerNumber`, `validateCreateServerInput`, `validateUpdateServerInput`, `buildServerMonitoringSummary`.
  - `src/application/servers/ports.ts`: `ServerConnectivityPort`, `ServerRepository`, and 5 use-case types.
  - `src/application/servers/useCases.ts`: `createGetServersUseCase`, `createCreateServerUseCase`, `createUpdateServerUseCase`, `createGetServerMonitoringUseCase`, `createGetSettingsUseCase`.
  - `src/infrastructure/firebase/serverRepository.ts`: `createFirestoreServerRepository`.
  - `src/services/api.ts`: mapped `ServerDomainError` in `translate`, wired and exported `listServers`, `createServer`, `updateServer`, `getServerMonitoring`, `getSettings`, delegated `api.*`, removed dead `parseOptionalNumber` and unused `outline` imports.
  - Updated callers: `SettingsPage.tsx`, `ServerModal.tsx`, `MonitoringPage.tsx`, `CustomerModal.tsx`, `DashboardPage.tsx`.
  - `tests/servers-monitoring.test.mjs`: 5 offline unit tests covering validation, connectivity check before create/update, 404/empty-patch guards, monitoring status aggregation, and settings summary.
- **Checks run:** `node --test tests/*.test.mjs` (**43/43 passed**), `npm run build` (**passed**), `npm run lint` (**0 errors**, 11 existing warnings).
- **Next action:** Commit Parts 5–7 on `feature/staff-permissions-on-main`, then run **Part 8** (audit Messaging/FAQ architecture) or **Part 9** (final audit).

## Follow-up - Part 8 Messaging/FAQ Architecture Audit (2027-01-01)

- **Scope:** Audit-only; no `src/` or `vercel/` source changes made.
- **Findings:**
  - Frontend **Domain** (`src/domain/faq/`, `src/domain/messaging/`): **Clean** — zero framework/infrastructure imports.
  - Backend **Domain / Application / Infrastructure** (`vercel/lib/messaging/{domain,application,infrastructure}/`): **Clean** — proper inward dependencies; `ai.js`/`automation.js` remain intentional compatibility facades.
  - Frontend **Application** (`src/application/faq/errors.ts:4`): **Minor violation (existing exception #1)** — imports `translate, type Language` from `../../i18n/translations.ts`.
  - Frontend **Presentation** (`ChannelSettingsModal.tsx`, `ChatPanel.tsx`, `MessagesPage.tsx`): **Minor coupling (existing exception #2)** — calls `messagingApi` directly via `src/services/messaging.ts` (`connectTelegram`, `disconnectProvider`, `refreshBusinessConnections`, `suggestReply`, `summarizeConversation`, `getChannels`, `sendMessage`) rather than wrapped use-case functions.
- **Checks run:** `npm run test:messaging`: **28/28 passed**.
- **Next action:** Proceed to **Part 9 — Final architecture audit and migration handoff**.

## Follow-up - Part 9 Final Clean Architecture Audit & Migration Handoff (2027-01-01)

- **Branch:** `feature/staff-permissions-on-main` (base `ef71470`, Parts 5–7 uncommitted in working tree).
- **Completed Parts on this branch:**
  - Part 0, 0.5, 1, 2 (`listPlans`), 3 (`customers`), 5 (`confirmPayment` 3-step saga), 6 (`accessKeys` & Outline), 7 (`servers`, `settings`, `monitoring`), 8 (Messaging/FAQ audit), 9 (final audit).
  - **Note on Part 4:** `refactor/plans-subscriptions` (`50d6348`) is complete on its own branch and not yet merged into `main` or `feature/staff-permissions-on-main`.
- **Verified checks:**
  - `npm run tokens:check`: **Passed** (171 variables, 22 text styles, snapshot `756b8a71063a`).
  - `node --test tests/*.test.mjs`: **43/43 passed**.
  - `npm run test:staff`: **20/20 passed**.
  - `npm run test:messaging`: **28/28 passed**.
  - `npm run build` & `npm run lint`: **Passed** in Part 7 (no source changes in Parts 8–9).
- **Remaining legacy / documented exceptions:**
  1. `src/application/faq/errors.ts:4` → `../../i18n/translations.ts` (minor Application → i18n import).
  2. `ChannelSettingsModal.tsx`, `ChatPanel.tsx`, `MessagesPage.tsx` → `messagingApi` (intentional compatibility facade access).
  3. Unmerged **Part 4** (`createPlan`/`updatePlan`/`deletePlan`, `listSubscriptions`/`updateSubscription`/`deleteSubscription`) on `origin/refactor/plans-subscriptions`.
  4. Remaining legacy methods in `src/services/api.ts`: `getPayments`, `updatePayment`, `deletePayment`, `getDashboard`, `getOutlineKeys`, `login`/`logout`/`subscribeAuth`.
  5. `src/pages/CustomerUsagePage.tsx`: direct `fetch()` to `/usage/:token`.
  6. Staff feature direct imports (`src/pages/staff/*`, `src/pages/*Page.tsx`, `src/components/modals/Edit*Modal.tsx` → `src/infrastructure/{http,firebase}/`).
- **Recommended next steps:**
  1. Review and commit Parts 5–9 on `feature/staff-permissions-on-main`.
  2. Merge/cherry-pick `origin/refactor/plans-subscriptions` (Part 4) and resolve the small overlap in `SubscriptionsPage.tsx` and docs.
  3. When ready, migrate the small remaining slices (`getPayments`/`updatePayment`/`deletePayment`, `getOutlineKeys`, `getDashboard`, `CustomerUsagePage` fetch) and wrap staff HTTP calls behind presentation hooks/use cases.

## Follow-up - Staff Frontend Composition Root Cleanup (2027-01-01)

- Added `src/services/staff.ts` as the single frontend composition root for Staff operations (re-exporting `staffClient`, `staffDashboardClient`, and `passwordSetup`).
- Updated all 11 Presentation callers (`StaffCustomerFlow`, `UsersPermissions`, `StaffSetupPage`, `AccessKeysPage`, `CustomersPage`, `DashboardPage`, `PaymentsPage`, `SubscriptionsPage`, `EditCustomerModal`, `EditKeyModal`, `EditPaymentModal`) to import from `services/staff` instead of `infrastructure/` directly.
- Confirmed zero remaining `infrastructure/` imports across `src/pages/` and `src/components/`.
- Updated exception #7 in `docs/architecture/clean-architecture.md`. No backend, UI, or behavior changes.
- Checks run: `npm run build`, `npm run lint`, and `npm run test:staff` (results reported in completion message).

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

## Staff API dependency startup fix

- Added a scoped `jwks-rsa` override for `jose` 5 and regenerated the Vercel lockfile with npm. Documented the reason and verification command in `docs/architecture/staff-access.md`. Authentication and permissions are unchanged.
- `npm ci --prefix vercel` passed; `npm ls --prefix vercel firebase-admin jwks-rsa jose` resolves 14.7.0 → 4.1.0 → 5.10.0. Staff tests passed 20/20, messaging tests 28/28, build and Staff API module import passed.
- Local checks used Node 22.20.0; Firebase packages request Node 24.12 or later. The build warned about bundle size. The backend audit reported zero vulnerabilities; the unchanged root dependency install reported four high severity vulnerabilities.
- Next: review and commit the change, then verify startup and authentication on Vercel using a supported Node runtime.

## Follow-up - Use supplied logo assets on public screens (2027-01-01)

- Updated the Login and Customer Usage headers to use the supplied light-background, icon-only SVG from `src/assets`, replacing the generic Wi-Fi icon. The logo sits on each screen's white card, so the light-background variant applies.
- Checks: `npm run tokens:check` was attempted but stopped with `SecItemCopyMatching failed -50` before reporting token status. Build and lint are pending.
- Next action: run build and lint when the local keychain issue no longer prevents project scripts from starting.

## Follow-up - Subscriptions shared-table rollout (2027-01-02)

### What changed

- Started task branch `ui/subscriptions-table-rollout` from the current `feat/customers-table-controls` checkout, preserving all pre-existing uncommitted changes. Nothing was pushed.
- Replaced the legacy Subscriptions table with the existing shared `Table`, `TableToolbar`, `FilterPanel`, and `Pagination` components.
- Added full, medium, and phone layouts for subscription ID, customer, plan, start/expiry dates, status, and actions. The phone list reuses `CustomerListItem`; admin Edit/Delete actions are in the shared phone action menu. Existing staff action hiding, edit modal, delete confirmation, disabled deleting state, and data source remain unchanged.
- Added subscription-field search, dynamic status/plan filters based only on the loaded list, expiry latest/soonest and customer A–Z sorting, and 10-row pagination. Added all new interface labels in English and Myanmar; no additional data queries or bulk actions.
- Added pure subscription table query rules and focused tests; updated the component inventory and design-system changelog.
- The requested `docs/table-rollout-prompt.md` and referenced `docs/table-prompt.md` were absent; used the supplied attachment and existing component implementations. Figma search did not identify the table assets in the associated libraries, so visual parity is not claimed.

### Checks run

- `npm run tokens:check` - passed.
- `npm run build` - passed; existing large-chunk warning.
- `npm run lint` - passed with existing warnings.
- `node --test tests/*.test.mjs`, `npm run test:staff`, and `npm run test:messaging` - passed.
- Manual viewport checks at 390/800/1200/1920px and interactive verification as admin/staff were not run; no authenticated browser fixture was available in this task.

### Next action

For the next rollout page, first list its data-specific columns, actions, filters, and sort options and wait for user approval. Do not include the separate Part 1 phone-margin change unless requested.

## Follow-up - Payments shared-table rollout (2027-01-02)

### What changed

- Replaced `PaymentsPage`'s legacy-only table rendering with the shared responsive `Table`, `TableToolbar`, `FilterPanel`, and `Pagination`.
- Added full, medium, and phone layouts for the approved payment fields. Search covers payment ID, customer, plan, type, amount, method, date, and display status; dynamic filters use loaded status/method/type values; sorting defaults to descending payment ID with date-newest and amount-highest alternatives; page size remains 10.
- Kept owner pending-payment Confirm, Edit, and Delete actions and staff Edit-only permission behavior (`collectPayments`) unchanged. Preserved the existing `confirmPayment`/key-delivery flow, edit modal, delete confirmation, loading states, and data source.
- Added payment table query rules and offline tests in `src/domain/payments/tableRules.ts` and `tests/payments-table.test.mjs`; wired Payments' toolbar search through `src/App.tsx`; added English/Myanmar labels. Updated the component inventory and design-system changelog.
- Figma search did not identify matching table components in the associated libraries. Existing code components were reused; no Figma parity claim is made.

### Checks run

- `npm run tokens:check` - passed before UI implementation.
- `npm run build` - passed; existing large-chunk warning.
- `npm run lint` - passed with existing warnings only.
- `node --test tests/*.test.mjs` - 65/65 passed on final run. The first run exposed an incorrect test expectation about clamped pagination; the expectation was corrected to match the existing pagination contract.
- `npm run test:staff` - 20/20 passed.
- `npm run test:messaging` - 28/28 passed.
- `git diff --check` - passed.

### Known gaps and next action

- No manual viewport or authenticated admin/staff browser checks were run; no suitable authenticated browser fixture was available.
- Continue the table rollout on the next page only after presenting its columns, actions, filters, and sorts for approval. Do not include the separate Part 1 phone-margin change unless requested.

## Follow-up - Access Keys shared-table rollout (2027-01-02)

### What changed

- Replaced the legacy Access Keys table with the shared responsive `Table`, `TableToolbar`, `FilterPanel`, and `Pagination`; the phone layout uses `CustomerListItem` and `PhoneActionMenu`.
- Implemented the approved key fields and responsive presentation, dynamic loaded status/server filters, search across non-secret key data (excluding access URLs and public tokens), descending-ID/customer/usage sorting, and 10-row pagination.
- Preserved owner/staff data sources and permissions, access-link copy, public usage-link generation/copy, staff edit, owner-only revoke/delete, confirmation, and existing edit modal.
- Added pure query rules and focused tests in `src/domain/accessKeys/tableRules.ts` and `tests/access-keys-table.test.mjs`; wired Access Keys header search in `src/App.tsx`; added English/Myanmar labels and updated the component inventory/design-system changelog.
- Figma search did not identify matching table components in the linked design libraries. Existing code components were reused; no Figma parity claim is made.

### Checks run

- `npm run tokens:check` - passed.
- `npm run build` - passed; existing large-chunk warning.
- `npm run lint` - passed with existing warnings only.
- `node --test tests/*.test.mjs` - 69/69 passed.
- `npm run test:staff` - 20/20 passed.
- `git diff --check` - passed.

### Known gaps and next action

- No manual viewport or authenticated owner/staff browser checks were run; no suitable authenticated browser fixture was available.
- Stop after this page rollout and wait for the next page request.
