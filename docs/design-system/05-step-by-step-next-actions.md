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

## Step 2 — Resolve Noto Sans Myanmar availability

This is the most important outstanding item.

1. Refresh/reopen the Figma file and editing session.
2. Query the available fonts in the active Figma session.
3. Search the returned font families for `Noto Sans Myanmar` and inspect the available styles.
4. If it is available, update the nine existing Myanmar text styles in place.
5. If it is not available, stop and report exactly what the session exposes. Do not silently use Myanmar Sans Pro or Padauk.
6. After updating, verify all nine styles and test real Myanmar sample text.

Preserve:
- Caption 12px
- Body Small 13px
- Body 15px
- Title Small 17px
- Title 19px
- Heading Small 22px
- Heading 25px
- Heading Large 28px
- Display 31px
- Line height 100%
- Letter spacing 0

Keep the English Roboto styles unchanged.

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

Do not mark the page complete until the Myanmar font is corrected and verified.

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

Planned code files:
- `src/styles/tokens.css` — generated/synchronized CSS custom properties.
- Tailwind v3 configuration — map semantic tokens into theme values.
- Shared React components — consume semantic tokens rather than arbitrary colors and dimensions.

Before creating or editing these files, inspect the current repository state. Do not overwrite existing styles or configuration blindly.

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
