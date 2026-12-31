# Design Token Synchronization

## Current status

The frontend token pipeline is implemented and connected.

- The current Figma export has three approved local collections, **171 variables** total, **22 text styles**, and **1 effect style**.
- `scripts/sync-figma-tokens.mjs` validates the machine-generated Figma export at `scripts/figma-export.json` and generates the canonical CSS token files, the separate typography artifact, and the Tailwind v3 theme metadata.
- The sync is idempotent and has a drift-check mode.
- **The workflow is not a one-command live fetch.** The Figma Variables REST API is documented as limited to Enterprise plans, and the current workspace does not have that access. A read-only local Figma plugin performs the live export through the Figma Plugin API, and a person must run that export action and save its JSON before running the generator. See [Export method and access](#export-method-and-access).

## Live Figma source

- **File:** `VPN Dashboard — Design System`
- **File key:** `bmaIkylfvVZOvSIjeLE3Cj`
- **Current input:** `scripts/figma-export.json`
- **Last verified:** 2026-12-31; `npm run tokens:check` passes with snapshot hash `756b8a71063a`

| Collection | Mode | Exported variables | Emitted CSS custom properties | Notes |
|---|---|---:|---:|---|
| `Primitives — Color` | `Value` | 44 | 44 | Raw colors, including the teal family and `black-alpha-50` as `rgba(0, 0, 0, 0.5)` |
| `Semantic — Color` | `Light` | 55 | 55 | All variables alias primitive variables and are emitted as `var(--target)` references |
| `Dimensions` | `Value` | 72 | 68 | Spacing, radius, border width, controls, icons, containers, layout, and grid values; 4 breakpoints are literal media-query values. Spacing uses the 4px scale (`space/1` = 4px) |
| **Total variables** |  | **171** | **167** | Four literal breakpoints are exposed in `tokens.meta.js` and are not emitted as CSS custom properties |

The export matches the current baseline: 3 collections, 171 variables. No unexpected local or remote collections were present during the export.

The primary color is teal **`#0097A9`** (primitive `teal/600`), used through the semantic `action/primary`, `focus/ring`, and `text/link` aliases. The earlier provisional blue primary is gone; blue remains for informational roles such as `status/info/*`.

**Text styles** are separate from the 171 variables. The export has 22 text styles, emitted into the separate typography artifact and not counted as variables:

- 11 English styles using `Roboto`: the nine scale styles (Caption through Display) plus `English/Button` (14px SemiBold) and `English/Button Large` (16px SemiBold).
- 11 Myanmar styles using `Noto Sans Myanmar`: the nine scale styles, each 1px smaller than the corresponding English scale style, plus `Myanmar/Button` (13px SemiBold) and `Myanmar/Button Large` (15px SemiBold).
- All use 100% line height and zero letter spacing.
- The export records `leadingTrim: "CAP_HEIGHT"` on all 22 styles as Figma metadata; the generator and CSS do not consume that field. The generated CSS applies `text-box: trim-both cap alphabetic` only to the 11 `.text-ds-myanmar-*` utilities (English unchanged), and restores `text-box: normal` on native `input`, `select`, and `textarea` controls.
- The refreshed export also sets input control dimension tokens to compact 32px / standard 40px / comfortable 48px in `src/styles/tokens.css`.

**Effect styles** are also outside the variable count. One `Button/Focus` focus-ring style is exported and rendered as a `--shadow-button-focus` custom property in `src/styles/tokens.css`:

- `Button/Focus` → `--shadow-button-focus`

The flat `Button` implements its focus-visible ring with semantic `--color-background-surface` and `--color-focus-ring` tokens; its documented behavior and status are in `component-inventory.md`.

No dark-mode collection or mode exists in the current export; only single-mode collections are accepted by the generator.

## Export method and access

The Figma Variables REST API (`GET /v1/files/:key/variables/local`) is documented by Figma as limited to Enterprise plans. The current workspace is not on that plan, so the supported repeatable method for this repository is:

1. A read-only local Figma development plugin at `scripts/figma-export-plugin/`.
2. It calls the Figma Plugin API from inside the live file:
   - `figma.variables.getLocalVariableCollectionsAsync()`
   - `figma.variables.getLocalVariablesAsync()`
   - `figma.getLocalTextStylesAsync()`
   - `figma.getLocalEffectStylesAsync()`
3. Save the generated JSON as `scripts/figma-export.json`.

The checked-in `scripts/figma-export.json` uses the compact export shape:

- `collections[]` with `name`, `modes`, and `variables[]` (`name`, `type`, `web`, and `values` keyed by mode name; aliases are recorded by variable name).
- `textStyles[]` with flat fields such as `name`, `fontFamily`, `fontStyle`, `fontSize`, `lineHeight`, `letterSpacing`, and `leadingTrim`.
- `effectStyles[]` with `name` and `effects[]`.

This compact shape does not include a `source` object or `exportedAt`; the generator normalizes it and supplies the recorded Figma file key `bmaIkylfvVZOvSIjeLE3Cj` and file name for validation. The local plugin writes this compact shape, including `effectStyles`, and downloads it as `figma-export.json`. The generator also accepts the legacy plugin shape (`schemaVersion`, `source`, `collections`, `variables`, `textStyles`) for backward compatibility and validates `source.figmaFileKey` when present.

Access requirements and limitations:

- **Manual step required:** refreshing from Figma is not automatic. It requires opening the file in Figma Desktop, running the read-only local plugin, and saving the exported JSON as `scripts/figma-export.json`.
- **No Figma access token is used by the sync script.** `FIGMA_ACCESS_TOKEN` is not needed and no token is stored in this repository.
- **File-key validation:** the local plugin reads `figma.fileKey` and fails clearly if it is unavailable; `scripts/figma-export-plugin/manifest.json` sets `"enablePrivatePluginApi": true` so the local/private plugin can access it. The compact export does not include a `source` block, so the generator supplies the recorded key for generated banners. For legacy exports the sync script rejects a missing/empty/mismatched `source.figmaFileKey`. The expected key is `bmaIkylfvVZOvSIjeLE3Cj` (overridable via the `FIGMA_FILE_KEY` environment variable). The Node script does not load `.env` files; pass an override in the shell when needed. No credentials belong in `.env.example`.
- The plugin has `networkAccess.allowedDomains: ["none"]`, is read-only, and does not modify variables, text styles, components, or the Figma file.
- The REST API is not used in this workflow. No token or secret should be added to the plugin UI or committed files.

## Commands

| Command | Purpose |
|---|---|
| `npm run tokens:sync` | Validate `scripts/figma-export.json` and write/update the generated files. Running it twice with the same snapshot produces no meaningful diff. |
| `npm run tokens:check` | Validate the snapshot, regenerate in memory, and exit non-zero if any generated file is missing or out of date. Use this before UI work and in review/CI. |
| `node scripts/sync-figma-tokens.mjs --input <path>` | Run the same generator against an alternate snapshot path. |
| `node scripts/sync-figma-tokens.mjs --check --input <path>` | Check generated output against an alternate snapshot path. |

## Generated files and ownership

These files are generated from the Figma export. **Do not edit them manually.**

- `src/styles/tokens.css` — canonical CSS custom properties. Includes a `DO NOT EDIT MANUALLY` banner with the Figma source, file key, regenerate command, and check command. Preserves the exact `codeSyntax.WEB` custom-property names from Figma. Semantic aliases are emitted as `var(--primitive-token)`, not flattened hex values. It also emits the `--shadow-button-focus` effect property.
- `src/styles/typography.css` — separate generated typography metadata for the 22 text styles. Exposes font families and per-style custom properties, including `--typography-english-button-*`, `--typography-english-button-large-*`, `--typography-myanmar-button-*`, and `--typography-myanmar-button-large-*`. It does not mix text styles into the 171-variable count.
- `src/styles/tokens.meta.js` — generated metadata consumed by `tailwind.config.js`: source, counts (`171` variables, `167` CSS custom properties, `4` breakpoint values, `22` text styles), ignored collections, literal breakpoint values, and namespaced Tailwind v3 theme maps. It contains no raw Figma color or dimension values except the literal breakpoint media-query values.

Inputs and hand-maintained files:

- `scripts/figma-export.json` — machine-generated export input from the live Figma file. Keep it checked in so `tokens:check` can compare generated files and builds are reproducible. Do not hand-edit token values. Refresh it through the Figma export step.
- `scripts/figma-export-plugin/` — read-only local Figma plugin source and usage notes.
- `scripts/sync-figma-tokens.mjs` — generator, validation, and drift-check logic.
- `tailwind.config.js` — hand-maintained configuration that imports the generated `tailwindTheme`. Do not duplicate token values here.
- `src/index.css` — imports the generated token stylesheets and applies the semantic global foundation.
- `index.html` — loads the approved hosted fonts (see `03-typography.md`).

## Naming, aliases, and value rules

- CSS custom-property names come from each variable's `codeSyntax.WEB` value (`var(--...)`). The generator does not invent alternate names.
- Semantic variables resolve aliases by Figma variable ID (the compact shape maps aliases by variable name during normalization). An alias must point to an exported token of the same type with a valid CSS custom property; unresolved aliases, cycles, duplicate CSS names, malformed code syntax, unsupported variable types, missing modes/values, and invalid dimension paths fail the sync with a non-zero exit.
- Colors are converted from Figma's 0–1 channels to uppercase hex when opaque, or `rgba(r, g, b, a)` when translucent, preserving alpha. The current export includes `--color-primitive-teal-600: #0097A9`, `--color-primitive-black-alpha-50: rgba(0, 0, 0, 0.5)`, and semantic `--color-background-overlay: var(--color-primitive-black-alpha-50)`.
- Dimension tokens are classified by path, not by blindly appending `px`:
  - `space/*`, `radius/*`, `border/width/*`, `layout/grid/gutter/*`, `layout/grid/margin/*`, `size/*`, and `size/layout/*` are emitted in `px`. Spacing follows the approved 4px scale: `space/0` = 0, `space/1` = 4, `space/2` = 8, `space/3` = 12, `space/4` = 16, `space/5` = 20, `space/6` = 24, `space/8` = 32, `space/10` = 40, `space/12` = 48, `space/14` = 56, `space/16` = 64, `space/20` = 80, and `space/24` = 96.
  - `layout/grid/columns/*` are unitless positive integers and are also mapped to Tailwind `grid-template-columns` values via `repeat(var(--...), minmax(0, 1fr))`.
- Breakpoints (`layout/breakpoint/medium-min`, `expanded-min`, `large-min`, `xlarge-min`) must have literal `px` values in `codeSyntax.WEB`. They are kept as literal values in `tokens.meta.js` (`600px`, `840px`, `1200px`, `1600px`) and are never emitted as invalid `var(...)` media-query conditions.
- Unsupported/missing/malformed required tokens fail loudly. Counts or modes that differ from the recorded baseline produce visible warnings so a live Figma change is reviewed rather than silently ignored; if the live inventory changes, update the baseline expectations and documentation deliberately.
- Generated output is deterministic: it sorts tokens by collection and token name and does not embed the export timestamp in generated files, so syncing the same snapshot twice creates no diff.

## Tailwind CSS v3 integration

Tailwind remains on v3 (`tailwindcss` `^3.4.19`). `tailwind.config.js` imports `tailwindTheme` from `src/styles/tokens.meta.js` and spreads it into `theme.extend`. Default Tailwind utilities are not redefined, so existing classes keep their prior behavior. New token-backed utilities use the `ds-` namespace:

- Semantic colors (for example `bg-ds-background-canvas`, `text-ds-text-primary`, `bg-ds-action-primary-default`, `border-ds-border-default`, `ring-ds-focus-ring`).
- Spacing (`p-ds-*`, `m-ds-*`, `gap-ds-*`, etc.) and grid gutter/margin values.
- Radius (`rounded-ds-*`) and border widths (`border-ds-*`, e.g. `border-ds-1`).
- Control heights/min-heights (`h-ds-control-*`, `min-h-ds-control-*`), icon sizes (`size-ds-icon-*`, `h-ds-icon-*`, `w-ds-icon-*`), container sizes (`max-w-ds-container-*`, `w-ds-container-*`), and layout heights (`h-ds-layout-*`, including the preserved 80px `h-ds-layout-header-shell-current`).
- Grid columns (`grid-cols-ds-compact`, `grid-cols-ds-medium`, etc.) and breakpoint variants (`ds-medium:`, `ds-expanded:`, `ds-large:`, `ds-xlarge:`), with literal pixel breakpoints.
- Typography: `font-ds-ui`, `font-ds-english`, `font-ds-myanmar`, `font-ds-regular`, `font-ds-medium`, `font-ds-semibold`, `font-ds-bold`, and style utilities such as `text-ds-english-body`, `text-ds-myanmar-body`, `text-ds-english-button`, `text-ds-english-button-large`, `text-ds-myanmar-button`, and `text-ds-myanmar-button-large` (with line-height and letter-spacing from the generated style metadata).
- Effect styles are available as CSS custom properties (`--shadow-button-focus`) but are not currently mapped into `tailwindTheme`.

Breakpoint values are valid in Tailwind screens and compiled media queries; CSS custom properties are not used inside `@media`.

## Exact refresh workflow after Figma changes

1. Open the `VPN Dashboard — Design System` file in Figma Desktop.
2. First time only: **Plugins → Development → Import plugin from manifest…** and select `scripts/figma-export-plugin/manifest.json`. The manifest includes `"enablePrivatePluginApi": true`; after changing the manifest or plugin code, close the plugin and reload/reimport through **Plugins → Development → Manage plugins in development…** (remove, then import the manifest again) or restart Figma Desktop.
3. Run **Plugins → Development → VPN Dashboard Token Export**. If it reports that `figma.fileKey` is unavailable, confirm the updated manifest is loaded and the file is the saved live Figma file before exporting.
4. Choose **Download JSON** and save the downloaded `figma-export.json` as `scripts/figma-export.json` in the repository (or use **Copy JSON** and replace the file contents).
5. Run `npm run tokens:sync`.
6. Review the diff in `src/styles/tokens.css`, `src/styles/typography.css`, and `src/styles/tokens.meta.js`, and update any docs or UI that depend on approved changes.
7. Run `npm run tokens:check`.
8. Run `npm run build`, `npm run lint`, and `npm run test:messaging` as applicable.

If Figma Desktop requires a workspace-assigned plugin ID during import, create a local development plugin through Figma's **Create new plugin** dialog and replace only the `id` in `manifest.json` while keeping the plugin files unchanged.

## Validation and drift detection

- **Idempotency:** running `npm run tokens:sync` twice with the same export leaves generated file hashes unchanged.
- **Drift check:** `npm run tokens:check` exits non-zero with a line diff if any generated file is missing or differs from the generator output. It does not contact Figma; refresh the snapshot first when Figma changes. The current check reports 3 collections, 171 variables (167 CSS custom properties + 4 literal breakpoints), 22 text styles, and hash `756b8a71063a`.
- **Inventory validation:** expected collection names/modes/counts, local-only collections, variable membership, resolved types, single mode values, required `codeSyntax.WEB`, alias targets/types/cycles, duplicate CSS names, literal breakpoint values, and dimension classifications are checked by the generator.
- **Runtime validation:** `npm run build` verifies the Vite/PostCSS/Tailwind v3 pipeline and includes the generated token CSS in the bundle. Value comparisons against the live snapshot are recorded in the historical `token-audit.md` and task summary.
- **Audit:** remaining application palette utilities and legacy issues are recorded in `token-audit.md`. That dated audit file is historical and describes an earlier snapshot; it is intentionally left unchanged. Tokens are connected; broad component-class migration is intentionally not performed in this task.

## Known limitations

- **Manual export step:** live Figma access from this environment requires the explicit local plugin export described above. The Node script cannot fetch the file by itself without Enterprise REST Variables access.
- **Plugin UI not yet exercised in Figma Desktop:** the checked-in snapshot was captured programmatically through the authenticated Figma page using the same Plugin API; confirm the plugin's download/copy action when first running it. After updating `code.js`/`ui.html`, reload or reimport the plugin in Figma Desktop so it exports the compact shape including `effectStyles` and downloads `figma-export.json`.
- **Typography vertical trim:** the export records `leadingTrim: "CAP_HEIGHT"` metadata on all 22 styles; the generated CSS applies `text-box: trim-both cap alphabetic` only to the 11 Myanmar text-style utilities and excludes native `input`/`select`/`textarea` controls with `text-box: normal` (Chromium clipped Myanmar glyph ink and Firefox shifted text when trim was applied to native controls). No padding or translate offsets are used. Chrome 159, Brave 159, and Firefox 162 were verified; Safari 27.2 was not automated because remote automation is disabled. Chromium still computes `line-height: normal` on the native `<select>`, and Firefox computes its own input line height despite the 100% generated class; these browser behaviors were reported rather than worked around.
- **Hosted fonts:** `index.html` loads Roboto and Noto Sans Myanmar from Google Fonts with the confirmed URL; fonts are not bundled locally. Offline or blocked-network environments need a self-hosted/font-asset decision.
- **Not all app colors migrated:** many components still use default Tailwind palette utilities. Confirmed matches and unresolved/one-off values are listed in `token-audit.md` and were intentionally preserved to avoid a broad visual redesign. The teal primary migration replaced primary action, link, focus, and primary-badge blue classes across `src/`; informational/status blue remains in `StatusBadge`, `UsageCell`, `MonitoringPage`, `ServerModal`, `FaqBulkImport`, and `ChatPanel` AI notices, and third-party brand sky/indigo remains for Telegram/Messenger identities.
- **Legacy `src/App.css`:** not imported by any entry point; it references undefined legacy variables (`--accent`, `--border`, etc.). It was preserved untouched and is documented as unresolved in `token-audit.md`.
- **No dark theme or Figma components** were created or changed as part of this pipeline work. The separate React `Button` component is documented in `component-inventory.md`.

## Owner

Frontend/design-system maintainers. Any change to token names, token values, or the export workflow must update Figma and this repository together.
