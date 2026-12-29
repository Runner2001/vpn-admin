# Handoff — 2026-12-29 IconButton Component and Icon-Only Button Migration

## Scope

Added `src/components/ui/IconButton.tsx` sharing `Button` variants and states, then replaced existing icon-only buttons in the `ui`, `layout`, `modals`, `messaging`, and `pages` folders while preserving click handlers, titles, ARIA attributes, disabled behavior, and layout roles. This task builds on the earlier uncommitted same-day work in the working tree (4px spacing scale, 171-variable token sync, Button icon slots, pressed ring, and responsive default size); none of it was reverted.

## What changed

- `src/components/ui/buttonStyles.ts` (new):
  - Holds the shared `ButtonVariant` / `ButtonSize` types, `BUTTON_BASE_CLASSES` (including `gap-1`), `BUTTON_ICON_CLASSES` (16px `aria-hidden` icon wrapper styling), `BUTTON_VARIANT_CLASSES` (`primary` / `secondary` / `tertiary` / `danger` with semantic tokens and disabled colors), and `getButtonStateClasses` (focus-visible and enabled/non-loading pressed ring plus disabled cursor).
  - `Button.tsx` now consumes these exports and re-exports `ButtonSize` / `ButtonVariant`; its behavior is unchanged and the previous fast-refresh lint warnings from exporting style helpers in `Button.tsx` are gone.
- `src/components/ui/IconButton.tsx` (new):
  - Props: required `icon` and `aria-label`, optional `dropdown`, `variant` (default `primary`), `size` (`responsive` default, `sm`, `md`, `lg`), `loading`, and native button attributes; default `type="button"`.
  - Icons render in a 16px `aria-hidden` wrapper with `gap-1` (4px); `dropdown` adds a 16px `chevron-down` in a second `aria-hidden` wrapper.
  - Without `dropdown`, the button is an exact square: `sm` 32px (`h-8 w-8 px-2`), `md` 40px (`px-3`), `lg` 48px (`px-4`).
  - With `dropdown`, height matches the size and padding is `sm` `pl-2 pr-1`, `md` `pl-3 pr-2`, `lg` `pl-4 pr-3`.
  - Default `responsive` size maps below 600px to `lg`, 600–1199px to `md`, and 1200px and above to `sm` using `min-[600px]:` / `min-[1200px]:` classes for height, square width, and dropdown padding.
  - `loading` replaces the main icon with a 16px `Loader2` spinner while preserving any dropdown chevron, sets `aria-busy`, and disables clicks.
  - Shares focus-visible, pressed ring, disabled variant, and variant colors with `Button` via `buttonStyles.ts`.
- Migrated 40 icon-only buttons across 22 files:
  - `ui`: `AlertBanner` Dismiss (`tertiary`, `size="sm"`).
  - `layout`: `Header` Open menu and Notifications (badge retained inside the icon), `Sidebar` Close menu and Log out (dark-surface colors preserved with `!` utilities).
  - `modals` (8 close buttons, `tertiary`, responsive default): `CustomerModal`, `EditCustomerModal`, `EditKeyModal`, `EditPaymentModal`, `EditSubscriptionModal`, `KeyDeliveryModal`, `PlanModal`, `ServerModal`.
  - `messaging`:
    - `AutomationSettingsModal`: Close responsive; Edit FAQ `tertiary` `sm`; Delete FAQ `tertiary` `sm`.
    - `ChannelSettingsModal`: Close responsive.
    - `ChatPanel`: Back, customer-details toggle, dismiss summary, dismiss AI suggestion, close quick replies, remove attachment, message actions, and Send (Send uses `variant="primary"` and `loading={sending}`).
    - `CustomerInfoPanel`: Close `sm`.
    - `QuickRepliesModal`: Close responsive; Edit and Delete `sm`.
  - `pages`: AccessKeys, Customers, Payments, Plans, and Subscriptions edit and delete (`tertiary` `sm`); Messages refresh channel status (`secondary` `sm`, keeping the existing spin animation via the icon class so the button is not disabled while refreshing).
- Left text-bearing controls as native buttons: submit buttons, page header actions with labels, ChatPanel Resolve/Reopen (icon plus label), tabs/filters/status toggles, inline trust/copy links, and FAQ bulk-import text actions. No production call site uses `dropdown` yet; the prop was implemented and browser-verified.

## Documentation updated

- `docs/design-system/component-inventory.md` — added the IconButton row, shared-style note on Button, and updated current state.
- `docs/design-system/changelog.md` — added the 2026-12-29 IconButton entry.
- `docs/design-system/04-layout-and-controls.md` — documented IconButton sizing, responsive behavior, dropdown padding, loading, and icons.
- `docs/design-system/README.md`, `docs/design-system/02-foundations-and-tokens.md`, `docs/design-system/05-step-by-step-next-actions.md` — aligned component status and shared selection-ring note.
- `docs/architecture/design-token-pipeline.md`, `docs/architecture/README.md` — documented IconButton behavior and shared style module.
- `docs/README.md` — updated the current handoff description.
- `docs/handoff.md` — this handoff.

## Checks run

- `npm run tokens:check` — passed: 3 collections, 171 variables (167 CSS custom properties + 4 literal breakpoints), 22 text styles, hash `e9b018f56fe5`.
- `npm run build` — passed (`tsc -b && vite build`); only the existing large-chunk Vite warning.
- `npm run lint` — passed with existing warnings only (unused Telegram adapter parameters and `set-state-in-effect`); no errors and no new IconButton warnings.
- `npm run test:messaging` — 28/28 passed.
- `git diff --check` — clean.
- Headless Chrome against the Vite dev server with a temporary harness (removed afterwards):
  - Compact boundary `599px`: responsive button `48px × 48px`, padding `16px/16px`; dropdown `66px × 48px`, `pl-16px/pr-12px`.
  - `600px`, `800px`, and `1199px`: responsive button `40px × 40px`, padding `12px/12px`; dropdown `58px × 40px`, `pl-12px/pr-8px`.
  - `1200px` and `1920px`: responsive button `32px × 32px`, padding `8px/8px`; dropdown `50px × 32px`, `pl-8px/pr-4px`.
  - Fixed sizes: `sm` `32px` (`8px` padding), `md` `40px` (`12px`), `lg` `48px` (`16px`); fixed dropdowns `50px × 32px` (`8px/4px`), `58px × 40px` (`12px/8px`), `66px × 48px` (`16px/12px`).
  - Confirmed 4px gap, 4px radius, 16px icon boxes, two 16px SVGs for dropdown buttons, `aria-hidden` wrappers, variant token colors (teal primary, white/bordered secondary, transparent tertiary, red danger), disabled state, `aria-busy` and spinner replacing the main icon on loading, dropdown chevron preserved while loading, default `type="button"`, and forwarded `type="submit"`/`aria-label`.

## Decisions / conflicts

- Shared style helpers live in `buttonStyles.ts` rather than `Button.tsx` so both components share one implementation without duplicating styles and without triggering fast-refresh lint warnings.
- `IconButton` defaults `variant` to `primary` to match `Button`; migrated call sites pass explicit variants: `tertiary` for neutral/close/edit/delete actions, `secondary` for refresh and toggled-on controls, and `primary` for Send. `IconButton` still supports the shared `danger` variant, but migrated inline delete actions use `tertiary` so they stay visually lightweight in tables and lists.
- The migration replaces legacy inline gray/red text icon styles with design-system variants. ChatPanel's open info/message-action toggles use `secondary` instead of the legacy primary-subtle selected colors. The Figma IconButton component (and any future ghost-danger or explicit selected/inverse-dark state) was not independently verified in this task; confirm these visual choices in Figma.
- Sidebar dark-surface overrides use Tailwind `!` utilities rather than introducing unapproved variants.
- `MessagesPage` refresh keeps spinning via the icon class instead of `loading` to preserve the original non-disabling refresh behavior.

## Next action

Review the uncommitted changes on `fix/button-token-alignment`. For future icon-only actions, use `IconButton`, always provide `aria-label`, pass `variant` explicitly, keep `size="sm"` only for compact inline/table actions, and use `loading` so the spinner replaces the main icon while any dropdown chevron remains. Confirm IconButton variants/toggle states (including destructive inline actions and dark-sidebar treatment) in Figma before treating the component as fully approved there.
