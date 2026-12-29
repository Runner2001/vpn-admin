# Design System Changelog

Record only approved changes. Use ISO dates (`YYYY-MM-DD`).

**Current status:** Approved changes are recorded below. Foundations and component work still in review are tracked in `05-step-by-step-next-actions.md` and `component-inventory.md`.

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
