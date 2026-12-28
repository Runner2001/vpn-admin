# Figma Token Export Plugin (local development plugin)

This local Figma plugin exports the live local variable collections and text
styles from the `VPN Dashboard — Design System` file using the Figma Plugin API.
The Figma Variables REST API requires an Enterprise plan, so this plugin is the
supported repeatable export step for the current workspace.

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
4. Choose **Download JSON** and save the file as
   `scripts/figma-tokens.export.json` in this repository. Alternatively use
   **Copy JSON** and paste it into that file.
5. Run `npm run tokens:sync` to regenerate `src/styles/tokens.css`,
   `src/styles/tokens.meta.js`, and `src/styles/typography.css`.
6. Run `npm run tokens:check` before committing to confirm the generated files
   match the checked-in export.

## Reload after manifest/code changes

The plugin reads `figma.fileKey` from the live file and writes it into
`source.figmaFileKey`. If that field is unavailable (`figma.fileKey` returns
null/empty), the plugin shows an export error and does not produce JSON; the
sync script also rejects a snapshot with a missing file key. Do not bypass this
check or hand-edit the snapshot.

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
   `npm run tokens:check`. Confirm `source.figmaFileKey` is
   `bmaIkylfvVZOvSIjeLE3Cj`; the expected file key is also validated by the
   generator.

The plugin is read-only, makes no network requests, and never changes Figma
variables or text styles.
