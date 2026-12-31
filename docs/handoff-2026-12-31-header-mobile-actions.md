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
