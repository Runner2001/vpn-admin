# Design System Implementation Compliance Audit (Part 0.5)

- **Audit date:** 2026-12-30
- **Branch / base commit:** `feature/i18n-myanmar-english` at `e704ecb1a612fa4ccd60005b7bbd03c672bb1d7c` (branched from `main` at `b5bafb5`)
- **Token check (`npm run tokens:check`):** **PASSED** — 3 collections (Primitives — Color: 44, Semantic — Color: 55, Dimensions: 72), 171 variables (167 CSS custom properties + 4 literal breakpoints), 22 text styles, snapshot hash `e9b018f56fe5`.
- **Scope:** Read-only compliance audit of all active UI routes/components. No UI code was modified.

## Sources Inspected & Access Limitations

- **Docs read:** `AGENTS.md`, `.agents/skills/vpn-design-system/SKILL.md`, `docs/design-system/README.md`, `01-project-decisions.md`, `03-typography.md`, `04-layout-and-controls.md`, `component-inventory.md`, `tailwind.config.js`, `src/index.css`.
- **Code inspected:** `src/App.tsx`, `src/components/layout/Header.tsx`, `src/components/ui/buttonStyles.ts`, `src/components/ui/Field.tsx`, `src/components/ui/StatusBadge.tsx`, `src/components/messaging/ProviderIcon.tsx`, `src/i18n/LanguageSwitcher.tsx`, plus automated utility/control scan across all `.ts`/`.tsx` files under `src/App.tsx`, `src/components/`, `src/pages/`, and `src/i18n/`.
- **Figma access limitation:** Live Figma frames were **not** opened during this audit. Compliance ratings are verified against the repository's approved documentation and generated token artifacts (`scripts/figma-export.json` / `src/styles/tokens.css` / `src/styles/typography.css`). Components without an approved Figma spec (including `LanguageSwitcher`, `StatusBadge`, `Card`, `Table`, `Dialog`, `AlertBanner`, `LoadingCard`, `StatCard`) are marked **Partial** or **Blocked** rather than falsely claiming Figma parity.

---

## Status Legend

- **Compliant** — verified against repository-documented approved rules and generated tokens.
- **Partial** — follows some approved rules, with identifiable gaps remaining.
- **Non-compliant** — confirmed conflict with an existing approved rule/specification.
- **Blocked** — cannot verify against an approved Figma specification (missing/Draft/unaccessed).
- **Not applicable** — visual rule does not apply.

---

## Active UI Compliance Table

All routes in `src/App.tsx` are active (10 pages: 9 authenticated lazy-loaded + public `CustomerUsagePage`). `src/components/messaging/ProviderIcon.tsx` is a pure icon mapper (no color/typography classes).

| Active Area / File | Status | Observed Issue | Relevant Rule | Priority |
|---|---|---|---|---|
| `src/components/ui/Button.tsx` + `buttonStyles.ts` | **Compliant** | Uses semantic CSS vars, `ds-*` typography, `w-fit` default, `fullWidth` opt-in, responsive `md`/`sm` at 1200px, focus-visible & pressed rings. No raw palette or default text classes. | `04-layout-and-controls.md`, `component-inventory.md` | Done |
| `src/components/ui/IconButton.tsx` | **Compliant** | Shares `buttonStyles.ts`, exact square / dropdown padding, required `aria-label`, `loading` spinner, no raw palette/type classes. | `04-layout-and-controls.md`, `component-inventory.md` | Done |
| `src/components/ui/Input.tsx`, `Select.tsx`, `Textarea.tsx`, `Field.tsx`, `fieldStyles.ts` | **Partial** | Semantic tokens and `htmlFor`/`aria-invalid`/`aria-describedby` are implemented; `Select` uses `mr-ds-2`. However: (1) Figma nodes `128:357`, `128:484`, `128:575` remain **Draft**; (2) `fieldStyles.ts` has 2 default type matches to review against generated text styles. | `component-inventory.md`, `04-layout-and-controls.md` | Batch A (low) |
| `src/i18n/LanguageSwitcher.tsx` | **Partial** | Uses semantic vars and `font-ds-english`/`font-ds-myanmar`, `aria-pressed`, focus ring. Uses 1 default typography class (`text-xs`) and has no approved Figma spec (provisional). | `03-typography.md`, `SKILL.md` §9 | Batch A (low) |
| `src/components/ui/StatusBadge.tsx` | **Non-compliant** | Uses 40 raw Tailwind palette classes (`bg-green-100`, `text-green-700`, `bg-blue-100`, `bg-yellow-100`, `bg-red-100`, `bg-gray-100`) and 2 default type classes (`text-xs font-medium`). Semantic status colors exist in Figma tokens. | `02-foundations-and-tokens.md`, `03-typography.md` | Batch A (high) |
| `src/components/ui/AlertBanner.tsx` | **Non-compliant** | 6 raw palette classes, 1 default type class, 0 `ds-*` tokens. | Semantic token & typography rules | Batch A (high) |
| `src/components/ui/ServerConnectionAlert.tsx` | **Non-compliant** | 14 raw palette classes, 9 default type classes, 2 raw `<button>` elements, 0 `ds-*` tokens. | Shared `Button` & token rules | Batch A (high) |
| `src/components/ui/Table.tsx` | **Non-compliant** | 6 raw palette classes, 1 default type class, 0 `ds-*` tokens. High reuse across all list pages. | Shared component & token rules | Batch A (high) |
| `src/components/ui/Stat.tsx` & `StatCard.tsx` | **Non-compliant** | 2 / 5 raw palette classes, 4 / 4 default type classes, 0 `ds-*` tokens. | Semantic token & typography rules | Batch A (medium) |
| `src/components/ui/UsageCell.tsx` | **Non-compliant** | 7 raw palette classes, 1 default type class, 0 `ds-*` tokens. | Semantic status token & typography rules | Batch A (medium) |
| `src/components/ui/LoadingCard.tsx` | **Non-compliant** | 2 raw palette classes, 1 default type class, 0 `ds-*` tokens. | Semantic token & typography rules | Batch A (low) |
| `src/App.tsx` | **Non-compliant** | Auth-check screen uses `bg-slate-950 text-white text-sm` (3 palette, 1 default type, 0 `ds-*`). | Semantic token & typography rules | Batch B |
| `src/components/layout/Header.tsx` | **Non-compliant** | Preserves `min-h-20` (80px header rule), uses `IconButton` and `Input`, **but** has 7 raw palette classes (`bg-white`, `border-gray-200`, `text-slate-800`, `bg-gray-100`, `bg-red-500`) and 3 default type classes (`font-bold text-xl`, `text-xs`). | `04-layout-and-controls.md`, token/type rules | Batch B |
| `src/components/layout/Sidebar.tsx` | **Non-compliant** | 16 raw palette classes, 9 default type classes, 0 `ds-*` tokens. | Semantic token & typography rules | Batch B |
| `src/components/auth/LoginScreen.tsx` | **Non-compliant** | 11 raw palette classes, 5 default type classes, 0 `ds-*` tokens. (Already uses `Button fullWidth` and `Input`.) | Semantic token & typography rules | Batch B |
| `src/components/modals/KeyDeliveryModal.tsx` | **Non-compliant** | 12 raw palette classes, 13 default type classes, 0 `ds-*` tokens. | Semantic token & typography rules | Batch A/D |
| `src/components/modals/ServerModal.tsx` | **Non-compliant** | 6 raw palette classes, 6 default type classes, 2 raw `<button>` elements. | Shared `Button` & token rules | Batch D |
| Other 6 modals (`Customer`, `EditCustomer`, `EditKey`, `EditPayment`, `EditSubscription`, `Plan`) | **Partial** | Already migrated to `Button`, `IconButton`, `Input`/`Select`/`Textarea`. Only 2–3 raw palette and 2–3 default type classes each (modal shell / header / wrapper). | Shared modal shell & token rules | Batch A (shell) |
| `src/pages/CustomersPage.tsx` | **Partial** | Delegates heavily to shared `Table`, `Button`, `IconButton`, `StatusBadge`, `UsageCell`. Only 1 raw palette and 1 default type class locally. Good pilot page once Batch A lands. | `01-project-decisions.md` §Implementation | Batch C (pilot) |
| `src/pages/PaymentsPage.tsx`, `SubscriptionsPage.tsx` | **Partial** | 1 raw palette and 1 default type class each locally; inherit most legacy styles from Batch A shared components. | Shared component rules | Batch D |
| `src/pages/AccessKeysPage.tsx` | **Non-compliant** | 1 palette, 3 default type classes, 2 raw `<button>` elements. | Shared `Button` & token rules | Batch D |
| `src/pages/PlansPage.tsx` | **Non-compliant** | 3 palette, 6 default type classes, 0 `ds-*` tokens. | Token & typography rules | Batch D |
| `src/pages/SettingsPage.tsx` | **Non-compliant** | 6 palette, 10 default type classes, 3 raw `<button>` elements. | Shared `Button` & token rules | Batch D |
| `src/pages/MonitoringPage.tsx` | **Non-compliant** | 23 palette, 19 default type classes, 1 raw `<button>` element. | Token, typography & shared control rules | Batch D |
| `src/pages/DashboardPage.tsx` | **Non-compliant** | 58 palette, 39 default type classes, 0 `ds-*` tokens. | Token & typography rules | Batch D |
| `src/pages/MessagesPage.tsx` | **Non-compliant** | 24 palette, 15 default type classes, 3 raw `<button>` elements. | Token, typography & shared control rules | Batch E |
| `src/components/messaging/*` (7 styled files) | **Non-compliant** | Highest concentration of legacy styling: 19–68 palette classes, 15–53 default type classes, and 39 raw `<button>` + 10 raw `<input>` (checkbox/file) elements across the 7 files. | Token, typography & shared control rules | Batch E |
| `src/pages/CustomerUsagePage.tsx` | **Non-compliant** | Public customer route: 25 palette, 23 default type classes, 0 `ds-*` tokens. | Token & typography rules | Batch E |

---

## Shared-Component Problems Driving Repeated Inconsistency

1. **`StatusBadge`, `AlertBanner`, `Table`, `StatCard`, `UsageCell`, `LoadingCard`** still use raw Tailwind default palette/type classes (`bg-green-100`, `text-gray-600`, `text-xs`, `font-medium`, etc.) instead of semantic `ds-*` tokens and generated typography utilities. Migrating these once fixes visual drift across nearly every management page.
2. **No shared Modal/Dialog shell component:** All 8 modals repeat similar overlay/panel/header classes (2–12 palette and 2–13 default type classes per modal) and lack a centralized focus/Escape/accessible-dialog contract.
3. **Raw `<button>` elements** remain in `ServerConnectionAlert` (2), `ServerModal` (2), `AccessKeysPage` (2), `SettingsPage` (3), `MonitoringPage` (1), `MessagesPage` (3), `LanguageSwitcher` (1, intentional segmented control), and messaging components (39).
4. **Native `<input>` controls** outside `src/components/ui/` are limited to messaging (`AutomationSettingsModal`: 6 checkboxes, `FaqBulkImport`: 2 checkboxes, `QuickRepliesModal`: 1 checkbox, `ChatPanel`: 1 file input) — expected until shared Checkbox/FileUpload components exist.

---

## Raw Tailwind Palette & Typography Summary (Grouped)

| Group | Files | Palette Matches | Default Type Matches | `ds-*` Token Matches | Notes |
|---|---|---:|---:|---:|---|
| Compliant shared controls | `Button`, `IconButton`, `Input`, `Select`, `Textarea`, `Field`, `fieldStyles` | 0 | 2 (`fieldStyles.ts`) | 40 | Clean baseline |
| Provisional switcher | `LanguageSwitcher.tsx` | 0 | 1 (`text-xs`) | 4 | Needs Figma spec |
| Other shared UI | `AlertBanner`, `LoadingCard`, `ServerConnectionAlert`, `Stat`, `StatCard`, `StatusBadge`, `Table`, `UsageCell` | 76 | 31 | 0 | High-leverage Batch A targets; separate **semantic status** (`green`/`yellow`/`red`/`blue` → semantic status tokens) from **neutral legacy** (`gray`/`slate`/`white`) |
| App shell & auth | `App`, `Header`, `Sidebar`, `LoginScreen` | 37 | 18 | 0 | Keep 80px header; note `bg-red-500` notification dot is semantic alert |
| Core modals (8) | `Customer*`, `Edit*`, `KeyDelivery`, `Plan`, `Server` | 31 | 32 | 0 | 6 of 8 are near-clean; `KeyDeliveryModal` and `ServerModal` carry most legacy classes |
| Core management pages (7) | `AccessKeys`, `Customers`, `Dashboard`, `Monitoring`, `Payments`, `Plans`, `Settings`, `Subscriptions` (8 files) | 94 | 81 | 0 | Concentrated in `DashboardPage` (58/39) and `MonitoringPage` (23/19) |
| Messaging module (8 files) | `MessagesPage` + 7 `components/messaging/*` | 347 | 216 | 0 | Largest legacy surface; migrate separately in Batch E; preserve business data / provider semantics |
| Public usage page | `CustomerUsagePage.tsx` | 25 | 23 | 0 | Migrate separately in Batch E |

- **Raw hex literals:** **0** found across all scanned `.ts`/`.tsx` files.
- **Third-party brand colours:** No hardcoded Telegram/Messenger/TikTok brand hex values were found in the scanned UI files (`ProviderIcon.tsx` inherits current text color).

---

## Proposed Staged Migration Sequence

- **Batch A — Shared foundation & controls:** `StatusBadge`, `AlertBanner`, `ServerConnectionAlert`, `Table`, `Stat`/`StatCard`, `UsageCell`, `LoadingCard`, review 2 `fieldStyles.ts` type matches & `LanguageSwitcher.tsx`, and introduce a minimal shared Modal shell if approved.
- **Batch B — Application shell:** `App.tsx`, `Header.tsx` (preserve 80px height), `Sidebar.tsx`, `LoginScreen.tsx`.
- **Batch C — Pilot page:** `CustomersPage.tsx` (validate EN/MY typography, responsive layout, focus/loading/empty/error states).
- **Batch D — Remaining management pages:** Split into small commits: (1) `PaymentsPage` + `SubscriptionsPage`, (2) `PlansPage` + `AccessKeysPage`, (3) `SettingsPage` + `ServerModal` + `KeyDeliveryModal`, (4) `MonitoringPage`, (5) `DashboardPage`.
- **Batch E — Messaging & Public Usage:** Migrate `MessagesPage` + `components/messaging/*` incrementally (keep customer/FAQ/quick-reply business content untouched); migrate `CustomerUsagePage.tsx` separately.

*(No broad UI migration should start until this audit and the Part 1 agent-instruction updates are reviewed.)*

---

## Risks & Unresolved Decisions

1. **Draft / missing Figma specs:** `Input`, `Select`, and `Textarea` are still `Draft` in Figma; `StatusBadge`, `Table`, `Modal`, `AlertBanner`, `StatCard`, `LoadingCard`, and `LanguageSwitcher` do not yet have approved Figma node links recorded in `component-inventory.md`.
2. **Dark theme / login backdrop:** `App.tsx` auth-check screen uses `bg-slate-950`; confirm whether it should stay dark or use the approved light canvas token (per "do not introduce a dark theme without approval").
3. **Typography vertical trim:** CSS trim is implemented for the 11 generated Myanmar text-style utilities only (`text-box: trim-both cap alphabetic`), with native `input`/`select`/`textarea` excluded and `Button` labels trimmed on their `<span>`; English styles remain untrimmed. The Figma export's `leadingTrim: "CAP_HEIGHT"` remains metadata only. Chrome 159, Brave 159, and Firefox 162 were verified; Safari 27.2 is unverified because remote automation is disabled.
4. **Checkbox / File input controls:** No shared design-system components exist yet for checkboxes (9 in messaging) or file inputs (1 in `ChatPanel.tsx`).
5. **Dual-track coordination:** Keep architecture-only refactors (Clean Architecture Parts 2–8) and visual token migrations (Batches A–E) in separate, reviewable commits.
