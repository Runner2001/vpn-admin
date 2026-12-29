# Component Inventory

Use one row per shared component. Add confirmed entries only after checking the Figma component and code implementation.

**Current state:** `Button` is implemented in code and in active use across authentication, modal, and page actions; it is the only shared React UI component confirmed from the repository. The remaining rows are planning candidates from the Step 8 component-foundations scope and the app audit; they are not approved or implemented components.

| Component | Figma link | Status | Code component | Notes |
|---|---|---|---|---|
| Button | `04 — Components` page (direct node link not recorded; file link in `README.md`) | Implemented in code and used across screens; Figma status not independently verified in this repository | `src/components/ui/Button.tsx` | Current implementation: `primary` / `secondary` / `tertiary` / `danger` variants; `sm` 32px / `md` 40px / `lg` 48px with 16/16/24px horizontal padding and 8px gap; `loading` spinner with `aria-busy` and disabled clicks; native button props with default `type="button"`; flat GitLab-inspired 4px radius; semantic color tokens for surfaces, action foregrounds, disabled state, borders, and focus ring (no hex fallbacks); generated `English/Button` / `English/Button Large` text styles (600 weight) with `Myanmar/Button` / `Myanmar/Button Large` selected when `lang` or the document language starts with `my`; focus-visible shadow uses `--color-background-surface` + `--color-focus-ring`; generated `Button/Focus` effect style is exported as `--shadow-button-focus`; used in `LoginScreen`, `PaymentsPage`, `CustomersPage`, `PlansPage`, `AccessKeysPage`, `SettingsPage`, and eight modal dialogs. |
| Icon button | TBD | Not started | TBD | Step 8 candidate |
| Text field | TBD | Not started | TBD | Step 8 candidate |
| Textarea | TBD | Not started | TBD | Step 8 candidate |
| Select | TBD | Not started | TBD | Step 8 candidate |
| Checkbox | TBD | Not started | TBD | Step 8 candidate |
| Radio button | TBD | Not started | TBD | Step 8 candidate |
| Tabs | TBD | Not started | TBD | Step 8 candidate |
| Badge / status | TBD | Not started | TBD | |
| Card | TBD | Not started | TBD | Step 8 candidate |
| Data table | TBD | Not started | TBD | |
| Dialog | TBD | Not started | TBD | Step 8 candidate |
| Toast / notification | TBD | Not started | TBD | Step 8 candidate |
| Empty state | TBD | Not started | TBD | Step 8 candidate |
| Loading skeleton | TBD | Not started | TBD | Step 8 candidate |
| Sidebar navigation | TBD | Not started | TBD | |
