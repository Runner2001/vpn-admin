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

The live Figma export on 2026-12-28 confirmed that all 11 Myanmar text styles now use `Noto Sans Myanmar` with the correct 1px-smaller scale sizes, 100% line height, and 0 letter spacing, including Myanmar Button and Button Large. The English Roboto styles are unchanged. The previous `Myanmar Sans Pro` mismatch is resolved; see `03-typography.md` and `token-sync.md` before changing the styles again.

The current export has 22 text styles: the nine English scale styles plus English Button and Button Large, and the nine Myanmar scale styles plus Myanmar Button and Button Large. When text styles change in Figma, refresh `scripts/figma-export.json` through the documented export step and run `npm run tokens:sync` / `npm run tokens:check`.

## Step 3 — Verify vertical trim

Implemented for Myanmar on 2026-12-31: `npm run tokens:sync` emits `text-box: trim-both cap alphabetic` for the 11 generated `.text-ds-myanmar-*` utilities (English unchanged); native `input`/`select`/`textarea` controls are excluded (`text-box: normal`) because Chromium clips Myanmar glyph ink and Firefox shifts text when trim is applied to native controls. `Button` applies the Myanmar typography and trim to a label `<span>` rather than the flex button. Chrome 159, Brave 159, and Firefox 162 were verified at 390px and 1920px; Safari 27.2 could not be automated because remote automation is disabled. The Figma export records `leadingTrim: "CAP_HEIGHT"` on all 22 styles as metadata only. See `03-typography.md` and the 2026-12-31 changelog entry. Remaining follow-up: verify Safari and decide whether long wrapping Button labels should grow beyond fixed control heights.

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

On `04 — Components`, `Button` is the first implemented component (see `component-inventory.md` for its verified code status). Continue with foundations and states for:
- Buttons (verify current implementation against Figma)
- Text fields
- Selects
- Checkboxes and radio controls
- Icon buttons (implemented in code as `IconButton`; see `component-inventory.md`)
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
- `scripts/figma-export.json` — current machine-generated Figma export input (171 variables, 22 text styles, 1 effect style).
- `src/styles/tokens.css` — generated CSS custom properties and effect shadow from the Figma export (do not hand-edit).
- `src/styles/typography.css` — generated separate text-style metadata for the 22 text styles plus the Myanmar-only vertical trim rules (do not hand-edit).
- `src/styles/tokens.meta.js` — generated Tailwind v3 theme maps and literal breakpoints (do not hand-edit).
- `tailwind.config.js` — imports the generated theme maps while remaining on Tailwind v3.
- `src/index.css` — imports generated styles and uses semantic global tokens.
- `scripts/sync-figma-tokens.mjs` / `scripts/figma-export-plugin/` — sync/check generator and read-only Figma export workflow; see `token-sync.md`.
- `src/components/ui/Button.tsx` — shared text/action button using generated semantic tokens and English/Myanmar Button text styles; see `component-inventory.md` for status.
- `src/components/ui/IconButton.tsx` — shared icon-only button with required `icon`/`aria-label`, optional `dropdown`, responsive/fixed sizes, and loading spinner; shares variant and state classes with `Button` via `src/components/ui/buttonStyles.ts`; see `component-inventory.md` for status.
- `src/components/ui/buttonStyles.ts` — shared Button/IconButton variant, base, icon-wrapper, and focus-visible/pressed/disabled state classes.
- `token-audit.md` — historical component palette audit and unresolved legacy `src/App.css` references.

`Button` and `IconButton` exist as shared components; other shared React components remain to be built. Consume semantic tokens rather than arbitrary colors and dimensions. Before changing UI files, inspect the current repository state and run `npm run tokens:check`; do not overwrite existing styles or configuration blindly.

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
- Update the relevant document in `docs/design-system/`, including `docs/design-system/changelog.md` for approved changes.
- Update the Figma page if a design decision changed.
- Record decisions and unresolved questions.
- Separate approved decisions from proposals.
- State which checks were actually run.
- Leave the next agent a clear next action.
- End the task with a handoff note in `docs/` as required by `AGENTS.md`.

## Figma tool workflow note

When using the Figma integration, load its required skills before each Figma editing call. At minimum, follow the installed `figma-use` and `figma-generate-library` instructions for design-system work. Inspect existing pages, variables, styles, and components before creating or modifying anything. Reuse the existing Figma file and session where available.
