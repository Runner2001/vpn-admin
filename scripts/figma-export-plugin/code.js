/**
 * Local Figma development plugin that exports the live local variable
 * collections, text styles, and effect styles used by
 * `scripts/sync-figma-tokens.mjs`.
 *
 * Output uses the compact shape of `scripts/figma-export.json`. The plugin
 * performs no network requests and does not modify the Figma file.
 */

function readFileKey() {
  const fileKey = figma.fileKey;
  if (typeof fileKey !== "string" || fileKey.trim() === "") {
    throw new Error(
      "Figma file key is unavailable (figma.fileKey returned " +
        JSON.stringify(fileKey ?? null) +
        '). Ensure scripts/figma-export-plugin/manifest.json contains "enablePrivatePluginApi": true, reload/reimport the plugin, and run it inside the saved VPN Dashboard Figma file.',
    );
  }
  return fileKey;
}

function buildEffect(effect) {
  const output = {
    type: effect.type,
    visible: effect.visible,
    radius: effect.radius,
    boundVariables: effect.boundVariables || {},
  };

  if (effect.color) {
    output.color = {
      r: effect.color.r,
      g: effect.color.g,
      b: effect.color.b,
      a: effect.color.a,
    };
  }
  if (effect.offset) {
    output.offset = {
      x: effect.offset.x,
      y: effect.offset.y,
    };
  }
  if (effect.spread !== undefined) {
    output.spread = effect.spread;
  }
  if (effect.blendMode !== undefined) {
    output.blendMode = effect.blendMode;
  }
  if (effect.showShadowBehindNode !== undefined) {
    output.showShadowBehindNode = effect.showShadowBehindNode;
  }

  return output;
}

function buildVariableValues(variable, modeNamesById, variableById) {
  const values = {};

  for (const [modeId, value] of Object.entries(variable.valuesByMode)) {
    const modeName = modeNamesById.get(modeId);
    if (!modeName) {
      continue;
    }

    if (
      value &&
      typeof value === "object" &&
      value.type === "VARIABLE_ALIAS" &&
      typeof value.id === "string"
    ) {
      const target = variableById.get(value.id);
      if (!target) {
        throw new Error(
          `Variable ${variable.name} aliases missing variable ${value.id}`,
        );
      }
      const alias = { alias: target.name };
      if (target.codeSyntax && target.codeSyntax.WEB) {
        alias.aliasWeb = target.codeSyntax.WEB;
      }
      values[modeName] = alias;
    } else if (
      value &&
      typeof value === "object" &&
      typeof value.r === "number" &&
      typeof value.g === "number" &&
      typeof value.b === "number"
    ) {
      values[modeName] = {
        r: value.r,
        g: value.g,
        b: value.b,
        a: value.a,
      };
    } else {
      values[modeName] = value;
    }
  }

  return values;
}

async function buildExport() {
  readFileKey();

  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const variables = await figma.variables.getLocalVariablesAsync();
  const textStyles = await figma.getLocalTextStylesAsync();
  const effectStyles = await figma.getLocalEffectStylesAsync();

  const variableById = new Map(variables.map((variable) => [variable.id, variable]));

  return {
    collections: collections.map((collection) => {
      const modeNamesById = new Map(
        collection.modes.map((mode) => [mode.modeId, mode.name]),
      );
      const collectionVariables = collection.variableIds.map((variableId) => {
        const variable = variableById.get(variableId);
        if (!variable) {
          throw new Error(
            `Collection ${collection.name} references missing variable ${variableId}`,
          );
        }
        return variable;
      });

      return {
        name: collection.name,
        modes: collection.modes.map((mode) => mode.name),
        variables: collectionVariables.map((variable) => ({
          name: variable.name,
          type: variable.resolvedType,
          web: variable.codeSyntax ? variable.codeSyntax.WEB : undefined,
          values: buildVariableValues(variable, modeNamesById, variableById),
        })),
      };
    }),
    textStyles: textStyles.map((style) => {
      const output = {
        name: style.name,
        fontFamily: style.fontName.family,
        fontStyle: style.fontName.style,
        fontSize: style.fontSize,
        lineHeight: {
          unit: style.lineHeight.unit,
          value: style.lineHeight.value,
        },
        letterSpacing: {
          unit: style.letterSpacing.unit,
          value: style.letterSpacing.value,
        },
      };
      if (typeof style.leadingTrim === "string") {
        output.leadingTrim = style.leadingTrim;
      }
      return output;
    }),
    effectStyles: effectStyles.map((style) => ({
      name: style.name,
      effects: style.effects.map(buildEffect),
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
        variables: payload.collections.reduce(
          (total, collection) => total + collection.variables.length,
          0,
        ),
        textStyles: payload.textStyles.length,
        effectStyles: payload.effectStyles.length,
      },
    });
  })
  .catch((error) => {
    figma.ui.postMessage({
      type: "export-error",
      message: String((error && error.stack) || error),
    });
  });
