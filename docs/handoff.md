# Handoff - 2026-12-29 Native Form Fields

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
