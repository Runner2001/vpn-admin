# Design Token Synchronization

## Current status

The frontend token pipeline is implemented and connected.

- The live Figma file has the three approved local collections, 161 variables total, and 18 text styles.
- `scripts/sync-figma-tokens.mjs` validates the machine-generated Figma export and generates the canonical CSS token files, the separate typography artifact, and the Tailwind v3 theme metadata.
- The sync is idempotent and has a drift-check mode.
- **The workflow is not a one-command live fetch.** The Figma Variables REST API is documented as limited to Enterprise plans, and the current workspace does not have that access. A read-only local Figma plugin performs the live export through the Figma Plugin API, and a person must run that export action and save its JSON before running the generator. See [Export method and access](#export-method-and-access).

## Live Figma source

- **File:** `VPN Dashboard — Design System`
- **File key:** `bmaIkylfvVZOvSIjeLE3Cj`
- **Last snapshot export:** `2026-12-28T04:53:20.606Z`
- **Snapshot hash reported by the generator:** `58e7765de954`

| Collection | Mode | Live variables | Emitted CSS custom properties | Notes |
|---|---|---:|---:|---|
| `Primitives — Color` | `Value` | 37 | 37 | Raw colors, including `black-alpha-50` as `rgba(0, 0, 0, 0.5)` |
| `Semantic — Color` | `Light` | 55 | 55 | All variables alias primitive variables and are emitted as `var(--target)` references |
| `Dimensions` | `Value` | 69 | 65 | Spacing, radius, border width, controls, icons, containers, layout, and grid values; 4 breakpoints are literal media-query values |
| **Total variables** |  | **161** | **157** | Four literal breakpoints are exposed in `tokens.meta.js` and are not emitted as CSS custom properties |

The live inventory matches the baseline: 3 collections, 161 variables. No unexpected local or remote collections were present during the export.

Text styles are separate from the 161 variables. The live file has 18 text styles, exported into the separate typography artifact and not counted as variables:

- 9 English styles using `Roboto`.
- 9 Myanmar styles using `Noto Sans Myanmar`, each 1px smaller than the corresponding English size.
- All use 100% line height and 0 letter spacing.
- No dark-mode collection or mode exists in the current export; only single-mode collections are accepted by the generator.

## Export method and access

The Figma Variables REST API (`GET /v1/files/:key/variables/local`) is documented by Figma as limited to Enterprise plans. The current workspace is not on that plan, so the supported repeatable method for this repository is:

1. A read-only local Figma development plugin at `scripts/figma-export-plugin/`.
2. It calls the Figma Plugin API from inside the live file:
   - `figma.variables.getLocalVariableCollectionsAsync()`
   - `figma.variables.getLocalVariablesAsync()`
   - `figma.getLocalTextStylesAsync()`
3. It writes the local variables, their mode values, aliases, `codeSyntax`, and text-style metadata to `scripts/figma-tokens.export.json`.

The initial `scripts/figma-tokens.export.json` snapshot was produced from the authenticated live Figma file context using those same Plugin API calls. The local plugin is the repeatable manual export step for future refreshes. Its import/download UI has not yet been exercised in Figma Desktop in this environment; verify that step the first time it is used.

Access requirements and limitations:

- **Manual step required:** refreshing from Figma is not automatic. It requires opening the file in Figma Desktop, running the read-only local plugin, and saving the exported JSON.
- **No Figma access token is used by the sync script.** `FIGMA_ACCESS_TOKEN` is not needed and no token is stored in this repository.
- **File-key validation:** the exporter reads `figma.fileKey` and writes it to `source.figmaFileKey`; `scripts/figma-export-plugin/manifest.json` sets `"enablePrivatePluginApi": true` so the local/private plugin can access it. If `figma.fileKey` is unavailable, the plugin fails with a clear error instead of writing `null`, and the sync script also rejects a snapshot whose `source.figmaFileKey` is missing. The expected key is `bmaIkylfvVZOvSIjeLE3Cj` (overridable via the `FIGMA_FILE_KEY` environment variable). The Node script does not load `.env` files; pass an override in the shell when needed. No credentials belong in `.env.example`.
- The plugin has `networkAccess.allowedDomains: ["none"]`, is read-only, and does not modify variables, text styles, components, or the Figma file.
- The REST API is not used in this workflow. No token or secret should be added to the plugin UI or committed files.

## Commands

| Command | Purpose |
|---|---|
| `npm run tokens:sync` | Validate `scripts/figma-tokens.export.json` and write/update the generated files. Running it twice with the same snapshot produces no meaningful diff. |
| `npm run tokens:check` | Validate the snapshot, regenerate in memory, and exit non-zero if any generated file is missing or out of date. Use this before UI work and in review/CI. |
| `node scripts/sync-figma-tokens.mjs --input <path>` | Run the same generator against an alternate snapshot path. |
| `node scripts/sync-figma-tokens.mjs --check --input <path>` | Check generated output against an alternate snapshot path. |

## Generated files and ownership

These files are generated from the live Figma snapshot. **Do not edit them manually.**

- `src/styles/tokens.css` — canonical CSS custom properties. Includes a `DO NOT EDIT MANUALLY` banner with the Figma source, file key, regenerate command, and check command. Preserves the exact `codeSyntax.WEB` custom-property names from Figma. Semantic aliases are emitted as `var(--primitive-token)`, not flattened hex values.
- `src/styles/typography.css` — separate generated typography metadata for the 18 text styles. Exposes font families and per-style custom properties. It does not mix text styles into the 161-variable count.
- `src/styles/tokens.meta.js` — generated metadata consumed by `tailwind.config.js`: source, counts, ignored collections, literal breakpoint values, and namespaced Tailwind v3 theme maps. It contains no raw Figma color or dimension values except the literal breakpoint media-query values.

Inputs and hand-maintained files:

- `scripts/figma-tokens.export.json` — machine-generated export input from the live Figma file. Keep it checked in so `tokens:check` can compare generated files and builds are reproducible. Do not hand-edit token values. Refresh it through the Figma export step.
- `scripts/figma-export-plugin/` — read-only local Figma plugin source and usage notes.
- `scripts/sync-figma-tokens.mjs` — generator, validation, and drift-check logic.
- `tailwind.config.js` — hand-maintained configuration that imports the generated `tailwindTheme`. Do not duplicate token values here.
- `src/index.css` — imports the generated token stylesheets and applies the semantic global foundation.
- `index.html` — loads the approved hosted fonts (see `03-typography.md`).

## Naming, aliases, and value rules

- CSS custom-property names come from each variable's `codeSyntax.WEB` value (`var(--...)`). The generator does not invent alternate names.
- Semantic variables resolve aliases by Figma variable ID, not by guessing names. An alias must point to an exported token of the same type with a valid CSS custom property; unresolved aliases, cycles, duplicate CSS names, malformed code syntax, unsupported variable types, missing modes/values, and invalid dimension paths fail the sync with a non-zero exit.
- Colors are converted from Figma's 0–1 channels to uppercase hex when opaque, or `rgba(r, g, b, a)` when translucent, preserving alpha. The current export includes `--color-primitive-black-alpha-50: rgba(0, 0, 0, 0.5)` and semantic `--color-background-overlay: var(--color-primitive-black-alpha-50)`.
- Dimension tokens are classified by path, not by blindly appending `px`:
  - `space/*`, `radius/*`, `border/width/*`, `layout/grid/gutter/*`, `layout/grid/margin/*`, `size/*`, and `size/layout/*` are emitted in `px`.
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
- Typography: `font-ds-ui`, `font-ds-english`, `font-ds-myanmar`, `font-ds-regular`, `font-ds-medium`, `font-ds-semibold`, `font-ds-bold`, and style utilities such as `text-ds-english-body` and `text-ds-myanmar-body` (with line-height and letter-spacing from the generated style metadata).

Breakpoint values are valid in Tailwind screens and compiled media queries; CSS custom properties are not used inside `@media`.

## Exact refresh workflow after Figma changes

1. Open the `VPN Dashboard — Design System` file in Figma Desktop.
2. First time only: **Plugins → Development → Import plugin from manifest…** and select `scripts/figma-export-plugin/manifest.json`. The manifest includes `"enablePrivatePluginApi": true`; after changing the manifest or plugin code, close the plugin and reload/reimport through **Plugins → Development → Manage plugins in development…** (remove, then import the manifest again) or restart Figma Desktop.
3. Run **Plugins → Development → VPN Dashboard Token Export**. If it reports that `figma.fileKey` is unavailable, confirm the updated manifest is loaded and the file is the saved live Figma file before exporting.
4. Choose **Download JSON** and save it over `scripts/figma-tokens.export.json` in the repository root (or use **Copy JSON** and replace the file contents).
5. Run `npm run tokens:sync`.
6. Review the diff in `src/styles/tokens.css`, `src/styles/typography.css`, and `src/styles/tokens.meta.js`, and update any docs or UI that depend on approved changes.
7. Run `npm run tokens:check`.
8. Run `npm run build`, `npm run lint`, and `npm run test:messaging` as applicable.

If Figma Desktop requires a workspace-assigned plugin ID during import, create a local development plugin through Figma's **Create new plugin** dialog and replace only the `id` in `manifest.json` while keeping the plugin files unchanged.

## Validation and drift detection

- **Idempotency:** running `npm run tokens:sync` twice with the same export leaves generated file hashes unchanged.
- **Drift check:** `npm run tokens:check` exits non-zero with a line diff if any generated file is missing or differs from the generator output. It does not contact Figma; refresh the snapshot first when Figma changes.
- **Inventory validation:** expected collection names/modes/counts, local-only collections, variable membership, resolved types, single mode values, required `codeSyntax.WEB`, alias targets/types/cycles, duplicate CSS names, literal breakpoint values, and dimension classifications are checked by the generator.
- **Runtime validation:** `npm run build` verifies the Vite/PostCSS/Tailwind v3 pipeline and includes the generated token CSS in the bundle. Value comparisons against the live snapshot are recorded in `token-audit.md` and the task summary.
- **Audit:** remaining application palette utilities and legacy issues are recorded in `token-audit.md`. Tokens are connected; broad component-class migration is intentionally not performed in this task.

## Known limitations

- **Manual export step:** live Figma access from this environment requires the explicit local plugin export described above. The Node script cannot fetch the file by itself without Enterprise REST Variables access.
- **Plugin UI not yet exercised in Figma Desktop:** the snapshot was captured programmatically through the authenticated Figma page using the same Plugin API; confirm the plugin's download/copy action when first running it.
- **Typography vertical trim:** Figma text-style descriptions mention `CAP_HEIGHT` top-and-bottom trim, but the exported text-style metadata does not expose a verified vertical-trim property and the CSS does not claim or implement it.
- **Hosted fonts:** `index.html` loads Roboto and Noto Sans Myanmar from Google Fonts with the confirmed URL; fonts are not bundled locally. Offline or blocked-network environments need a self-hosted/font-asset decision.
- **Not all app colors migrated:** many components still use default Tailwind palette utilities. Confirmed matches and unresolved/one-off values are listed in `token-audit.md` and were intentionally preserved to avoid a broad visual redesign.
- **Legacy `src/App.css`:** not imported by any entry point; it references undefined legacy variables (`--accent`, `--border`, etc.). It was preserved untouched and is documented as unresolved in `token-audit.md`.
- **No dark theme, Figma components, or new React components** were created or changed as part of this pipeline work.

## Owner

Frontend/design-system maintainers. Any change to token names, token values, or the export workflow must update Figma and this repository together.
