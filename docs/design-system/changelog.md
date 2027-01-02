# Design System Changelog

Record only approved changes. Use ISO dates (`YYYY-MM-DD`).

**Current status:** Approved changes are recorded below. Foundations and component work still in review are tracked in `05-step-by-step-next-actions.md` and `component-inventory.md`.

## 2027-01-02 — Access Keys page adopts the shared responsive table

- **Status:** Implemented per user-approved rollout
- **Reason:** Bring Access Keys into the shared responsive table pattern while preserving owner/staff data access and existing key-management actions.
- **Code changes:** `AccessKeysPage` now uses the shared `Table`, `TableToolbar`, `FilterPanel`, `Pagination`, `CustomerListItem`, and `PhoneActionMenu`; adds full, medium, and phone layouts, loaded status/server filters, search over non-secret key fields, descending-ID/customer/usage sorts, and 10-row pagination. Owner-only revoke/delete and staff edit/access rules remain unchanged, as do access-link copying, usage-link generation/copying, and the existing data source. Added bilingual labels and focused query-rule tests; no additional queries, row selection, or bulk actions.
- **Affected screens/components:** Access Keys, shared compact list item and phone action menu, Access Keys route search wiring.
- **Verification:** `npm run tokens:check`, `npm run build`, `npm run lint`, `node --test tests/*.test.mjs` (69/69), `npm run test:staff` (20/20), and `git diff --check` passed. Build retains the existing large-chunk warning; lint retains existing warnings. Figma search did not identify matching table assets in the linked design libraries; no Figma spec or visual-parity claim was made.
- **Migration notes:** Keep key link URLs and public usage tokens excluded from search. Preserve the existing owner/staff data sources, permissions, and link-generation, edit, revoke, and delete flows.

## 2027-01-02 — Payments page adopts the shared responsive table

- **Status:** Implemented per user-approved rollout
- **Reason:** Bring payments into the shared responsive table pattern while preserving its data source, permission-specific actions, and confirmation/provisioning workflow.
- **Code changes:** `PaymentsPage` now uses the shared `Table`, `TableToolbar`, `FilterPanel`, and `Pagination`; searches the payment fields, filters by actual loaded status/method/type values, sorts by descending payment ID (default), latest date, or highest amount, and paginates 10 rows. Full, medium, and phone layouts preserve the existing payment fields. Admin Confirm/Edit/Delete and staff Edit permission behavior are unchanged; confirmation still opens `KeyDeliveryModal`. Added bilingual labels and focused pure table-query tests. No extra data queries, selection, or bulk actions.
- **Affected screens/components:** Payments; shared compact list item; phone action menu; Payments route search wiring.
- **Verification:** `npm run tokens:check`, `npm run build`, `npm run lint`, `node --test tests/*.test.mjs` (65/65), `npm run test:staff` (20/20), `npm run test:messaging` (28/28), and `git diff --check` passed. Build retains the existing large-chunk warning; lint retains existing warnings. Figma search did not identify matching table assets in the linked design libraries; no Figma spec or visual-parity claim was made.
- **Migration notes:** Keep payment-specific filters, sort options, and permission-gated actions scoped to Payments; preserve the existing API ordering and all confirm/edit/delete flows.

## 2027-01-02 — Subscriptions page adopts the shared responsive table

- **Status:** Implemented per user-approved rollout
- **Reason:** Bring subscriptions into the shared responsive table pattern without changing its data source, staff access, or edit/delete behavior.
- **Code changes:** `SubscriptionsPage` now uses the shared `Table`, `TableToolbar`, `FilterPanel`, and `Pagination`; searches subscription fields, filters by actual loaded status/plan values, sorts by expiry or customer, and paginates 10 rows. The compact layout reuses `CustomerListItem` with subscription-specific period details and a shared phone action menu. Existing staff action hiding, confirmation, edit modal, and delete handling are preserved. Added bilingual labels for the new controls.
- **Affected screens/components:** Subscriptions; shared compact list item; phone action menu.
- **Verification:** `npm run tokens:check`, build, lint, core tests, staff tests, and messaging tests passed. Lint retains existing warnings. Figma search did not identify the table components in the linked design libraries; no new Figma spec or visual-parity claim was made.
- **Migration notes:** Keep subscription-specific columns, filters, sort options, and row actions in the page/domain configuration; do not add subscription data queries or row selection.

## 2027-01-01 — Browser favicon uses provided light and dark assets

- **Status:** Implemented per project request
- **Reason:** Show the provided DND favicon in the browser tab and follow the user's light/dark color scheme instead of the removed `/favicon.svg`.
- **Code/design-system changes:** Updated `index.html` to link `public/favicon_io_light/` 16×16 and 32×32 PNG, ICO, and 180px apple-touch-icon assets with `media="(prefers-color-scheme: light)"` and matching `public/favicon_io_dark/` assets with `media="(prefers-color-scheme: dark)"`. Removed the old `/favicon.svg` reference (the file was already deleted in the working tree). Added the supplied favicon folders without redrawing or recoloring them; `site.webmanifest` and the android-chrome files remain unlinked because browser tab icons do not need them.
- **Affected files:** `index.html`, `public/favicon_io_light/`, `public/favicon_io_dark/`, `.agents/skills/vpn-design-system/SKILL.md`, `docs/design-system/changelog.md`, `docs/handoff.md`.
- **Verification:** `npm run tokens:check`, `npm run build`, `npm run lint`, `npm run test:messaging`, and `git diff --check` passed; built output contains both favicon folders and the light/dark references. Browser verification confirmed all linked icon files serve with HTTP 200 and that light/dark media queries select the corresponding folder.
- **Migration notes:** Keep the supplied light/dark favicon folders and scheme-specific links when editing `index.html`; do not restore `/favicon.svg` or recolor/redraw the provided assets.

## 2027-01-01 — New full-width header and grouped side navigation

- **Status:** Implemented per explicit project request
- **Reason:** Replace the old dark 80px shell/sidebar with the approved full-width gradient header, centered responsive search, account menu, and grouped desktop sidebar/drawer for the VPN Admin dashboard.
- **Figma/design source:** Figma file `bmaIkylfvVZOvSIjeLE3Cj`. Desktop sample `172-462` was rendered and inspected; header variants `171-653`, sidebar `171-594`, nav item `171-413`, and account menu `171-664` returned HTTP 403 when opened individually, so implementation follows the detailed task specification and inspected sample. Missing asset: header right-edge leaf decoration (12% opacity, clipped, `aria-hidden`) was not present in `src/assets/` and was omitted. Missing token: gradient end color `#008494` has no generated token, so it is kept once in the commented `HEADER_GRADIENT` constant in `src/components/layout/Header.tsx` pending a token.
- **Code/design-system changes:** Added `src/components/layout/Header.tsx` with full-width 64px sticky header (12px vertical padding; 16px side padding below 1200px, 24px at 1200px+), vertical primary-default → `#008494` gradient, dark-background logo asset, centered search (max 493×40 with `⌘K`/`Ctrl + K` hint at 1200px+, 280×40 without hint at 768–1199px, full-width mobile field with close button below 768px), `Cmd/Ctrl+K` focus, route-scoped search clearing, bell with "No notifications" status popover, header language toggle at ≥768px, phone language switcher inside the account menu, photo/initial `UserAvatar`, desktop username with 120px truncation, and account menu with localized role, Escape/outside close. Added `src/components/layout/UserAvatar.tsx`; added optional `AuthUser.photoURL` mapping in `src/services/api.ts`. Rebuilt `src/components/layout/Sidebar.tsx` with grouped Overview/Business/Service + divider + Settings navigation, 40px items, 4px radius, 8px gap, 16px Phosphor icons (`regular`/`fill` states), active `action/primary/subtle` + `border/default` + darker teal text, surface background/right border, 240px desktop width, 64px collapsed width persisted in `localStorage` inside try/catch with tooltip/accessible names, 32px Collapse menu footer, and 280px portaled focus-trapped drawer below 1200px with light-background logo, focus restoration, body scroll lock, and Escape/overlay/navigation close. Added grouped Phosphor navigation metadata and search-route helpers in `src/utils/navigation.ts`; updated `src/App.tsx` shell to place the header above sidebar/content, derive the page `h1` with generated Heading Small text style, and reset route-scoped search/drawer state on route changes. Removed duplicate page `<h3>` titles from Customers, Subscriptions, Plans, Payments, and Access Keys. Added `src/i18n/typography.ts` using a literal class map so Tailwind emits all generated English/Myanmar text styles; added English/Myanmar translation keys for new labels/groups/roles. Extended shared `Button`/`IconButton` with the `onPrimary` variant, shared `Input` with `variant="header"` and header field classes, and `LanguageSwitcher` with generated caption typography. Installed `@phosphor-icons/react@2.1.10`.
- **Affected components/screens:** `Header`, `Sidebar`, `UserAvatar`, `App` shell/page headings, `Button`/`IconButton`/`Input` shared styles, `LanguageSwitcher`, navigation utilities, translations/typography helper, `AuthUser` photo mapping, Customers/Subscriptions/Plans/Payments/AccessKeys page headings, and new logo assets in `src/assets/`.
- **Verification:** `npm run tokens:check` passed (171 variables, 22 text styles, snapshot hash `756b8a71063a`); `npm run build` passed (existing large-chunk warning only); `npm run lint` passed with 0 errors and 10 existing warnings; `npm run test:messaging` passed 28/28; `git diff --check` passed. Browser verification in headless Chrome at 390px, 800px, 1200px, and 1920px in English and Myanmar: desktop suite 60/60 checks and responsive suite 45/45 checks passed, plus route-reset/role checks; visually inspected captured screenshots at all four widths, collapsed sidebar, drawer, mobile search, account menu, and long Myanmar names. Verified header geometry/padding/gradient, search sizes/centering/shortcut/clear-on-route-change/no-search routes, route headings and active nav for all nine routes, notification and account menu behavior, language persistence, photo/initial avatar, collapse persistence/reload/expand, tablet drawer and mobile drawer focus trap/close paths, mobile search open/close/restore focus, phone account-menu language switching, Myanmar heading/nav/group typography and label fit, and long-name truncation without header overflow.
- **Migration notes:** Use `typographyClass(language, role)` instead of building `text-ds-*` class names dynamically. Use `Button`/`IconButton` `variant="onPrimary"` over the header gradient and shared `Input variant="header"` for header search. Keep missing leaf decoration omitted and `#008494` isolated in the commented header constant until the asset/token exists; do not hand-edit generated token files.

## 2026-12-31 — Remaining modals migrated to shared Modal

- **Status:** Implemented per project request
- **Reason:** Continue the approved shared-modal rollout across the remaining non-messaging dialogs now that the `Modal` foundation and `EditKeyModal` pilot are in place.
- **Figma/design source:** Same as the `Modal` entry below. Figma node `154-557` was not opened; the 400/600/800px specification vs generated 448/512/672/768px `size/container/modal/*` token conflict remains unresolved. `Modal` continues to use the task-specified widths without editing generated token files.
- **Code changes:** Migrated `CustomerModal`, `EditCustomerModal`, `EditPaymentModal`, `EditSubscriptionModal`, `ServerModal`, `PlanModal`, and `KeyDeliveryModal` to `src/components/ui/Modal.tsx`. Removed each file's duplicated overlay/panel/header/close markup and local focus/scroll handling; all now inherit the shared dialog semantics, Escape/close behavior, focus trap/restoration, background scroll lock, busy handling, body-only scrolling, and bottom-sheet layout. Form modals link footer submit buttons to body `<form>` elements via `useId()` + `form`; validation, submit, loading, error handling, and success callbacks are unchanged. Key delivery keeps its copy controls and now uses the shared footer with a secondary Close button. Body helper text uses the Modal body typography instead of per-file text classes; field grids use `gap-ds-3`; `ServerModal` retains its certificate-trust callout. Messaging modals (`QuickRepliesModal`, `AutomationSettingsModal`, `ChannelSettingsModal`) and `MessagesPage` were intentionally not migrated.
- **Affected components/screens:** `CustomerModal`, `EditCustomerModal`, `EditPaymentModal`, `EditSubscriptionModal`, `ServerModal`, `PlanModal`, `KeyDeliveryModal`.
- **Verification:** `npx tsc -b`, `npm run tokens:check`, `npm run build`, `npm run lint` (0 errors, existing warnings only), `npm run test:messaging` (28/28), and `git diff --check` passed after the migrations. Each modal was committed separately on `refactor/shared-modal`.
- **Migration notes:** Messaging modals remain on their existing shells for a future separate migration. Continue using the shared `Modal` for any new dialog.

## 2026-12-31 — Shared Modal component and EditKeyModal migration

- **Status:** In implementation — owner approval pending for migrating the remaining modals
- **Reason:** Add one shared accessible dialog shell matching the Modal specification and migrate `EditKeyModal` as the first pilot.
- **Figma/design source:** Figma `04 — Components` component set `Modal` (`node-id=154-557`) could not be opened in this task; implementation uses the values supplied in the task specification. **Conflict to resolve:** the specification lists max widths `sm` 400px, `md` 600px, `lg` 800px, while the generated `size/container/modal/*` tokens currently hold 448/512/672/768px and there is no 800px token. `Modal` uses the task-supplied widths pending an owner/design-token decision; no generated token files were edited.
- **Code changes:** Added `src/components/ui/Modal.tsx` with `open`, `onClose`, `title`, `size` (`sm` / `md` default / `lg`), `children`, optional `footer`, and optional `busy`. Portals a dialog to `document.body` with `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`; uses `--color-background-overlay`, `--color-background-surface`, `--color-background-surface-muted`, `--color-border-default`, `--color-text-primary`, and `--color-text-secondary`; 1px panel border, 8px radius, no shadow; muted header with bottom border, 16px padding/gap, and app-language Title Small; shared tertiary `IconButton` close with translated label; 16px body padding, Body Small plain text, and body-only scrolling; optional 16px-padded, 8px-gap right-aligned footer with no divider. Below 600px every size is a full-width bottom sheet with top corners only. Panel height caps at `100dvh` (mobile) or viewport minus overlay padding at 600px+, bottom safe-area padding uses `env(safe-area-inset-bottom)`, background scroll is locked, focus moves into the dialog, stays trapped, and restores on close, Escape and close call `onClose`, overlay clicks do not close, and `busy` blocks Escape and close. Migrated `src/components/modals/EditKeyModal.tsx` to `Modal` with a linked footer submit button (`form` attribute); validation, submit, loading, and error behavior are unchanged.
- **Affected components/screens:** `Modal`; `EditKeyModal`.
- **Verification:** `npm run tokens:check`, `npm run build`, `npm run lint` (0 errors, existing warnings only), `npm run test:messaging` (28/28). Browser harness checks in headless Chrome 159 at 390px, 800px, and 1920px in English and Myanmar confirmed visual tokens/typography, all three sizes, bottom-sheet geometry, long-content body-only scroll at a 500px viewport, keyboard tab trap/wrap, form submission via a linked footer button, native Select key passthrough, overlay non-dismissal, busy blocking Escape/close, background scroll lock, focus restoration, and EditKeyModal rendering in both languages; temporary harness removed after checks.
- **Migration notes:** Always use the shared `Modal` for dialogs; do not rebuild overlay/panel/header/footer shells or duplicate focus/scroll/Escape logic. Keep footer actions secondary first and primary last, and link a footer submit button to its form with `form="id"` when the form lives in the body. Set `busy` while submitting. Remaining `src/components/modals/` migrations and messaging modals are not part of this step.

## 2026-12-31 — Myanmar vertical trim, language-context typography, and input sizing

- **Status:** Implemented per explicit project request
- **Reason:** Apply CSS vertical trim (`text-box: trim-both cap alphabetic`) to Myanmar text styles only, keep English unchanged, preserve control heights, tie shared control typography to the app language context, and align input size tokens with the refreshed export.
- **Figma/export:** `scripts/figma-export.json` keeps `leadingTrim: "CAP_HEIGHT"` on all 22 text styles (Figma metadata; CSS does not consume it) and sets input control dimension tokens to compact 32px / standard 40px / comfortable 48px. Snapshot hash `756b8a71063a`.
- **Token/code changes:** `scripts/sync-figma-tokens.mjs` now emits a Myanmar-only `text-box: trim-both cap alphabetic` rule in `src/styles/typography.css` for all 11 generated `.text-ds-myanmar-*` utilities (English utilities unchanged). A higher-specificity rule restores `text-box: normal` on native `input`, `select`, and `textarea` elements because browser testing showed Chromium clipping Myanmar glyph ink and Firefox shifting text when trim is applied to native controls. `Button` wraps its label in a `<span>` and applies Myanmar typography/trim to that span only (the flex `<button>` computes `text-box: none`); English button typography remains on the button. `Button` and `fieldStyles.ts` read `LanguageContext`/`useTranslation()` (explicit `lang` still overrides); Myanmar field label/value classes include `font-ds-regular`. `src/styles/tokens.css` regenerated.
- **Affected components:** Shared `Button`, `Input`, `Select`, `Textarea`, and `Field`.
- **Verification:** `npm run tokens:sync`, `npm run tokens:check`, build, and lint passed. Headless Chrome 159, Brave 159, and Firefox 162 at 390px and 1920px (Safari 27.2 was not automated because Allow remote automation is disabled) confirmed: language switching works without reload; all 11 Myanmar style paragraphs, labels/help/error, and Button label spans compute `text-box-trim: trim-both` / `text-box-edge: cap alphabetic`; English styles/controls, explicit `lang="en"`, and flex `<button>` elements compute `none`; Noto Sans Myanmar weights 400/600 load; wrapped paragraphs show no glyph clipping or new line overlap versus a `text-box: normal` comparison (line pitch unchanged, trimmed block boxes ~4.33px shorter at 120px, and ink aligned within 1px in Chromium/Brave and 2px in Firefox); field labels/help/error do not overlap or clip; two-line wrapped Button labels fit; native input/select/textarea values render pixel-identically to their `text-box: normal` comparison with trim excluded; control heights stay 40px/32px for Button, Input, and Select and 96px/80px min-height for Textarea.
- **Reported observations / next steps:** A four-line stress label at 150px exceeds the fixed Button height (label box 48.28px vs 40px/32px control, overflowing ~4px/8px per side) — pre-existing fixed-height behavior retained to keep control heights unchanged. Trimmed Button label ink sits about 1px below geometric center while icon wrappers center exactly. Native Chromium `<select>` still computes `line-height: normal`, and Firefox applies its own input line-height despite the generated 100% utility; no padding or translate offsets were added.
- **Migration notes:** Keep trim scoped to generated Myanmar text utilities and excluded from native form controls; keep Button label typography/trim on the span, not the flex button; shared controls must read language from the app language context; do not reintroduce `document.lang` observers or padding/translate centering workarounds.

## 2026-12-29 — Button responsive sizing

- **Status:** Implemented per explicit project request
- **Reason:** Use medium controls at all viewport widths below 1200px and small controls at 1200px and above; keep large available only as an explicit size.
- **Figma changes:** No Figma edits. The component page contains the 32/40/48px size variants; the responsive mapping was not independently verified in a Figma design context.
- **Code changes:** `Button` and `IconButton` responsive defaults now use `md` below 1200px and `sm` from 1200px upward. Removed the below-600px `lg` styling step; explicit `size="lg"` remains unchanged.
- **Affected components:** Shared `Button` and `IconButton`.
- **Migration notes:** Omit `size` for responsive behavior; pass `size="lg"` when large controls are required.

## 2026-12-29 — Select picker spacing

- **Status:** Implemented
- **Reason:** Move the native select picker icon 8px away from the field's right edge.
- **Code changes:** `Select.tsx` applies the generated `space/2` token (`mr-ds-2`) to `::picker-icon`.
- **Affected components:** Shared `Select`.
- **Verification:** `npm run tokens:check`, build, and lint.

## 2026-12-29 — Content-hugging buttons

- **Status:** Implemented
- **Reason:** Match the Figma button sizing behavior: buttons hug their content unless the design explicitly requires full width.
- **Code changes:** `Button.tsx` applies `w-fit` by default and exposes `fullWidth` for explicit full-width use. LoginScreen uses `fullWidth`. Modal footer buttons use content sizing in `flex justify-end gap-2` wrappers, without `flex-1` or `w-full` overrides.
- **Affected components/screens:** Button, LoginScreen, and all eight modal components.
- **Verification:** Captured and inspected each modal at 390px and 1920px; no clipping or overflow observed. Build and lint passed, with existing lint warnings only.

## 2026-12-29 — Native Input, Select, and Textarea fields

- **Status:** In implementation
- **Reason:** Establish reusable native form controls with shared label/help/error behavior and responsive Figma-aligned sizing.
- **Figma changes:** Inspected nodes `128:357` (Input), `128:484` (Select), and `128:575` (Textarea). The component frames are marked Draft in Figma; no Figma file changes were made.
- **Code/token changes:** Added `src/components/ui/Field.tsx` and `src/components/ui/fieldStyles.ts`, plus native `Input`, `Select`, and `Textarea` components that forward refs and native props. Added label linkage, help/error text, `aria-invalid`, and `aria-describedby`; shared 4px radius, 1px strong border, hover/focus/error/disabled states, 12px horizontal padding (`lg` 16px), responsive 40px/16px below 1200px and 32px/14px at 1200px+, fixed `lg` 48px/16px, and textarea minimum heights 80/96/112px.
- **Affected components/screens:** Quick Replies, Customer, Plan, payment, subscription, key, server, and customer-edit modals; LoginScreen; Header search; Dashboard date filters; and messaging settings, FAQ import, conversation list, customer details, and chat composer. Existing values, handlers, validation, submit behavior, and accessible names are preserved.
- **Migration notes:** Always use the shared field components for text, select, and multiline controls. Pass validation text through `error` and supporting copy through `helpText`; do not hand-build labels or field state classes outside the shared wrapper. Native file inputs and checkboxes remain unchanged because shared file/checkbox components are not available.

## 2026-12-29 — IconButton component and icon-only button migration

- **Status:** Approved
- **Reason:** Add a shared icon-only action component that uses the same variants, states, and tokens as `Button`, and replace existing inline icon-only buttons so sizing, icon treatment, loading, and accessibility are consistent.
- **Figma changes:** No change to `scripts/figma-export.json` or generated token files. Icon-button behavior uses the existing control-size direction (32/40/48px) and was requested for this implementation; Figma component status was not independently verified in this task.
- **Code/token changes:** Added `src/components/ui/buttonStyles.ts` containing shared `Button`/`IconButton` variant classes, base classes, 16px `aria-hidden` icon wrapper classes, and focus-visible/pressed/disabled state helper; `Button.tsx` consumes it and re-exports `ButtonSize`/`ButtonVariant`. Added `src/components/ui/IconButton.tsx` with required `icon` and `aria-label`, optional `dropdown`, `variant` (default `primary`), `size` (default `responsive`), `loading`, and native button props (default `type="button"`). Main icon and optional trailing `chevron-down` render at 16px with a 4px (`gap-1`) gap and are hidden from assistive technology; non-dropdown buttons are exact squares (`sm` 32px, `md` 40px, `lg` 48px); dropdown buttons use `pl-2 pr-1` / `pl-3 pr-2` / `pl-4 pr-3`; responsive maps below 600px to `lg`, 600–1199px to `md`, and 1200px and above to `sm` for height and dropdown padding; loading replaces the main icon with a 16px spinner while preserving the dropdown chevron, sets `aria-busy`, and disables clicks. Replaced 40 icon-only buttons across 22 files in `ui`, `layout`, `modals`, `messaging`, and `pages`; migrated inline delete actions use `tertiary` rather than solid `danger`, and text-bearing buttons and inline links were left as native buttons.
- **Affected components/screens:** `AlertBanner`; `Header`; `Sidebar`; eight modal close buttons; `AutomationSettingsModal`, `ChannelSettingsModal`, `ChatPanel`, `CustomerInfoPanel`, `QuickRepliesModal`; AccessKeys, Customers, Messages, Payments, Plans, and Subscriptions pages.
- **Migration notes:** Use `IconButton` for icon-only actions and always provide `aria-label`; use `dropdown` for a trailing chevron affordance and `loading` to replace the main icon with a spinner. Use `Button` for actions with visible labels, even when they also contain an icon. Keep `size="sm"` for compact inline/table actions; otherwise omit `size` for responsive behavior.

## 2026-12-29 — Button pressed ring, responsive default size, and size-prop cleanup

- **Status:** Approved
- **Reason:** Make the Button pressed state consistent with the focus-visible ring and make the default size adapt across mobile, tablet, and desktop without per-call-site overrides.
- **Figma changes:** No change to `scripts/figma-export.json` or generated token files. The pressed-ring and responsive-default behavior was requested for this implementation; Figma frame status was not independently verified in this task.
- **Code changes:** Updated `src/components/ui/Button.tsx` so enabled, non-loading buttons apply the same 1px `--color-background-surface` + 3px `--color-focus-ring` ring on `:active` while keeping the variant's pressed background color. Added `size="responsive"` and made it the default: below 600px uses `lg` styles, 600–1199px uses `md` styles, and 1200px and above uses `sm` styles via `min-[600px]:` and `min-[1200px]:` classes for height, horizontal padding (including the `trailingIcon` right-padding rule), and label text style (`Button Large` below 600px, `Button` from 600px upward). `sm`, `md`, and `lg` remain explicit fixed-size overrides. Removed redundant `size="md"` props from `LoginScreen`, `KeyDeliveryModal` (3 buttons), `SettingsPage`, `CustomersPage`, and `PlansPage`.
- **Affected components/screens:** Button; Login screen; Key Delivery modal; Settings, Customers, and Plans page primary actions. Fixed `size="sm"` was kept for compact inline table actions: `AccessKeysPage` Revoke, `PaymentsPage` Confirm, and `CustomersPage` Renew.
- **Migration notes:** Omit `size` for the responsive default. Pass explicit `sm`, `md`, or `lg` only when an action needs a fixed size. Icons continue to use `leadingIcon` / `trailingIcon`.

## 2026-12-29 — 4px spacing scale, 171-variable export, and Button icon slots

- **Status:** Approved
- **Reason:** Adopt the updated Figma 4px spacing scale and explicit Button icon slots so icon placement, spacing, and loading behavior are consistent.
- **Figma changes:** Spacing variables moved to a 4px base scale (`space/1` = 4px; 14 spacing tokens from `space/0` through `space/24`), increasing the Dimensions collection from 69 to 72 variables and the total export from 168 to 171 variables. Button adds optional leading/trailing 16px icons with a 4px gap and size-specific padding (`sm` 12px left / 12px right or 8px right with a trailing icon; `md` 16px / 16px or 12px; `lg` 20px / 20px or 16px).
- **Code/token changes:** Updated `scripts/sync-figma-tokens.mjs` baseline expectations to 72 Dimensions / 171 total variables and regenerated `src/styles/tokens.css`, `src/styles/tokens.meta.js`, and `src/styles/typography.css`. Updated `src/components/ui/Button.tsx` with optional `leadingIcon` and `trailingIcon` React nodes rendered at 16px in the current text color with `aria-hidden`, `gap-1`, reduced right padding when `trailingIcon` is present, and a loading spinner that replaces `leadingIcon` while keeping `trailingIcon`. Moved existing Button icon children to `leadingIcon` in `KeyDeliveryModal`, `SettingsPage`, `CustomersPage`, and `PlansPage`.
- **Affected components/screens:** Token foundation; Button; Key Delivery modal; Settings, Customers, and Plans page primary actions.
- **Migration notes:** Pass icons through `leadingIcon` or `trailingIcon` instead of as Button children. Spacing token names follow the 4px scale and old pixel assumptions no longer apply (`space/7` was removed; `space/1`, `space/3`, `space/5`, `space/14`, `space/16`, `space/20`, and `space/24` were added/renumbered).

## 2026-12-28 — Teal primary color and Figma export sync

- **Status:** Approved
- **Reason:** Align the dashboard's primary action, link, and focus colors with the approved design system and consume the current Figma export.
- **Figma changes:** Teal primitive family added; `action/primary/*`, `focus/ring`, and `text/link` alias teal primitives (`#0097A9` primary default/link, `#007A89` hover, `#12AABD` focus ring). Blue remains for informational status.
- **Code/token changes:** Updated `scripts/sync-figma-tokens.mjs` to consume `scripts/figma-export.json` (168 variables: 44 `Primitives — Color`, 55 `Semantic — Color`, 69 `Dimensions`; 22 text styles including English and Myanmar Button styles; 1 `Button/Focus` effect style) and regenerated `src/styles/tokens.css`, `src/styles/tokens.meta.js`, and `src/styles/typography.css`. Replaced primary action, link, and focus `blue-*` classes in `src/` with semantic teal CSS variables (`--color-action-primary-default`, `--color-action-primary-hover`, `--color-focus-ring`, `--color-text-link`).
- **Affected components/screens:** Global token foundation; Sidebar, auth, page, modal, and messaging primary action/link/focus styles, selected states, and primary badges including unread counts. Informational/status blue retained in `StatusBadge` (`Open`), `UsageCell` and `MonitoringPage` usage bars, `ServerModal` certificate note, `FaqBulkImport` info banner, and `ChatPanel` AI summary/suggestion notices; third-party brand sky/indigo retained for Telegram/Messenger identities.
- **Migration notes:** Use semantic teal tokens rather than `blue-*` for primary actions, links, focus rings, and primary badges. Do not treat blue as the primary color; retain blue only for informational/status and third-party brand roles.

## 2026-12-28 — GitLab-inspired flat Button

- **Status:** Approved
- **Reason:** Establish the first shared button component matching Figma `04 — Components` with a flat, GitLab-inspired treatment.
- **Figma changes:** Button variants `Primary`, `Secondary`, `Tertiary`, `Danger`; sizes 32/40/48px; 4px radius; flat borders with hover/active/pressed color and focus-ring behavior; `Button/Focus` effect style exported alongside the component specification; English and Myanmar Button/Button Large text styles at 600 SemiBold.
- **Code/token changes:** Added `src/components/ui/Button.tsx` with `variant`, `size`, `loading`, and native button props, default `type="button"`, `aria-busy`, disabled handling, semantic token colors without hex fallbacks, generated English/Myanmar Button text styles, and a 1px surface + 3px `--color-focus-ring` focus-visible shadow. Updated `scripts/figma-export-plugin/` to export the compact `scripts/figma-export.json` shape including `effectStyles`, and fixed the generator's export path and typography count banner.
- **Affected components/screens:** Pilot expanded to `LoginScreen`, five pages (`PaymentsPage`, `CustomersPage`, `PlansPage`, `AccessKeysPage`, `SettingsPage`), and eight modal dialogs.
- **Migration notes:** Prefer `Button` for new actions. See `component-inventory.md` for the verified implementation status.

## Template

### YYYY-MM-DD — Change title
- **Status:** Approved
- **Reason:**
- **Figma changes:**
- **Code/token changes:**
- **Affected components/screens:**
- **Migration notes:**
