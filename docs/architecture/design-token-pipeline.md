# Design-Token Pipeline and Frontend Foundation

This reference describes the verified Figma-to-code token pipeline as of
2026-12-29. The operating procedure is in `docs/design-system/token-sync.md`;
the historical hardcoded-color audit is in `docs/design-system/token-audit.md`.

## Source of truth

- **Figma file:** `VPN Dashboard — Design System`, key
  `bmaIkylfvVZOvSIjeLE3Cj`.
- **Current export input:** `scripts/figma-export.json`.
- **Local collections (single mode each):**
  - `Primitives — Color` (`Value`): 44 variables, including the teal family.
  - `Semantic — Color` (`Light`): 55 variables, all aliasing primitive variables
    by Figma variable ID after normalization.
  - `Dimensions` (`Value`): 72 variables (4px-scale spacing, radius, border
    widths, controls, icons, containers, layout, breakpoints, grid columns/
    gutters/margins).
  - **Total:** **171 variables**.
- **Spacing scale:** 4px base (`space/1` = 4px; `space/2` = 8px; `space/4` =
  16px; `space/6` = 24px; through `space/24` = 96px).
- **Primary color:** teal **`#0097A9`** (primitive `teal/600`), exposed through
  `action/primary/default`, `focus/ring` (`teal/500`, `#12AABD`), and
  `text/link` (`teal/600`). Primary hover is `teal/700` (`#007A89`). Blue remains
  in the primitive palette and for informational status roles.
- **Text styles (separate from the 171-variable count):** 22 styles — 11 English
  `Roboto` styles (nine scale styles plus `English/Button` and
  `English/Button Large`, both 600 SemiBold) and 11 Myanmar
  `Noto Sans Myanmar` styles (nine scale styles plus `Myanmar/Button` 13px and
  `Myanmar/Button Large` 15px, both 600 SemiBold). Myanmar scale sizes are 1px
  smaller, all use 100% line height and zero letter spacing. The previous
  `Myanmar Sans Pro` mismatch is resolved in the export. The export records
  `leadingTrim: "CAP_HEIGHT"` on all 22 styles as metadata only; CSS does not
  consume it and instead applies `text-box: trim-both cap alphabetic` only to
  the 11 generated `.text-ds-myanmar-*` utilities, excluding native form
  controls (`text-box: normal`).
- **Effect styles (also separate from the variable count):** 1 `Button/Focus`
  focus-ring style, emitted as `--shadow-button-focus`.
- **No dark theme:** no dark-mode collection or mode exists in the export;
  semantic colors use the single `Light` mode.
- **Figma content was not modified** by the token-sync work: no variables,
  text styles, or components were created or changed.

## Export workflow

The Figma Variables REST API (`GET /v1/files/:key/variables/local`) is
documented as Enterprise-only, and this workspace does not have that access.
The repeatable method is therefore a **read-only local Figma plugin** at
`scripts/figma-export-plugin/` that runs inside the live file:

- Calls `figma.variables.getLocalVariableCollectionsAsync()`,
  `figma.variables.getLocalVariablesAsync()`, `figma.getLocalTextStylesAsync()`,
  and `figma.getLocalEffectStylesAsync()`.
- Exports local variables, text styles, and effect styles in the compact
  `collections` / `textStyles` / `effectStyles` shape for saving as
  `scripts/figma-export.json`, and downloads it as `figma-export.json`.
- Has `networkAccess.allowedDomains: ["none"]` and performs no writes to Figma.
- Sets `"enablePrivatePluginApi": true` in `manifest.json` so `figma.fileKey`
  is available. It checks `figma.fileKey` and fails clearly if unavailable.
- Requires a manual step: open the file in Figma Desktop, run the plugin, save
  the exported JSON over `scripts/figma-export.json`, then run the Node
  generator. No Figma access token is needed or stored.

The checked-in `scripts/figma-export.json` uses a compact shape
(`collections`, `textStyles`, `effectStyles`) with no `source` metadata. The
local plugin now emits this same compact shape, including `effectStyles`. The
generator normalizes it and supplies the recorded file key
`bmaIkylfvVZOvSIjeLE3Cj` for generated banners. It also accepts the legacy
plugin shape (`schemaVersion`, `source`, `collections`, `variables`,
`textStyles`) and validates `source.figmaFileKey` when present; the expected
key is overridable with the `FIGMA_FILE_KEY` shell environment variable (the
script does not load `.env` files) and fails loudly on missing, empty, null, or
mismatched keys for legacy exports.

## Generator and validation

`scripts/sync-figma-tokens.mjs` owns validation, deterministic generation, and
drift detection:

```bash
npm run tokens:sync   # validate snapshot, write generated files
npm run tokens:check  # validate and fail non-zero if generated files drift
```

Fail-loud checks include: expected collection names/modes/counts, local-only
collections, variable membership/types, single mode values, valid required
`codeSyntax.WEB` (`var(--...)`), alias targets/types/cycles, duplicate CSS
names, literal `px` breakpoints, and dimension classification. Inventory
mismatches produce visible warnings so live changes are reviewed rather than
silently accepted.

## Generated artifacts

**Do not edit these by hand.**

- `src/styles/tokens.css` — `DO NOT EDIT MANUALLY` banner with source file,
  file key, and regenerate/check commands. Contains 167 CSS custom properties
  for the 171 variables (four breakpoint variables are literal values) plus
  `--shadow-button-focus` for the effect style. All 55 semantic aliases are
  emitted as `var(--primitive-token)` rather than flattened values.
- `src/styles/typography.css` — separate generated metadata for the 22 text
  styles: font family stacks and per-style font size/weight/line-height/
  letter-spacing custom properties, including the English and Myanmar Button
  styles. It does not include text styles in the 171-variable count. It also
  emits the Myanmar-only `text-box` trim rules (excluding native
  `input`/`select`/`textarea` controls); its banner reports the current
  171-variable count.
- `src/styles/tokens.meta.js` — generated counts (3 collections, 171 variables,
  167 CSS custom properties, 4 breakpoint values, 22 text styles), ignored
  collections, Tailwind v3 theme maps, and the four literal breakpoint values
  (`600px`, `840px`, `1200px`, `1600px`). It contains no raw token values beyond
  literal breakpoint media-query values, and omits `exportedAt` so output is
  deterministic.

Value rules:

- Opaque colors from Figma 0–1 channels become uppercase `#RRGGBB`; translucent
  colors become `rgba(r, g, b, a)` (for example
  `--color-primitive-black-alpha-50: rgba(0, 0, 0, 0.5)` and semantic
  `--color-background-overlay: var(--color-primitive-black-alpha-50)`).
- Dimensions are classified by path: spacing, radius, border width, gutters,
  margins, and sizes emit `px`; `layout/grid/columns/*` emit unitless positive
  integers. Breakpoints stay literal `px` values because CSS custom properties
  cannot appear in ordinary `@media` conditions.

## Tailwind CSS v3 integration

Tailwind remains on v3 (`tailwindcss` `3.4.19`). `tailwind.config.js` imports
`tailwindTheme` from `src/styles/tokens.meta.js` and spreads it into
`theme.extend`, without overriding Tailwind defaults. The token-backed utility
namespace is non-breaking `ds-*`:

- Semantic colors: `bg-ds-background-canvas`, `text-ds-text-primary`,
  `bg-ds-action-primary-default`, `border-ds-border-default`,
  `ring-ds-focus-ring`, etc.
- Spacing/radius/border widths: `p-ds-*`, `m-ds-*`, `gap-ds-*`,
  `rounded-ds-*`, `border-ds-*`.
- Sizing: `h-ds-control-*`, `min-h-ds-control-*`, `size-ds-icon-*`,
  `max-w-ds-container-*`, `h-ds-layout-*` (including the preserved 80px
  `h-ds-layout-header-shell-current`).
- Grid and breakpoints: `grid-cols-ds-*` and `ds-medium:`, `ds-expanded:`,
  `ds-large:`, `ds-xlarge:` variants with literal pixel media queries.
- Typography: `font-ds-ui`, `font-ds-english`, `font-ds-myanmar`,
  `font-ds-regular`, `font-ds-medium`, `font-ds-semibold`, `font-ds-bold`, and
  style utilities such as `text-ds-english-body`, `text-ds-myanmar-body`,
  `text-ds-english-button`, `text-ds-english-button-large`,
  `text-ds-myanmar-button`, and `text-ds-myanmar-button-large`.
- Effect styles are emitted as `--shadow-button-focus` but are not currently
  mapped into `tailwindTheme`.

The unused v4 `@tailwindcss/vite` package was removed from
`package.json`/`package-lock.json`.

## Frontend foundation migration

- `src/index.css` imports `src/styles/tokens.css` and
  `src/styles/typography.css` and sets the global body to
  `var(--font-family-ui)`, `var(--color-background-canvas)`, and
  `var(--color-text-primary)`.
- `index.html` loads Roboto and Noto Sans Myanmar (weights 400–700) from
  Google Fonts. Fonts are externally hosted, not bundled.
- `src/index.css` and `index.html` contain no remaining hardcoded colors, and
  no direct hex/rgb/hsl literals remain in `src/**/*.{ts,tsx}`.
- Primary action, link, and focus blue classes were replaced with semantic teal
  variables (`--color-action-primary-default`, `--color-action-primary-hover`,
  `--color-focus-ring`, `--color-text-link`); informational/status blue and
  third-party Telegram/Messenger brand blues were preserved.
- `src/components/ui/Button.tsx` is the first shared React UI component. It
  provides `primary`, `secondary`, `tertiary`, and `danger` variants; default
  `size="responsive"` (`lg` styles below 600px, `md` at 600–1199px, `sm` at
  1200px and above via `min-[600px]:` / `min-[1200px]:` height, padding, and
  label typography rules) plus fixed `sm` (32px), `md` (40px), and `lg` (48px)
  overrides; optional `leadingIcon` and `trailingIcon` React nodes rendered at
  16px in the text color and hidden from assistive technology; a loading
  spinner that replaces `leadingIcon` while keeping `trailingIcon`; and default
  `type="button"`. Buttons use a 4px (`gap-1`) gap and size-specific horizontal
  padding (`sm` 12px/12px or 8px right with a trailing icon, `md` 16px/16px or
  12px, `lg` 20px/20px or 16px). It is used in `LoginScreen`, five pages
  (`PaymentsPage`, `CustomersPage`, `PlansPage`, `AccessKeysPage`,
  `SettingsPage`), and eight modal dialogs. Its styling is flat with a 4px
  radius (GitLab-inspired), semantic tokens for surfaces, action foregrounds,
  disabled state, borders, and focus ring (no hex fallbacks), and a 1px
  `--color-background-surface` + 3px `--color-focus-ring` ring on focus-visible
  and on enabled, non-loading `:active`. Labels use the generated
  `English/Button` / `English/Button Large` text styles (600 weight) or the
  Myanmar equivalents when `lang` or the app language context is `my`. For
  Myanmar, a `<span>` wraps the label and carries the typography and vertical
  trim; the flex `<button>` itself is not trimmed.
  Variant, base, icon-wrapper, and state classes are shared with `IconButton`
  through `src/components/ui/buttonStyles.ts`.
- `src/components/ui/IconButton.tsx` is the shared icon-only action component.
  It requires `icon` and `aria-label` props and accepts `dropdown`, `variant`
  (default `primary`), `size` (default `responsive`), `loading`, and native
  button props with default `type="button"`. The main icon and optional
  `chevron-down` render at 16px with a 4px (`gap-1`) gap and are hidden from
  assistive technology. Without `dropdown` the button is an exact square:
  `sm` 32px, `md` 40px, `lg` 48px; with `dropdown`, padding is `sm`
  `pl-2 pr-1`, `md` `pl-3 pr-2`, `lg` `pl-4 pr-3`. Responsive sizing maps `lg`
  below 600px, `md` at 600–1199px, and `sm` at 1200px and above. Loading
  replaces the main icon with a 16px spinner while preserving any dropdown
  chevron, sets `aria-busy`, and disables clicks. Focus-visible, pressed-ring,
  and disabled styling come from the shared `Button` helper/variant classes.
  It migrated 40 icon-only buttons across UI, layout, modals, messaging, and
  pages; text-bearing controls remain `Button` or native buttons.
- Component migration is otherwise intentionally incremental. Historical audit
  totals (full tables in `docs/design-system/token-audit.md`) describe the
  earlier pre-Button snapshot and are left unchanged:
  - 84 unique Tailwind palette classes / 865 occurrences remained at audit time.
  - 49 classes / 706 uses were confirmed exact Figma token matches.
  - 14 classes / 19 uses were intentional one-off/context colors with no
    approved token.
  - 21 classes / 140 uses were unresolved palette values with no exact token
    match.
  - `src/App.css` is unused by any entry point and references undefined legacy
    variables (`--accent`, `--border`, `--text-h`, etc.); preserved untouched
    and documented as unresolved.

## Verification

- `npm run tokens:check` passes with the checked-in snapshot: 3 collections
  (Primitives — Color: 44, Semantic — Color: 55, Dimensions: 72), 171 variables
  (167 CSS custom properties + 4 literal breakpoints), 22 text styles, snapshot
  hash `756b8a71063a`.
- Generator behavior verified in earlier implementation: idempotent repeated
  sync, drift detection with non-zero exit and line diff, and negative
  validation for duplicate CSS names, unresolved aliases, and unsupported
  variable types.
- Tailwind v3 compiles the `ds-*` utilities, grid columns, typography, and
  breakpoint variants; run `npm run build`, `npm run lint`, and
  `npm run test:messaging` after application changes.

## Limitations and next steps

- **Manual Figma export:** required for every Figma token change until
  Enterprise REST Variables access is available.
- **Plugin UI in Figma Desktop:** the plugin's import/download UI should be
  verified on the next export. If Figma requires a workspace-assigned plugin ID,
  replace only the `id` field in `manifest.json`.
- **Vertical trim:** the export records `leadingTrim: "CAP_HEIGHT"` metadata on
  all 22 styles; CSS applies `text-box: trim-both cap alphabetic` to the 11
  Myanmar text-style utilities only and restores `text-box: normal` on native
  `input`/`select`/`textarea` controls (Chromium clips Myanmar glyph ink and
  Firefox shifts text when trim is applied to native controls). No padding or
  translate offsets are used. Chrome 159, Brave 159, and Firefox 162 verified;
  Safari 27.2 unverified because remote automation is disabled. Native
  Chromium `<select>` still computes `line-height: normal`, and Firefox computes
  its own input line height despite the 100% generated utility.
- **Button effects:** `Button/Focus` is exported as `--shadow-button-focus`;
  the Button currently mirrors the focus-visible ring with semantic tokens
  rather than consuming the generated shadow property.
- **Broad component migration:** remaining palette/typography classes await
  component-scoped work; see `docs/design-system/05-step-by-step-next-actions.md`.
- **Hosted fonts:** offline or restricted-network deployments need a
  self-hosted font decision.
