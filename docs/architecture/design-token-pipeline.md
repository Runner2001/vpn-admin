# Design-Token Pipeline and Frontend Foundation

This reference describes the verified Figma-to-code token pipeline as of
2026-12-28. The operating procedure is in `docs/design-system/token-sync.md`;
the remaining hardcoded-color audit is in `docs/design-system/token-audit.md`.

## Source of truth

- **Figma file:** `VPN Dashboard — Design System`, key
  `bmaIkylfvVZOvSIjeLE3Cj`.
- **Local collections (single mode each):**
  - `Primitives — Color` (`Value`): 37 variables.
  - `Semantic — Color` (`Light`): 55 variables, all aliasing primitive variables
    by Figma variable ID.
  - `Dimensions` (`Value`): 69 variables (spacing, radius, border widths,
    controls, icons, containers, layout, breakpoints, grid columns/gutters/
    margins).
  - **Total:** 161 variables, matching the recorded baseline inventory with no
    unexpected local or remote collections.
- **Text styles (separate from the 161-variable count):** 18 styles — 9 English
  `Roboto`, 9 Myanmar `Noto Sans Myanmar`, Myanmar sizes 1px smaller, 100%
  line height, 0 letter spacing. The previous `Myanmar Sans Pro` mismatch is
  resolved in the live file.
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
  `figma.variables.getLocalVariablesAsync()`, and
  `figma.getLocalTextStylesAsync()`.
- Writes `scripts/figma-tokens.export.json`.
- Has `networkAccess.allowedDomains: ["none"]` and performs no writes to Figma.
- Sets `"enablePrivatePluginApi": true` in `manifest.json` so `figma.fileKey`
  is available. It records `figma.fileKey` in `source.figmaFileKey` and fails
  clearly if the key is unavailable; it does not emit `null`.
- Requires a manual step: open the file in Figma Desktop, run the plugin, save
  the exported JSON over `scripts/figma-tokens.export.json`, then run the Node
  generator. No Figma access token is needed or stored.

The sync script validates `source.figmaFileKey` against
`bmaIkylfvVZOvSIjeLE3Cj` (overridable with the `FIGMA_FILE_KEY` shell
environment variable; the script does not load `.env` files) and fails loudly
on missing, empty, null, or mismatched keys.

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
  file key, and regenerate/check commands. Contains 157 CSS custom properties
  using Figma `codeSyntax.WEB` names. All 55 semantic aliases are emitted as
  `var(--primitive-token)` rather than flattened values.
- `src/styles/typography.css` — separate generated metadata for the 18 text
  styles: font family stacks and per-style font size/weight/line-height/
  letter-spacing custom properties. It does not include text styles in the
  161-variable count and does not claim vertical trim.
- `src/styles/tokens.meta.js` — generated counts, ignored collections,
  Tailwind v3 theme maps, and the four literal breakpoint values (`600px`,
  `840px`, `1200px`, `1600px`). It contains no raw token values beyond literal
  breakpoint media-query values, and omits `exportedAt` so output is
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
  style utilities such as `text-ds-english-body` / `text-ds-myanmar-body`.

The unused v4 `@tailwindcss/vite` package was removed from
`package.json`/`package-lock.json`.

## Frontend foundation migration

- `src/index.css` imports `src/styles/tokens.css` and
  `src/styles/typography.css` and sets the global body to
  `var(--font-family-ui)`, `var(--color-background-canvas)`, and
  `var(--color-text-primary)`.
- `index.html` loads Roboto and Noto Sans Myanmar (weights 400–700) from the
  confirmed Google Fonts URL. Fonts are externally hosted, not bundled.
- `src/index.css` and `index.html` contain no remaining hardcoded colors, and
  no direct hex/rgb/hsl literals remain in `src/**/*.{ts,tsx}`.
- Component migration is intentionally incremental and not broadly performed.
  Audit totals (full tables in `docs/design-system/token-audit.md`):
  - 84 unique Tailwind palette classes / 865 occurrences remain in components.
  - 49 classes / 706 uses are confirmed exact Figma token matches (including
    `bg-black/50` matching the 50% overlay token).
  - 14 classes / 19 uses are intentional one-off/context colors with no
    approved token (provider accents, purple KPI/AI accents, translucent
    surfaces/rings).
  - 21 classes / 140 uses are unresolved palette values with no exact token
    match and were not remapped to near neighbors.
  - `src/App.css` is unused by any entry point and references undefined legacy
    variables (`--accent`, `--border`, `--text-h`, etc.); preserved untouched
    and documented as unresolved.

## Verification

- Idempotency: repeated `npm run tokens:sync` produced identical file hashes.
- Drift check: `npm run tokens:check` passes with a valid snapshot key; a
  simulated edit to `tokens.css` was detected with a non-zero exit and a line
  diff.
- Negative validation rejected duplicate CSS names, unresolved aliases, and
  unsupported variable types.
- Independent comparison matched all 157 declarations, 55 aliases, 4
  breakpoints, and 18 text styles against the snapshot, including canvas
  `#F9FAFB`, text `#1E293B`, provisional primary `#2563EB`, spacing 8/16/24px,
  radii 2/4/8px, standard button 40px, header 80px, overlay
  `rgba(0, 0, 0, 0.5)`, and breakpoints 600/840/1200/1600px.
- Tailwind v3 probe compiled the `ds-*` utilities, grid columns, and breakpoint
  variants; `npm run build` passed; the compiled bundle included token
  declarations, font variables, global body rules, and 0 unresolved app
  custom-property references.
- Lint exited 0 (pre-existing warnings only) and `npm run test:messaging`
  passed 28/28.

## Current snapshot caveat

The `scripts/figma-tokens.export.json` snapshot on disk at the time of this
summary was produced by a pre-reload plugin run and contains
`source.figmaFileKey: null`. The generator now correctly rejects it, so
`npm run tokens:check` fails until the snapshot is re-exported through the
reloaded plugin (with `enablePrivatePluginApi: true`). Do not hand-edit the
snapshot to bypass the identity check.

## Limitations and next steps

- **Manual Figma export:** required for every Figma token change until
  Enterprise REST Variables access is available.
- **Plugin UI in Figma Desktop:** the snapshot was captured programmatically
  through the authenticated Figma context using the same Plugin API; verify the
  plugin's import/download UI on the next export. If Figma requires a
  workspace-assigned plugin ID, replace only the `id` field in `manifest.json`.
- **Vertical trim:** mentioned in Figma style descriptions but not available in
  exported style metadata and not implemented or claimed in CSS.
- **Broad component migration:** remaining palette/typography classes await
  component-scoped work; see `docs/design-system/05-step-by-step-next-actions.md`.
- **Hosted fonts:** offline or restricted-network deployments need a
  self-hosted font decision.
