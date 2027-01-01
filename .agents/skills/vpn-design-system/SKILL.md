---
name: vpn-dashboard-design-system
description: Use this skill whenever designing, implementing, reviewing, or modifying the VPN Dashboard UI. Follow the approved Figma design system, design tokens, component specifications, interaction patterns, and accessibility rules. Do not invent or silently change design decisions.
---

# VPN Dashboard Design System

## 1. Purpose

This skill keeps the VPN Dashboard's design and implementation consistent.

The goal is that designers, developers, and AI agents use the same component names, token names, visual rules, and interaction specifications. Before creating or changing UI, consult the approved Figma design system and the existing codebase.

This skill is the operating guide for an AI agent. It is not a replacement for the detailed component specifications in Figma.

## 2. Source-of-truth rules

Use the following ownership model:

1. **Figma is the design authority.** It defines approved visual intent: design tokens, component anatomy, variants, dimensions, states, layouts, and interaction specifications.
2. **The codebase is the implementation authority.** It defines the actual reusable components, runtime behaviour, accessibility implementation, and responsive behaviour.
3. **This skill defines the workflow.** It explains how an AI agent must consult and apply the design system.
4. **Generated token files are the code representation of Figma, not a new source of truth.** Update tokens in Figma, refresh the snapshot through the documented export step, and regenerate. Never hand-edit `src/styles/tokens.css`, `src/styles/tokens.meta.js`, or `src/styles/typography.css`, and never duplicate token values into Tailwind config or React components.
5. **Do not create a competing design specification.** Do not maintain alternative colours, spacing scales, component variants, or undocumented UI rules in prompts or local notes.

When Figma and the code disagree:

- Do not silently choose one or change both.
- Identify the exact mismatch and report the Figma component/frame and code component/file involved, when available.
- Treat the approved Figma specification as the intended design.
- Ask for or follow an explicit decision before changing an approved design or intentionally deviating from it.
- After an approved change, update the relevant Figma specification and implementation together.

When a required value or component specification is missing, do not invent a permanent design-system value. Use an existing approved token or component where possible. Otherwise, clearly label the proposed value as provisional and request approval before treating it as standard.

## 3. Required workflow before changing UI

1. Identify the screen, flow, or component being changed.
2. Inspect the existing project structure and identify the framework, styling method, shared components, and token files. Do not assume the project structure.
3. Run `npm run tokens:check` before UI work. If it fails, follow `docs/design-system/token-sync.md` to refresh the Figma export and run `npm run tokens:sync`; do not hand-edit generated token files.
4. Locate the corresponding Figma page, frame, component, and relevant annotations. Use the latest approved design, not an old screenshot or an unrelated frame.
5. Check the design-system foundations and component specification before writing UI code.
6. Reuse an existing code component when it matches the approved specification. Extend it through documented variants rather than duplicating it.
7. Use approved tokens for all applicable visual values.
8. Implement every required state and interaction, not just the default appearance.
9. Run the available checks and compare the result with the Figma reference at the same viewport and state.
10. Report any missing specifications, deviations, or decisions that need designer approval.

If the agent cannot access the Figma file or the relevant frame, it must say so. It must not claim that an implementation matches Figma without inspecting the reference.

## 4. Figma file structure

Keep the design-system file organised with seven pages, in this order (`00`–`06`):

- `00 — Read Me`: purpose, product principles, file navigation, ownership, status labels, and contribution rules.
- `01 — Foundations`: colour, typography, spacing, sizing, grid, radius, borders, elevation, and icon rules.
- `02 — Variables & Tokens`: semantic token definitions, modes, descriptions, and naming conventions.
- `03 — Typography`: the English and Myanmar type scale and text-style usage.
- `04 — Components`: reusable components, component properties, variants, states, anatomy, and specifications.
- `05 — Patterns`: reusable combinations such as search/filter toolbars, forms, tables, dialogs, and status summaries.
- `06 — Documentation`: the design-to-code handoff and documentation reference.

The design-system changelog is kept in the repository at `docs/design-system/changelog.md`, not on a Figma page.

Use Figma components, component properties, variants, and variables instead of detached copies wherever practical. Mark work clearly as `Draft`, `In Review`, or `Approved`. Developers should implement only approved specifications unless explicitly instructed otherwise.

## 5. Foundations and token rules

Define foundations before building a large component library.

### Token categories

At minimum, establish tokens for:

- Colour: background, surface, text, border, icon, primary action, and semantic status colours.
- Typography: font family, size, weight, line height, and letter spacing.
- Spacing: consistent layout and component spacing steps.
- Sizing: control heights, icon sizes, content widths, and layout constraints.
- Shape: border radius and border width.
- Elevation: shadow or other approved layering treatments.
- Motion: duration and easing, only where motion is used.

### Semantic naming

Prefer names that express purpose rather than appearance.

Good examples:

- `color.background.canvas`
- `color.background.surface`
- `color.text.primary`
- `color.text.secondary`
- `color.border.default`
- `color.action.primary`
- `color.status.success`
- `color.status.warning`
- `color.status.danger`
- `spacing.1`, `spacing.2`, `spacing.3`
- `radius.control`, `radius.card`
- `typography.body.md`

Avoid names that encode a temporary visual choice, such as `light-blue`, `dark-gray-2`, or `button-green`, unless they are explicitly primitive palette tokens.

Use primitive tokens for raw values and semantic tokens for their UI meaning. Components should consume semantic tokens wherever possible. Do not duplicate a token under a new name merely to use it in one component.

### Generated token workflow in this repository

- **Canonical runtime tokens:** `src/styles/tokens.css` (CSS custom properties preserving Figma `codeSyntax.WEB` names) and `src/styles/typography.css` (separate text-style metadata). `src/styles/tokens.meta.js` supplies literal breakpoints and Tailwind v3 theme maps.
- **Generator:** `scripts/sync-figma-tokens.mjs`, run with `npm run tokens:sync`; drift check with `npm run tokens:check`.
- **Figma export:** the current machine-generated export input is `scripts/figma-export.json`; a read-only local plugin at `scripts/figma-export-plugin/` supports the manual export from the live file. This is a required manual Figma export step because Figma Variables REST access is not available on this workspace's plan. See `docs/design-system/token-sync.md` for exact steps and limitations.
- **Consumption:** `src/index.css` imports the generated stylesheets; `tailwind.config.js` spreads the generated `tailwindTheme` into `theme.extend`. Utilities use the non-breaking `ds-*` namespace (for example `bg-ds-background-canvas`, `p-ds-2`, `rounded-ds-4`, `h-ds-layout-header-shell-current`). Breakpoint variants are `ds-medium:`, `ds-expanded:`, `ds-large:`, and `ds-xlarge:` with literal media-query values.
- **Rules:** never edit generated files by hand; never declare equivalent token values in Tailwind/React config; run `npm run tokens:check` after generating files; keep the approved application shell (64px full-width header above a 240/64px desktop sidebar or 280px drawer) and do not add a dark theme without approval.

### VPN product considerations

The interface should make operational information easy to understand. In particular:

- Connection and server states must use clear text labels as well as colour or icons.
- Do not use colour alone to communicate online, offline, warning, failed, or pending states.
- Destructive actions must be visually distinct and require an appropriate confirmation flow.
- Dense operational data should remain readable, scannable, and consistently aligned.
- Avoid decorative effects that reduce clarity or make important status information harder to scan.

These are product-level guidelines, not permission to invent unapproved colours or components.

## 6. Component specification standard

Every reusable Figma component should document the following, where relevant:

1. **Name and purpose** — what the component is and when to use it.
2. **Anatomy** — its internal parts and their names.
3. **Properties and variants** — supported sizes, semantic variants, and configurable properties.
4. **States** — default, hover, focus, pressed, selected, disabled, loading, error, empty, and other applicable states.
5. **Measurements** — dimensions, spacing, typography, borders, radius, and icon sizing through tokens.
6. **Behaviour** — what happens on click, keyboard interaction, submission, selection, loading, or failure.
7. **Content rules** — labels, helper text, truncation, formatting, and empty-state messaging.
8. **Accessibility** — accessible name, focus visibility, keyboard support, contrast, and status announcements where applicable.
9. **Responsive rules** — what changes at supported viewport sizes.
10. **Usage guidance** — when to use it, when not to use it, and examples of correct and incorrect use.
11. **Code mapping** — the matching implementation component or intended component name, when known.
12. **Status and ownership** — Draft, In Review, or Approved; include the last-updated date and owner when available.

Do not create a new component when an existing component can support the use case through a sensible, documented property or variant.

## 7. Component inventory to build progressively

Start with components used across multiple screens. The following is a suggested inventory, not a claim that every item is already approved:

### Core controls

- Button
- Icon button
- Text field
- Password field
- Search field
- Select / dropdown
- Checkbox
- Radio button
- Switch
- Tabs
- Tooltip

### Navigation and structure

- Application sidebar
- Top navigation bar
- Breadcrumbs
- Page header
- Card / panel
- Divider
- Pagination

### Data display

- Data table
- Table row and cell patterns
- Status badge
- Avatar or user identity indicator, if needed
- Metric / statistic card
- Empty state
- Loading skeleton
- Alert / inline message

### Feedback and overlays

- Toast / notification
- Modal / dialog
- Confirmation dialog
- Dropdown menu
- Context menu

### VPN-domain components, if required by the product

- Server status indicator
- Client / device status row
- Connection status summary
- Protocol label
- Usage / traffic metric
- Subscription or plan status

Prioritise the components that appear most often in the actual product screens. Do not build an extensive library before confirming the product's real UI needs.

## 8. Patterns and templates

Patterns describe how components work together. Document their rules once and reuse them across screens.

Suggested patterns:

- Page header with primary action
- Search, filters, and table toolbar
- Data table with sorting, selection, pagination, and empty/loading states
- Create/edit form with validation
- Destructive action confirmation
- Status summary with supporting metrics
- Detail page with tabs or sections

Templates define page-level layout rules. A template should explain its content hierarchy, max-width or fluid behaviour, spacing, and responsive changes. Product screens should be composed from approved patterns, templates, and components rather than one-off styling.

## 9. Developer implementation rules

- Always use `src/components/ui/Input.tsx`, `Select.tsx`, or `Textarea.tsx` for text, select, and multiline controls across the app; use `src/components/ui/Field.tsx` for their shared label/help/error anatomy. Forward native props and refs, link labels with `htmlFor`, and use `error`/`helpText` plus `aria-invalid`/`aria-describedby` instead of recreating field markup. Keep file/hidden inputs and checkboxes/radios native when no shared component exists.
- Field controls use 4px radius, 1px strong borders, 8px label gap, 12px horizontal padding (`lg` 16px), responsive 40px/16px below 1200px and 32px/14px at 1200px+, plus fixed `lg` 48px/16px only when requested. Textarea minimum heights are 80/96/112px for `sm`/`md`/`lg`.
- Components must use generated Figma text-style utilities, never Tailwind default text size or weight classes. Use `text-ds-english-*`/`text-ds-myanmar-*` and `font-ds-english`/`font-ds-myanmar`; never use `text-sm`, `text-base`, `text-lg`, `font-medium`, or equivalent default Tailwind typography classes in shared components. Prefer `typographyClass(language, role)` from `src/i18n/typography.ts`, which maps roles to full literal class strings so Tailwind emits them; never construct generated text-style class names with string interpolation.
- Application shell: the 64px full-width header sits above the sidebar and content row (12px vertical padding; 16px side padding below 1200px, 24px at 1200px+). Pages render their own `h1` with generated Heading Small above content; header has no page title. At 1200px+ the persistent sidebar is 240px (collapsed 64px, preference persisted with try/catch); below 1200px it is a 280px focus-trapped drawer that closes on Escape, overlay click, and navigation and is not mounted when closed.
- Browser favicon: `index.html` links the provided `/favicon_io_light/` assets for light color schemes and `/favicon_io_dark/` assets for dark color schemes using `media="(prefers-color-scheme: …)"` (16px/32px PNG, ICO, and 180px apple touch icon). Use the provided files as-is; do not reference the removed `/favicon.svg` or recolor/redraw the icons.
- Header controls: use `Button`/`IconButton` `variant="onPrimary"` over the primary gradient, and shared `Input variant="header"` for header search. Search appears only on routes that consume it and clears on route changes: centered max 493×40 with shortcut hint at 1200px+, centered 280px without hint at 768–1199px, and a full-width field with close button below 768px (where language moves into the account menu). The header gradient end `#008494` has no generated token and stays in one commented constant until a token exists; the leaf decoration is omitted until its asset is provided.
- Sidebar navigation: group labels use generated Caption style and items are 40px high with 4px radius, 8px gap, and 16px Phosphor icons (`regular` inactive, `fill` active). Active items use `action/primary/subtle` fill, 1px `border/default`, and `action/primary/hover` text; inactive items are transparent with a secondary-text color. Collapsed items require a tooltip (`title`) and accessible name.
- Buttons must hug their content by default using `w-fit`. Use the `Button` component's `fullWidth` prop only when the design explicitly requires a full-width button; do not achieve full width with a `w-full` class override.
- Always use the shared `src/components/ui/Modal.tsx` for dialogs instead of rebuilding overlay, panel, header, body, and footer markup. Use `sm` (400px), `md` (600px, default), or `lg` (800px); below 600px it renders as a bottom sheet. Pass footer actions through `footer` using the shared `Button` (secondary first, primary last), set `busy` while submitting so Escape and the close button are blocked, and link footer submit buttons to the form with `form="id"` (or keep the `<form>` around the submitted content) so Enter and submit continue to work. Do not duplicate focus trapping, focus restoration, Escape handling, or background scroll locking in callers.
- Reuse the project's existing styling architecture. Do not introduce a second styling system without approval.
- Map Figma semantic token names to code token names consistently.
- If token files are generated or exported, edit the canonical source (Figma) and regenerate them; do not hand-edit generated output (`src/styles/tokens.css`, `src/styles/tokens.meta.js`, `src/styles/typography.css`).
- Run `npm run tokens:check` before UI implementation and after token changes. If it reports drift, follow `docs/design-system/token-sync.md` rather than patching generated CSS.
- Do not scatter raw colour, spacing, radius, shadow, or typography values through component files when an approved token exists. Prefer semantic `ds-*` utilities or semantic CSS custom properties; do not redefine Tailwind's default spacing/color scales.
- Do not duplicate generated token values or Tailwind theme maps inside `tailwind.config.js` or React files. Breakpoints must stay literal media-query values; never use `var(...)` in an ordinary `@media` condition.
- Keep component APIs consistent with the Figma properties and variants.
- Avoid one-off component copies. Add a documented variant or propose a new shared component instead.
- Include accessible labels, keyboard behaviour, visible focus states, and appropriate semantic HTML.
- Implement loading, empty, error, disabled, and success states where the specification requires them.
- Do not change unrelated screens or global styling while implementing a single component unless the change is necessary and explained.
- Preserve existing application behaviour unless the requested task explicitly changes it.

## 10. Design-to-code quality check

Before marking work complete, verify:

- The correct approved Figma frame and viewport were used.
- Layout, alignment, spacing, dimensions, and typography match the specification.
- Colours, borders, radius, shadows, and icons use approved tokens.
- Component variants and interaction states match Figma.
- Text wrapping, truncation, and long values are handled correctly.
- Loading, empty, error, disabled, and success states are covered where applicable.
- Keyboard navigation and focus visibility work.
- Responsive behaviour follows the documented rules.
- No unnecessary duplicate components or unexplained hardcoded values were added.
- Existing project checks pass, or any failures are reported accurately.

When reporting a visual mismatch, state the screen/component, the observed difference, and the likely source. Do not say “pixel perfect” unless the comparison was actually performed.

## 11. Change management

A design-system change can affect multiple screens. Before changing a shared token or component:

1. Identify the reason for the change.
2. Find where the token or component is used in Figma and code, as far as the available tools allow.
3. Check the impact on existing screens.
4. Update the Figma specification and implementation in a coordinated change.
5. Record the change in `docs/design-system/changelog.md`, including date, reason, affected items, and migration notes.

Do not silently rename or remove tokens, component properties, or variants that may already be used by the application.

## 12. How to respond when information is missing

When a task cannot be completed accurately because the design system is incomplete, report:

- What is missing (for example, a disabled state, mobile layout, or semantic token).
- Where the missing information is needed.
- Which existing approved rule is closest, if any.
- A clearly labelled proposal, when useful.
- The decision required before the proposal becomes part of the standard.

Keep the implementation moving where safe by reusing approved patterns, but never present an assumption as an approved design decision.
