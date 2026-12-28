/**
 * Local Figma development plugin that exports the live local variables and
 * text styles used by `scripts/sync-figma-tokens.mjs`.
 *
 * It performs no network requests and does not modify the Figma file.
 */

async function buildExport() {
  const fileKey = figma.fileKey;
  if (typeof fileKey !== "string" || fileKey.trim() === "") {
    throw new Error(
      "Figma file key is unavailable (figma.fileKey returned " +
        JSON.stringify(fileKey ?? null) +
        '). Ensure scripts/figma-export-plugin/manifest.json contains "enablePrivatePluginApi": true, reload/reimport the plugin, and run it inside the saved VPN Dashboard Figma file.',
    );
  }

  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const variables = await figma.variables.getLocalVariablesAsync();
  const textStyles = await figma.getLocalTextStylesAsync();

  return {
    schemaVersion: 1,
    source: {
      figmaFileName: figma.root.name,
      figmaFileKey: fileKey,
      exporter: "figma-plugin-api",
      exportedAt: new Date().toISOString(),
    },
    collections: collections.map((collection) => ({
      id: collection.id,
      key: collection.key,
      name: collection.name,
      defaultModeId: collection.defaultModeId,
      modes: collection.modes.map((mode) => ({
        modeId: mode.modeId,
        name: mode.name,
      })),
      variableIds: collection.variableIds.slice(),
      remote: collection.remote,
      hiddenFromPublishing: collection.hiddenFromPublishing,
    })),
    variables: variables.map((variable) => ({
      id: variable.id,
      key: variable.key,
      name: variable.name,
      variableCollectionId: variable.variableCollectionId,
      resolvedType: variable.resolvedType,
      valuesByMode: variable.valuesByMode,
      codeSyntax: variable.codeSyntax,
      description: variable.description,
      remote: variable.remote,
      hiddenFromPublishing: variable.hiddenFromPublishing,
      scopes: variable.scopes,
    })),
    textStyles: textStyles.map((style) => ({
      id: style.id,
      key: style.key,
      name: style.name,
      fontName: style.fontName,
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing,
      paragraphSpacing: style.paragraphSpacing,
      paragraphIndent: style.paragraphIndent,
      textCase: style.textCase,
      textDecoration: style.textDecoration,
      description: style.description,
    })),
  };
}

figma.showUI(__html__, { width: 480, height: 320 });

figma.ui.onmessage = (message) => {
  if (message && message.type === "close") {
    figma.closePlugin();
  }
};

buildExport()
  .then((payload) => {
    figma.ui.postMessage({
      type: "export-ready",
      payload,
      counts: {
        collections: payload.collections.length,
        variables: payload.variables.length,
        textStyles: payload.textStyles.length,
      },
    });
  })
  .catch((error) => {
    figma.ui.postMessage({
      type: "export-error",
      message: String((error && error.stack) || error),
    });
  });
