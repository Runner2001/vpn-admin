# Design System Changelog

Record only approved changes. Use ISO dates (`YYYY-MM-DD`).

**Current status:** No approved design-system changes are recorded yet in this reconciled handoff. The foundations still require review and approval (see `05-step-by-step-next-actions.md`).

## Template

### YYYY-MM-DD — Change title
- **Status:** Approved
- **Reason:**
- **Figma changes:**
- **Code/token changes:**
- **Affected components/screens:**
- **Migration notes:**


## 2026-12-28 — Figma Export Sync (168 variables), Teal Primary & Button Pilot
- Updated `scripts/sync-figma-tokens.mjs` to consume `scripts/figma-export.json` (168 variables: 44 Primitives — Color, 55 Semantic — Color, 69 Dimensions; 20 text styles; 4 `Button/*` effect styles).
- Regenerated `src/styles/tokens.css`, `src/styles/tokens.meta.js`, and `src/styles/typography.css`.
- Replaced primary action, link, and focus `blue-*` classes in `src/` with semantic teal (`#0097A9`) CSS variables (`--color-action-primary-default`, `--color-action-primary-hover`, `--color-focus-ring`, `--color-text-link`), preserving informational blue in `StatusBadge`, `UsageCell`, and `ServerModal`.
- Created `src/components/ui/Button.tsx` (`primary`, `secondary`, `tertiary`, `danger`; `sm`/`md`/`lg`; `loading` spinner; `Button/*` inset shadows) and piloted it on `src/pages/PaymentsPage.tsx`.
