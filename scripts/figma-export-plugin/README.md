# Figma Token Export Plugin (local development plugin)

This local Figma plugin exports the live local variable collections, text
styles, and effect styles from the `VPN Dashboard — Design System` file using
the Figma Plugin API. The Figma Variables REST API requires an Enterprise plan,
so this plugin is the supported repeatable export step for the current
workspace. It writes the compact `scripts/figma-export.json` shape
(`collections`, `textStyles`, `effectStyles`).

## Run the export

1. Open the `VPN Dashboard — Design System` file in Figma Desktop.
2. In Figma Desktop: **Plugins → Development → Import plugin from manifest…** and
   select `scripts/figma-export-plugin/manifest.json` (first time only). The
   manifest contains a local development `id`; if Figma requires a
   workspace-assigned ID, use Figma's **Create new plugin** dialog to obtain one
   and replace only the `id` field in `manifest.json`.
   - The manifest sets `"enablePrivatePluginApi": true` at the root so
     `figma.fileKey` is available to this local/private plugin. Do not remove it.
3. Run **Plugins → Development → VPN Dashboard Token Export**.
4. Choose **Download JSON** and save the downloaded `figma-export.json` as
   `scripts/figma-export.json` in this repository. Alternatively use
   **Copy JSON** and paste it into that file. The download includes
   `collections`, `textStyles`, and `effectStyles` in the same compact format as
   the checked-in export.
5. Run `npm run tokens:sync` to regenerate `src/styles/tokens.css`,
   `src/styles/tokens.meta.js`, and `src/styles/typography.css`.
6. Run `npm run tokens:check` before committing to confirm the generated files
   match the checked-in export.

## Reload after manifest/code changes

The plugin checks `figma.fileKey` to confirm it is running in a saved live
Figma file. The compact export does not include a `source` block; the sync
script supplies the recorded Figma file key for generated file banners. If
`figma.fileKey` is unavailable (null/empty), the plugin shows an export error
and does not produce JSON. Do not bypass this check or hand-edit the snapshot.

After changing `manifest.json` (including adding `enablePrivatePluginApi`) or
`code.js`:

1. Close the plugin window and quit any active run.
2. Reload/reimport in Figma Desktop: if the change is not picked up
   automatically, open **Plugins → Development → Manage plugins in
   development…**, remove **VPN Dashboard Token Export**, then use **Plugins →
   Development → Import plugin from manifest…** again with
   `scripts/figma-export-plugin/manifest.json`. Restarting Figma Desktop also
   forces a clean reload.
3. Reopen the saved `VPN Dashboard — Design System` file (file key
   `bmaIkylfvVZOvSIjeLE3Cj`), run the plugin, and confirm the export shows no
   file-key error.
4. Download/copy the JSON, then run `npm run tokens:sync` and
   `npm run tokens:check`. Confirm the downloaded file is saved as
   `scripts/figma-export.json` and includes `collections`, `textStyles`, and
   `effectStyles` from the `VPN Dashboard — Design System` file
   (`bmaIkylfvVZOvSIjeLE3Cj`).

The plugin is read-only, makes no network requests, and never changes Figma
variables or text styles.
