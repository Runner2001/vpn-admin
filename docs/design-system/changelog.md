# Design System Changelog

Record only approved changes. Use ISO dates (`YYYY-MM-DD`).

**Current status:** Approved changes are recorded below. Foundations and component work still in review are tracked in `05-step-by-step-next-actions.md` and `component-inventory.md`.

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
