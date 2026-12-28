# 05 — Step-by-Step Continuation Plan

Use this file as the task checklist for the next agent. Work in order and report what was actually completed. Do not skip ahead or claim a step is complete without verification.

## Step 1 — Reopen and inspect the Figma file

Figma: https://www.figma.com/design/bmaIkylfvVZOvSIjeLE3Cj

Confirm the seven pages exist:

1. `00 — Read Me`
2. `01 — Foundations`
3. `02 — Variables & Tokens`
4. `03 — Typography`
5. `04 — Components`
6. `05 — Patterns`
7. `06 — Documentation`

Do not recreate pages or collections that already exist.

## Step 2 — Verify Noto Sans Myanmar styles (resolved in live file)

The live Figma export on 2026-12-28 confirmed that all nine Myanmar text styles now use `Noto Sans Myanmar` with the correct 1px-smaller sizes, 100% line height, and 0 letter spacing. The English Roboto styles are unchanged. The previous `Myanmar Sans Pro` mismatch is resolved; see `03-typography.md` and `token-sync.md` before changing the styles again.

When text styles change in Figma, refresh `scripts/figma-tokens.export.json` through the documented export step and run `npm run tokens:sync` / `npm run tokens:check`.

## Step 3 — Verify vertical trim

The user requested both top and bottom vertical trim. Investigate the actual Figma capability and whether it applies to text styles, text nodes, or only certain rendering contexts.

- If supported, apply it consistently and verify.
- If unsupported, document the limitation and propose a code-side equivalent only if it can be validated.
- Do not report the trim as complete based on a description field alone.

## Step 4 — Review foundations and token collections

Inspect the existing collections before making changes:

- `Primitives — Color`
- `Semantic — Color`
- `Dimensions`

Verify:
- Semantic colors alias primitive variables.
- Token names follow the agreed naming convention.
- Dimension values match `02-foundations-and-tokens.md` and `04-layout-and-controls.md`.
- No duplicate collections or variables are created.
- Figma variable scopes and code syntax remain appropriate.

Ask the user before changing any established token value that is not clearly a correction.

## Step 5 — Complete the Foundations page

On `01 — Foundations`, create or refine a clear visual reference for:
- Color families and semantic roles.
- Spacing scale.
- Radius scale.
- Border-width scale.
- Responsive breakpoints and grid.
- Control and icon sizes.

The page should visually explain the system, not just list variable names. Reuse the existing Figma variables rather than hardcoding separate color values.

## Step 6 — Complete the Variables & Tokens page

On `02 — Variables & Tokens`, document:
- Collection names and modes.
- Primitive-to-semantic alias structure.
- Token naming convention.
- CSS naming convention.
- Breakpoint exception for media queries.
- How approved Figma values map into CSS and Tailwind.

## Step 7 — Complete the Typography page

On `03 — Typography`, ensure the page clearly shows:
- English Roboto scale.
- Myanmar Noto Sans Myanmar scale.
- Weight mapping.
- 100% line height.
- Vertical-trim status.
- Side-by-side English and Myanmar samples at corresponding sizes.

The Myanmar font correction is verified in the live styles; the page still needs visual review before it is marked complete.

## Step 8 — Define component foundations

On `04 — Components`, begin with foundations and states for:
- Buttons
- Text fields
- Selects
- Checkboxes and radio controls
- Icon buttons
- Cards
- Dialogs
- Tabs
- Toasts
- Empty and loading states

For each component, define variants, sizes, states, spacing, accessibility behavior, and responsive considerations. Avoid creating an exhaustive component library before the foundations are approved.

## Step 9 — Define common patterns

On `05 — Patterns`, document reusable dashboard patterns such as:
- Page header and actions
- Search/filter toolbar
- Data table/list
- Form layout
- Confirmation dialog
- Empty state
- Loading state
- Feedback/notification

Use real VPN Dashboard workflows as examples, but do not expose secrets, credentials, customer data, or production-sensitive details.

## Step 10 — Prepare developer documentation

On `06 — Documentation`, describe the handoff from Figma to code.

Current code files:
- `src/styles/tokens.css` — generated CSS custom properties from the live Figma snapshot (do not hand-edit).
- `src/styles/typography.css` — generated separate text-style metadata (do not hand-edit).
- `src/styles/tokens.meta.js` — generated Tailwind v3 theme maps and literal breakpoints (do not hand-edit).
- `tailwind.config.js` — imports the generated theme maps while remaining on Tailwind v3.
- `src/index.css` — imports generated styles and uses semantic global tokens.
- `scripts/sync-figma-tokens.mjs` / `scripts/figma-export-plugin/` — sync/check generator and read-only Figma export workflow; see `token-sync.md`.
- `token-audit.md` — remaining component palette values and unresolved legacy `src/App.css` references.

Shared React components have not been created yet. Consume semantic tokens rather than arbitrary colors and dimensions when implementation begins. Before changing UI files, inspect the current repository state and run `npm run tokens:check`; do not overwrite existing styles or configuration blindly.

## Step 11 — Implement a small pilot

Only after the user approves foundations and component direction:

1. Inspect the current Customers or Payments page.
2. Choose one representative component or pattern.
3. Implement using tokens and shared components.
4. Preserve existing product behavior and data flows.
5. Check desktop, tablet, and mobile widths.
6. Check keyboard navigation, focus visibility, labels, and hit areas.
7. Run the existing tests: `node --test vercel/test/*.test.mjs`.
8. Review the diff before expanding to other pages.

## Step 12 — Keep the handoff current

At the end of each meaningful work session:
- Update the relevant document in `docs/design-system/`.
- Update the Figma page if a design decision changed.
- Record decisions and unresolved questions.
- Separate approved decisions from proposals.
- State which checks were actually run.
- Leave the next agent a clear next action.

## Figma tool workflow note

When using the Figma integration, load its required skills before each Figma editing call. At minimum, follow the installed `figma-use` and `figma-generate-library` instructions for design-system work. Inspect existing pages, variables, styles, and components before creating or modifying anything. Reuse the existing Figma file and session where available.
