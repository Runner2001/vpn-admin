#!/usr/bin/env node
/**
 * Generate frontend design tokens from the machine-generated Figma export.
 *
 * The Figma Variables REST API requires an Enterprise org, so this project uses
 * the local Figma plugin in scripts/figma-export-plugin/ to create
 * scripts/figma-export.json from the live file. This script validates
 * that export and writes:
 *   - src/styles/tokens.css
 *   - src/styles/tokens.meta.js
 *   - src/styles/typography.css
 *
 * Usage:
 *   npm run tokens:sync
 *   npm run tokens:check
 *   node scripts/sync-figma-tokens.mjs --input <export.json> [--check]
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_INPUT = path.join(ROOT, "scripts", "figma-export.json");
const OUTPUTS = {
  tokensCss: path.join(ROOT, "src", "styles", "tokens.css"),
  tokensMeta: path.join(ROOT, "src", "styles", "tokens.meta.js"),
  typographyCss: path.join(ROOT, "src", "styles", "typography.css"),
};

const DEFAULT_FILE_KEY = "bmaIkylfvVZOvSIjeLE3Cj";

// Collection names, modes, and counts are an inventory expectation only.
// Values always come from the live export. Count/mode mismatches are reported
// as warnings; malformed or missing required data fails the sync.
const EXPECTED_COLLECTIONS = [
  { name: "Primitives — Color", mode: "Value", expectedCount: 44 },
  { name: "Semantic — Color", mode: "Light", expectedCount: 55 },
  { name: "Dimensions", mode: "Value", expectedCount: 72 },
];

const EXPECTED_TEXT_STYLE_COUNT = 22;
const EXPECTED_TOTAL_VARIABLES = 171;

const FONT_WEIGHT_BY_STYLE = {
  thin: 100,
  extralight: 200,
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
};

const CSS_VALUE_PREFIXES = [
  "border/width/",
  "layout/grid/gutter/",
  "layout/grid/margin/",
  "radius/",
  "size/",
  "space/",
];

function parseArgs(argv) {
  let check = false;
  let input = DEFAULT_INPUT;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check") {
      check = true;
    } else if (arg === "--input") {
      input = path.resolve(process.cwd(), argv[i + 1] ?? "");
      i += 1;
      if (!argv[i]) {
        throw new Error("--input requires a path");
      }
    } else if (arg.startsWith("--input=")) {
      input = path.resolve(process.cwd(), arg.slice("--input=".length));
    } else if (arg === "--help" || arg === "-h") {
      console.log(
        "Usage: node scripts/sync-figma-tokens.mjs [--input <export.json>] [--check]",
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { check, input };
}

function fail(errors, message) {
  errors.push(message);
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(4)));
}

function normalizeHexByte(channel) {
  return Math.round(channel * 255)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
}

function formatColor(value) {
  const channels = [value.r, value.g, value.b].concat(
    value.a === undefined ? [] : [value.a],
  );
  if (!channels.every((channel) => typeof channel === "number" && Number.isFinite(channel))) {
    throw new Error("Color value has a non-numeric channel");
  }
  if (!channels.every((channel) => channel >= 0 && channel <= 1)) {
    throw new Error("Color channel outside the 0..1 range");
  }
  const alpha = value.a === undefined ? 1 : value.a;
  if (alpha === 1) {
    return `#${normalizeHexByte(value.r)}${normalizeHexByte(value.g)}${normalizeHexByte(value.b)}`;
  }
  const rgb = [value.r, value.g, value.b].map((channel) => Math.round(channel * 255));
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${formatNumber(alpha)})`;
}

function parseVarCodeSyntax(raw) {
  const match = /^var\(--([a-z0-9]+(?:-[a-z0-9]+)*)\)$/.exec(raw);
  return match ? match[1] : null;
}

function isCssCustomPropertyName(value) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function isAliasValue(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    value.type === "VARIABLE_ALIAS" &&
    typeof value.id === "string"
  );
}

function isColorValue(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.r === "number" &&
    typeof value.g === "number" &&
    typeof value.b === "number"
  );
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function sortByName(items) {
  return [...items].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

function setNested(target, parts, value) {
  let cursor = target;
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (i === parts.length - 1) {
      cursor[part] = value;
    } else {
      cursor[part] ??= {};
      cursor = cursor[part];
    }
  }
}

function stableLineDiff(expected, actual) {
  const expectedLines = expected.split("\n");
  const actualLines = actual.split("\n");
  const max = Math.max(expectedLines.length, actualLines.length);
  for (let i = 0; i < max; i += 1) {
    if (expectedLines[i] !== actualLines[i]) {
      return `line ${i + 1}: expected ${JSON.stringify(expectedLines[i] ?? "<EOF>")}, found ${JSON.stringify(actualLines[i] ?? "<EOF>")}`;
    }
  }
  return "content differs";
}

function normalizeRawSnapshot(raw) {
  if (raw && Array.isArray(raw.variables)) return raw;
  if (!raw || !Array.isArray(raw.collections)) return raw;

  const idByName = new Map();
  for (const col of raw.collections) {
    for (const v of col.variables || []) {
      idByName.set(v.name, `${col.name}::${v.name}`);
    }
  }

  const collections = raw.collections.map((col) => ({
    id: col.name,
    name: col.name,
    defaultModeId: col.modes?.[0] ?? "Value",
    modes: (col.modes || []).map((m) => ({ modeId: m, name: m })),
    variableIds: (col.variables || []).map((v) => `${col.name}::${v.name}`),
  }));

  const variables = [];
  for (const col of raw.collections) {
    for (const v of col.variables || []) {
      const valuesByMode = {};
      for (const [modeName, val] of Object.entries(v.values || {})) {
        if (val && typeof val === "object" && typeof val.alias === "string") {
          const targetId = idByName.get(val.alias);
          valuesByMode[modeName] = targetId ? { type: "VARIABLE_ALIAS", id: targetId } : val;
        } else {
          valuesByMode[modeName] = val;
        }
      }
      variables.push({
        id: `${col.name}::${v.name}`,
        name: v.name,
        variableCollectionId: col.name,
        resolvedType: v.type,
        codeSyntax: { WEB: v.web },
        valuesByMode,
      });
    }
  }

  return {
    schemaVersion: 1,
    source: {
      figmaFileKey: DEFAULT_FILE_KEY,
      figmaFileName: "VPN Dashboard — Design System",
    },
    collections,
    variables,
    textStyles: (raw.textStyles || []).map((ts) =>
      ts.fontName
        ? ts
        : {
            ...ts,
            fontName: {
              family: ts.fontFamily || "Roboto",
              style: ts.fontStyle || "Regular",
            },
            lineHeight:
              typeof ts.lineHeight === "object"
                ? ts.lineHeight
                : { unit: "PERCENT", value: parseFloat(String(ts.lineHeight || "100")) || 100 },
            letterSpacing:
              typeof ts.letterSpacing === "object"
                ? ts.letterSpacing
                : { unit: "PIXELS", value: Number(ts.letterSpacing || 0) },
          }
    ),
    effectStyles: raw.effectStyles || [],
  };
}

function main() {
  const { check, input } = parseArgs(process.argv.slice(2));
  const errors = [];
  const warnings = [];

  let rawSnapshot;
  try {
    rawSnapshot = fs.readFileSync(input, "utf8");
  } catch (error) {
    console.error(`Unable to read Figma export: ${input}`);
    console.error(String(error.message ?? error));
    console.error(
      "Create the export first with scripts/figma-export-plugin/ (see docs/design-system/token-sync.md).",
    );
    process.exit(1);
  }

  let snapshot;
  try {
    snapshot = normalizeRawSnapshot(JSON.parse(rawSnapshot));
  } catch (error) {
    console.error(`Invalid JSON in Figma export: ${input}`);
    console.error(String(error.message ?? error));
    process.exit(1);
  }

  if (!snapshot || typeof snapshot !== "object") {
    fail(errors, "Figma export must be a JSON object");
  }
  if (snapshot?.schemaVersion !== 1) {
    fail(errors, `Unsupported export schemaVersion: ${JSON.stringify(snapshot?.schemaVersion)}`);
  }

  const expectedFileKey = process.env.FIGMA_FILE_KEY || DEFAULT_FILE_KEY;
  const source = snapshot?.source ?? {};
  if (typeof source.figmaFileKey !== "string" || source.figmaFileKey.trim() === "") {
    fail(
      errors,
      'Figma export is missing source.figmaFileKey. The exporter must read figma.fileKey (enable "enablePrivatePluginApi": true in scripts/figma-export-plugin/manifest.json, reload/reimport the plugin, and run it in the live Figma file), then regenerate scripts/figma-export.json.',
    );
  } else if (source.figmaFileKey !== expectedFileKey) {
    fail(
      errors,
      `Figma export is for file key ${JSON.stringify(source.figmaFileKey)}, expected ${JSON.stringify(expectedFileKey)}`,
    );
  }
  if (!source.figmaFileName) {
    fail(errors, "Figma export is missing source.figmaFileName");
  }
  if (!Array.isArray(snapshot?.collections)) {
    fail(errors, "Figma export is missing collections[]");
  }
  if (!Array.isArray(snapshot?.variables)) {
    fail(errors, "Figma export is missing variables[]");
  }
  if (!Array.isArray(snapshot?.textStyles)) {
    fail(errors, "Figma export is missing textStyles[]");
  }
  if (errors.length > 0) {
    reportFailure(errors);
  }

  const variableById = new Map();
  for (const variable of snapshot.variables) {
    if (!variable?.id || typeof variable.id !== "string") {
      fail(errors, "A variable is missing a string id");
      continue;
    }
    if (variableById.has(variable.id)) {
      fail(errors, `Duplicate variable id: ${variable.id}`);
      continue;
    }
    variableById.set(variable.id, variable);
  }

  const collectionByName = new Map();
  for (const collection of snapshot.collections) {
    if (!collection?.name) {
      fail(errors, "A collection is missing its name");
      continue;
    }
    if (collectionByName.has(collection.name)) {
      fail(errors, `Duplicate collection name: ${collection.name}`);
      continue;
    }
    collectionByName.set(collection.name, collection);
  }

  const allowedNames = new Set(EXPECTED_COLLECTIONS.map((spec) => spec.name));
  const ignoredCollections = snapshot.collections
    .filter((collection) => !allowedNames.has(collection.name))
    .map((collection) => ({
      name: collection.name,
      remote: collection.remote === true,
      variables: Array.isArray(collection.variableIds) ? collection.variableIds.length : null,
    }));
  if (ignoredCollections.length > 0) {
    warnings.push(
      `Skipped ${ignoredCollections.length} collection(s) outside the approved export list: ${ignoredCollections
        .map((collection) => collection.name)
        .join(", ")}`,
    );
  }

  const records = [];
  let liveTotal = 0;

  for (const spec of EXPECTED_COLLECTIONS) {
    const collection = collectionByName.get(spec.name);
    if (!collection) {
      fail(errors, `Missing expected local collection: ${spec.name}`);
      continue;
    }
    if (collection.remote === true) {
      fail(errors, `Collection ${spec.name} is remote; only local collections may be exported`);
      continue;
    }
    if (!Array.isArray(collection.variableIds)) {
      fail(errors, `Collection ${spec.name} is missing variableIds[]`);
      continue;
    }
    if (!Array.isArray(collection.modes) || collection.modes.length === 0) {
      fail(errors, `Collection ${spec.name} is missing modes[]`);
      continue;
    }
    if (collection.modes.length !== 1) {
      fail(
        errors,
        `Collection ${spec.name} has ${collection.modes.length} modes; only single-mode collections are supported`,
      );
      continue;
    }
    const mode = collection.modes[0];
    if (!mode?.modeId || !mode?.name) {
      fail(errors, `Collection ${spec.name} has an invalid mode definition`);
      continue;
    }
    if (mode.name !== spec.mode) {
      warnings.push(
        `Collection ${spec.name} live mode is "${mode.name}", baseline mode is "${spec.mode}"`,
      );
    }
    if (collection.variableIds.length !== spec.expectedCount) {
      warnings.push(
        `Collection ${spec.name} live count is ${collection.variableIds.length}, baseline is ${spec.expectedCount}`,
      );
    }
    liveTotal += collection.variableIds.length;

    const seenIds = new Set();
    for (const variableId of collection.variableIds) {
      if (typeof variableId !== "string") {
        fail(errors, `Collection ${spec.name} contains a non-string variable id`);
        continue;
      }
      if (seenIds.has(variableId)) {
        fail(errors, `Collection ${spec.name} lists ${variableId} more than once`);
        continue;
      }
      seenIds.add(variableId);
      const variable = variableById.get(variableId);
      if (!variable) {
        fail(errors, `Collection ${spec.name} references missing variable ${variableId}`);
        continue;
      }
      if (variable.remote === true) {
        fail(errors, `Variable ${variable.name} is remote; remote variables are not exported`);
        continue;
      }
      if (variable.variableCollectionId !== collection.id) {
        fail(
          errors,
          `Variable ${variable.name} belongs to ${variable.variableCollectionId}, not ${collection.id}`,
        );
        continue;
      }

      const expectedType =
        spec.name === "Dimensions"
          ? "FLOAT"
          : spec.name === "Primitives — Color"
            ? "COLOR"
            : "COLOR";
      if (variable.resolvedType !== expectedType) {
        fail(
          errors,
          `Variable ${spec.name}/${variable.name} has unsupported type ${JSON.stringify(variable.resolvedType)}; expected ${expectedType}`,
        );
        continue;
      }

      const valuesByMode = variable.valuesByMode;
      if (!valuesByMode || typeof valuesByMode !== "object") {
        fail(errors, `Variable ${variable.name} is missing valuesByMode`);
        continue;
      }
      if (!(mode.modeId in valuesByMode)) {
        fail(errors, `Variable ${variable.name} is missing a value for mode ${mode.name}`);
        continue;
      }
      const unexpectedModeIds = Object.keys(valuesByMode).filter(
        (modeId) => modeId !== mode.modeId && valuesByMode[modeId] !== undefined,
      );
      if (unexpectedModeIds.length > 0) {
        fail(
          errors,
          `Variable ${variable.name} has unexpected mode value(s): ${unexpectedModeIds.join(", ")}`,
        );
        continue;
      }
      const value = valuesByMode[mode.modeId];
      if (value === null || value === undefined) {
        fail(errors, `Variable ${variable.name} has an empty value for mode ${mode.name}`);
        continue;
      }

      const rawWeb = variable.codeSyntax?.WEB;
      if (typeof rawWeb !== "string" || rawWeb.trim() === "") {
        fail(errors, `Variable ${variable.name} is missing codeSyntax.WEB`);
        continue;
      }
      const web = rawWeb.trim();

      const isBreakpoint =
        spec.name === "Dimensions" && variable.name.startsWith("layout/breakpoint/");

      if (isBreakpoint) {
        if (!/^\d+(?:\.\d+)?px$/.test(web)) {
          fail(
            errors,
            `Breakpoint ${variable.name} must use a literal media-query value in codeSyntax.WEB; found ${JSON.stringify(web)}`,
          );
          continue;
        }
        if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
          fail(errors, `Breakpoint ${variable.name} has invalid numeric value ${JSON.stringify(value)}`);
          continue;
        }
        if (`${formatNumber(value)}px` !== web) {
          fail(
            errors,
            `Breakpoint ${variable.name} value ${formatNumber(value)}px does not match codeSyntax.WEB ${web}`,
          );
          continue;
        }
        records.push({
          id: variable.id,
          key: variable.key,
          name: variable.name,
          collection: spec.name,
          resolvedType: variable.resolvedType,
          modeName: mode.name,
          kind: "breakpoint",
          cssProperty: null,
          valueCss: web,
          outputValue: web,
        });
        continue;
      }

      const cssProperty = parseVarCodeSyntax(web);
      if (!cssProperty) {
        fail(
          errors,
          `Variable ${variable.name} has malformed codeSyntax.WEB ${JSON.stringify(web)}; expected var(--kebab-case)`,
        );
        continue;
      }
      if (!isCssCustomPropertyName(cssProperty)) {
        fail(
          errors,
          `Variable ${variable.name} has invalid CSS custom-property name ${cssProperty}`,
        );
        continue;
      }

      if (isAliasValue(value)) {
        records.push({
          id: variable.id,
          key: variable.key,
          name: variable.name,
          collection: spec.name,
          resolvedType: variable.resolvedType,
          modeName: mode.name,
          kind: "alias",
          cssProperty,
          aliasTargetId: value.id,
          outputValue: null,
        });
        continue;
      }

      if (variable.resolvedType === "COLOR") {
        if (!isColorValue(value)) {
          fail(
            errors,
            `Color variable ${variable.name} has unsupported value ${JSON.stringify(value)}`,
          );
          continue;
        }
        let valueCss;
        try {
          valueCss = formatColor(value);
        } catch (error) {
          fail(errors, `Color variable ${variable.name}: ${error.message}`);
          continue;
        }
        records.push({
          id: variable.id,
          key: variable.key,
          name: variable.name,
          collection: spec.name,
          resolvedType: variable.resolvedType,
          modeName: mode.name,
          kind: "value",
          cssProperty,
          valueCss,
          outputValue: valueCss,
        });
        continue;
      }

      if (variable.resolvedType === "FLOAT") {
        if (typeof value !== "number" || !Number.isFinite(value)) {
          fail(errors, `Dimension ${variable.name} has non-numeric value ${JSON.stringify(value)}`);
          continue;
        }
        if (variable.name.startsWith("layout/grid/columns/")) {
          if (!Number.isInteger(value) || value < 0) {
            fail(
              errors,
              `Grid column token ${variable.name} must be a non-negative integer; found ${value}`,
            );
            continue;
          }
          const valueCss = String(value);
          records.push({
            id: variable.id,
            key: variable.key,
            name: variable.name,
            collection: spec.name,
            resolvedType: variable.resolvedType,
            modeName: mode.name,
            kind: "value",
            cssProperty,
            valueCss,
            outputValue: valueCss,
          });
          continue;
        }
        if (!CSS_VALUE_PREFIXES.some((prefix) => variable.name.startsWith(prefix))) {
          fail(errors, `Unsupported FLOAT token path: ${variable.name}`);
          continue;
        }
        if (value < 0) {
          fail(errors, `Dimension ${variable.name} must not be negative; found ${value}`);
          continue;
        }
        const valueCss = `${formatNumber(value)}px`;
        records.push({
          id: variable.id,
          key: variable.key,
          name: variable.name,
          collection: spec.name,
          resolvedType: variable.resolvedType,
          modeName: mode.name,
          kind: "value",
          cssProperty,
          valueCss,
          outputValue: valueCss,
        });
        continue;
      }

      fail(errors, `Variable ${variable.name} has unsupported resolvedType ${variable.resolvedType}`);
    }
  }

  const collectionById = new Map(
    snapshot.collections.filter((collection) => collection?.id).map((collection) => [collection.id, collection]),
  );
  for (const variable of snapshot.variables) {
    const collection = collectionById.get(variable.variableCollectionId);
    if (
      collection &&
      allowedNames.has(collection.name) &&
      Array.isArray(collection.variableIds) &&
      !collection.variableIds.includes(variable.id)
    ) {
      fail(
        errors,
        `Variable ${variable.name} belongs to ${collection.name} but is not listed in its variableIds`,
      );
    }
  }

  if (records.length !== liveTotal && errors.length === 0) {
    fail(errors, `Exported ${records.length} tokens but collections listed ${liveTotal} variables`);
  }
  if (liveTotal !== EXPECTED_TOTAL_VARIABLES) {
    warnings.push(`Live total is ${liveTotal} variables, baseline is ${EXPECTED_TOTAL_VARIABLES}`);
  }
  if (errors.length > 0) {
    reportFailure(errors);
  }

  const recordById = new Map(records.map((record) => [record.id, record]));
  const cssPropertyToRecord = new Map();
  for (const record of records) {
    if (!record.cssProperty) {
      continue;
    }
    if (cssPropertyToRecord.has(record.cssProperty)) {
      fail(
        errors,
        `Duplicate CSS custom-property --${record.cssProperty} produced by ${cssPropertyToRecord.get(record.cssProperty).name} and ${record.name}`,
      );
    } else {
      cssPropertyToRecord.set(record.cssProperty, record);
    }
  }

  for (const record of records) {
    if (record.kind !== "alias") {
      continue;
    }
    const target = recordById.get(record.aliasTargetId);
    if (!target) {
      fail(
        errors,
        `Semantic alias ${record.name} points to ${record.aliasTargetId}, which is not in the exported collections`,
      );
      continue;
    }
    if (!target.cssProperty) {
      fail(
        errors,
        `Semantic alias ${record.name} points to ${target.name}, which has no CSS custom property`,
      );
      continue;
    }
    if (target.resolvedType !== record.resolvedType) {
      fail(
        errors,
        `Semantic alias ${record.name} (${record.resolvedType}) points to incompatible type ${target.resolvedType}`,
      );
      continue;
    }
    const seen = new Set([record.id]);
    let cursor = target;
    let cycle = false;
    while (cursor?.kind === "alias") {
      if (seen.has(cursor.id)) {
        cycle = true;
        break;
      }
      seen.add(cursor.id);
      cursor = recordById.get(cursor.aliasTargetId);
    }
    if (cycle) {
      fail(errors, `Semantic alias cycle detected at ${record.name}`);
      continue;
    }
    record.outputValue = `var(--${target.cssProperty})`;
  }

  if (errors.length > 0) {
    reportFailure(errors);
  }

  const sortedRecords = [];
  for (const spec of EXPECTED_COLLECTIONS) {
    sortedRecords.push(
      ...sortByName(records.filter((record) => record.collection === spec.name)),
    );
  }

  const breakpointsByName = {};
  for (const record of sortedRecords.filter((item) => item.kind === "breakpoint")) {
    breakpointsByName[record.name] = record.valueCss;
  }

  const textStyles = prepareTextStyles(snapshot.textStyles, warnings, errors);
  if (errors.length > 0) {
    reportFailure(errors);
  }

  const tokensCss = renderTokensCss(sortedRecords, source, snapshot.effectStyles);
  const typographyCss = renderTypographyCss(textStyles, source, sortedRecords.length);
  const tokensMeta = renderTokensMeta(
    sortedRecords,
    textStyles,
    source,
    ignoredCollections,
    breakpointsByName,
  );

  const generatedFiles = [
    { path: OUTPUTS.tokensCss, content: tokensCss },
    { path: OUTPUTS.tokensMeta, content: tokensMeta },
    { path: OUTPUTS.typographyCss, content: typographyCss },
  ];

  if (check) {
    const stale = [];
    for (const file of generatedFiles) {
      let existing = null;
      try {
        existing = fs.readFileSync(file.path, "utf8");
      } catch {
        existing = null;
      }
      if (existing !== file.content) {
        stale.push({
          path: path.relative(ROOT, file.path),
          detail:
            existing === null
              ? "missing generated file"
              : stableLineDiff(file.content, existing),
        });
      }
    }
    if (stale.length > 0) {
      console.error("Design token outputs are out of date. Run `npm run tokens:sync`.");
      for (const item of stale) {
        console.error(`  - ${item.path}: ${item.detail}`);
      }
      process.exit(1);
    }
    printSummary(sortedRecords, textStyles, warnings, "up to date");
    return;
  }

  for (const file of generatedFiles) {
    fs.mkdirSync(path.dirname(file.path), { recursive: true });
    const previous = fs.existsSync(file.path) ? fs.readFileSync(file.path, "utf8") : null;
    if (previous !== file.content) {
      fs.writeFileSync(file.path, file.content);
    }
  }

  printSummary(sortedRecords, textStyles, warnings, "generated");
}

function prepareTextStyles(rawStyles, warnings, errors) {
  if (rawStyles.length !== EXPECTED_TEXT_STYLE_COUNT) {
    warnings.push(
      `Live text style count is ${rawStyles.length}, baseline is ${EXPECTED_TEXT_STYLE_COUNT}`,
    );
  }
  const styles = [];
  const seenSlugs = new Set();

  for (const raw of rawStyles) {
    if (!raw?.name || typeof raw.name !== "string") {
      fail(errors, "A text style is missing its name");
      continue;
    }
    const segments = raw.name.split("/");
    if (segments.length !== 2) {
      fail(errors, `Text style name must be "<Language>/<Style>"; found ${JSON.stringify(raw.name)}`);
      continue;
    }
    const language = slugify(segments[0]);
    const styleName = segments[1].trim();
    const slug = `${language}-${slugify(styleName)}`;
    if (!language || !slug || seenSlugs.has(slug)) {
      fail(errors, `Duplicate or invalid text style slug for ${raw.name}`);
      continue;
    }
    seenSlugs.add(slug);

    const family = raw.fontName?.family;
    if (typeof family !== "string" || family.trim() === "") {
      fail(errors, `Text style ${raw.name} is missing fontName.family`);
      continue;
    }
    const weightFromVariation = raw.fontName?.variationSettings?.wght;
    const weightFromStyle = FONT_WEIGHT_BY_STYLE[slugify(raw.fontName?.style ?? "")];
    const weight =
      typeof weightFromVariation === "number" && Number.isFinite(weightFromVariation)
        ? weightFromVariation
        : weightFromStyle;
    if (!weight || !Number.isFinite(weight)) {
      fail(errors, `Text style ${raw.name} has unsupported weight ${JSON.stringify(raw.fontName)}`);
      continue;
    }
    if (typeof raw.fontSize !== "number" || !Number.isFinite(raw.fontSize) || raw.fontSize <= 0) {
      fail(errors, `Text style ${raw.name} has invalid fontSize ${JSON.stringify(raw.fontSize)}`);
      continue;
    }
    let lineHeight;
    if (raw.lineHeight?.unit === "PERCENT") {
      lineHeight = `${formatNumber(raw.lineHeight.value)}%`;
    } else if (raw.lineHeight?.unit === "PIXELS") {
      lineHeight = `${formatNumber(raw.lineHeight.value)}px`;
    } else if (raw.lineHeight?.unit === "AUTO") {
      lineHeight = "normal";
    } else {
      fail(errors, `Text style ${raw.name} has unsupported lineHeight ${JSON.stringify(raw.lineHeight)}`);
      continue;
    }
    let letterSpacing;
    if (raw.letterSpacing?.unit === "PIXELS") {
      letterSpacing = `${formatNumber(raw.letterSpacing.value)}px`;
    } else if (raw.letterSpacing?.unit === "PERCENT") {
      letterSpacing = `${formatNumber(raw.letterSpacing.value)}%`;
    } else {
      fail(
        errors,
        `Text style ${raw.name} has unsupported letterSpacing ${JSON.stringify(raw.letterSpacing)}`,
      );
      continue;
    }

    styles.push({
      name: raw.name,
      slug,
      language,
      styleName,
      family,
      fontSize: `${formatNumber(raw.fontSize)}px`,
      fontWeight: String(weight),
      lineHeight,
      letterSpacing,
      styleLabel: slugify(raw.fontName?.style ?? "") || `weight-${weight}`,
    });
  }

  return styles.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

function generatedBanner(source, extraLines = []) {
  const lines = [
    "/* ==========================================================================",
    " * GENERATED FILE — DO NOT EDIT MANUALLY.",
    ` * Source: Figma file "${source.figmaFileName}" (${source.figmaFileKey})`,
    " * Regenerate: npm run tokens:sync",
    " * Check drift: npm run tokens:check",
    ...extraLines.map((line) => ` * ${line}`),
    " * ========================================================================== */",
  ];
  return lines.join("\n");
}

function formatEffectColor(c) {
  const r = Math.round(Number(c.r || 0) * 255);
  const g = Math.round(Number(c.g || 0) * 255);
  const b = Math.round(Number(c.b || 0) * 255);
  const a = Math.round(Number(c.a ?? 1) * 1000) / 1000;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function renderTokensCss(records, source, effectStyles = []) {
  const lines = [
    generatedBanner(source, [
      "Input: scripts/figma-export.json (machine-generated via Figma Plugin API)",
      "Only the approved local collections are exported. Breakpoint literals live in tokens.meta.js.",
    ]),
    ":root {",
  ];

  for (const spec of EXPECTED_COLLECTIONS) {
    const collectionRecords = records.filter((record) => record.collection === spec.name);
    const cssRecords = collectionRecords.filter((record) => record.cssProperty);
    const commentMode = collectionRecords[0]?.modeName ?? spec.mode;
    lines.push(
      `  /* ${spec.name} · mode: ${commentMode} · ${collectionRecords.length} variables (${cssRecords.length} CSS custom properties) */`,
    );
    for (const record of cssRecords) {
      lines.push(`  --${record.cssProperty}: ${record.outputValue};`);
    }
  }

  if (Array.isArray(effectStyles) && effectStyles.length > 0) {
    lines.push(`  /* Effect Styles · ${effectStyles.length} styles */`);
    for (const style of effectStyles) {
      const prop = style.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const shadows = (style.effects || [])
        .filter((e) => e.visible !== false && (e.type === "INNER_SHADOW" || e.type === "DROP_SHADOW"))
        .map((e) => {
          const inset = e.type === "INNER_SHADOW" ? "inset " : "";
          const x = e.offset?.x ?? 0;
          const y = e.offset?.y ?? 0;
          const blur = e.radius ?? 0;
          const spread = e.spread ?? 0;
          return `${inset}${x}px ${y}px ${blur}px ${spread}px ${formatEffectColor(e.color || {})}`;
        });
      if (shadows.length > 0) {
        lines.push(`  --shadow-${prop}: ${shadows.join(", ")};`);
      }
    }
  }

  lines.push("}", "");
  return lines.join("\n");
}

function renderTypographyCss(textStyles, source, variableCount) {
  const languages = [...new Set(textStyles.map((style) => style.language))].sort();
  const familyByLanguage = new Map();
  for (const language of languages) {
    const families = [...new Set(textStyles.filter((style) => style.language === language).map((style) => style.family))];
    if (families.length !== 1) {
      throw new Error(
        `Expected exactly one font family for language "${language}"; found ${families.join(", ")}`,
      );
    }
    familyByLanguage.set(language, families[0]);
  }
  const uiStack = [
    ...languages.map((language) => `var(--font-family-${language})`),
    "Arial",
    "sans-serif",
  ].join(", ");

  const lines = [
    generatedBanner(source, [
      `Typography metadata exported separately from the ${variableCount} Figma Variables.`,
      "Vertical trim is applied only to generated Myanmar text-style utilities (native form controls excluded); see docs/design-system/03-typography.md.",
    ]),
    ":root {",
    "  /* Font families */",
  ];
  for (const language of languages) {
    lines.push(
      `  --font-family-${language}: ${JSON.stringify(familyByLanguage.get(language))};`,
    );
  }
  lines.push(`  --font-family-ui: ${uiStack};`);

  for (const style of textStyles) {
    lines.push("", `  /* ${style.name} */`);
    lines.push(
      `  --typography-${style.slug}-font-family: var(--font-family-${style.language});`,
    );
    lines.push(`  --typography-${style.slug}-font-size: ${style.fontSize};`);
    lines.push(`  --typography-${style.slug}-font-weight: ${style.fontWeight};`);
    lines.push(`  --typography-${style.slug}-line-height: ${style.lineHeight};`);
    lines.push(`  --typography-${style.slug}-letter-spacing: ${style.letterSpacing};`);
  }

  lines.push("}", "");

  const myanmarStyles = textStyles.filter((style) => style.language === "myanmar");
  if (myanmarStyles.length > 0) {
    lines.push(
      "/* Myanmar text styles — vertical trim for text content only (English styles are unchanged) */",
      `${myanmarStyles.map((style) => `.text-ds-${style.slug}`).join(",\n")} {`,
      "  text-box: trim-both cap alphabetic;",
      "}",
      "",
      "/* Native form controls apply text-box trimming inconsistently (Chromium clips Myanmar glyph ink; Firefox shifts the text), so restore normal text boxes there. */",
      `${myanmarStyles.map((style) => `.text-ds-${style.slug}:is(input, select, textarea)`).join(",\n")} {`,
      "  text-box: normal;",
      "}",
      "",
    );
  }
  return lines.join("\n");
}

function renderTokensMeta(
  records,
  textStyles,
  source,
  ignoredCollections,
  breakpointsByName,
) {
  const colors = {};
  const spacing = {};
  const borderRadius = {};
  const borderWidth = {};
  const height = {};
  const minHeight = {};
  const width = {};
  const maxWidth = {};
  const size = {};
  const gridTemplateColumns = {};
  const screens = {};

  for (const record of records) {
    if (!record.cssProperty) {
      continue;
    }
    const cssVar = `var(--${record.cssProperty})`;
    if (record.collection === "Semantic — Color") {
      const parts = record.name.replace(/^color\//, "").split("/");
      if (parts.length === 0 || parts.some((part) => !part)) {
        throw new Error(`Unable to map semantic color token name ${record.name}`);
      }
      setNested(colors, ["ds", ...parts], cssVar);
      continue;
    }
    if (record.collection !== "Dimensions") {
      continue;
    }
    let match;
    if ((match = /^space\/(.+)$/.exec(record.name))) {
      spacing[`ds-${match[1]}`] = cssVar;
    } else if ((match = /^radius\/(.+)$/.exec(record.name))) {
      borderRadius[`ds-${match[1]}`] = cssVar;
    } else if ((match = /^border\/width\/(.+)$/.exec(record.name))) {
      borderWidth[`ds-${match[1]}`] = cssVar;
    } else if ((match = /^size\/control\/(.+)$/.exec(record.name))) {
      height[`ds-control-${match[1]}`] = cssVar;
      minHeight[`ds-control-${match[1]}`] = cssVar;
    } else if ((match = /^size\/icon\/(.+)$/.exec(record.name))) {
      width[`ds-icon-${match[1]}`] = cssVar;
      height[`ds-icon-${match[1]}`] = cssVar;
      size[`ds-icon-${match[1]}`] = cssVar;
    } else if ((match = /^size\/container\/(.+)$/.exec(record.name))) {
      maxWidth[`ds-container-${match[1]}`] = cssVar;
      width[`ds-container-${match[1]}`] = cssVar;
    } else if ((match = /^size\/layout\/(.+)$/.exec(record.name))) {
      height[`ds-layout-${match[1]}`] = cssVar;
    } else if ((match = /^layout\/grid\/gutter\/(.+)$/.exec(record.name))) {
      spacing[`ds-grid-gutter-${match[1]}`] = cssVar;
    } else if ((match = /^layout\/grid\/margin\/(.+)$/.exec(record.name))) {
      spacing[`ds-grid-margin-${match[1]}`] = cssVar;
    } else if ((match = /^layout\/grid\/columns\/(.+)$/.exec(record.name))) {
      gridTemplateColumns[`ds-${match[1]}`] = `repeat(${cssVar}, minmax(0, 1fr))`;
    }
  }

  for (const [name, value] of Object.entries(breakpointsByName)) {
    const match = /^layout\/breakpoint\/(.+)-min$/.exec(name);
    if (!match) {
      throw new Error(`Unsupported breakpoint token name: ${name}`);
    }
    screens[`ds-${match[1]}`] = value;
  }

  const fontFamily = {
    "ds-ui": "var(--font-family-ui)",
  };
  const fontFamilies = new Map();
  for (const style of textStyles) {
    fontFamilies.set(style.language, style.family);
  }
  for (const [language] of [...fontFamilies.entries()].sort(([a], [b]) =>
    a < b ? -1 : a > b ? 1 : 0,
  )) {
    fontFamily[`ds-${language}`] = `var(--font-family-${language}), sans-serif`;
  }

  const fontSize = {};
  for (const style of textStyles) {
    fontSize[`ds-${style.slug}`] = [
      `var(--typography-${style.slug}-font-size)`,
      {
        lineHeight: `var(--typography-${style.slug}-line-height)`,
        letterSpacing: `var(--typography-${style.slug}-letter-spacing)`,
      },
    ];
  }

  const weightByValue = new Map();
  for (const style of textStyles) {
    if (!weightByValue.has(style.fontWeight)) {
      weightByValue.set(style.fontWeight, style.styleLabel);
    }
  }
  const fontWeight = {};
  const usedWeightKeys = new Set();
  for (const [weight, label] of [...weightByValue.entries()].sort(([a], [b]) => Number(a) - Number(b))) {
    let key = `ds-${label}`;
    if (usedWeightKeys.has(key)) {
      key = `ds-weight-${weight}`;
    }
    usedWeightKeys.add(key);
    fontWeight[key] = weight;
  }

  const tailwindTheme = {
    colors,
    spacing,
    borderRadius,
    borderWidth,
    height,
    minHeight,
    width,
    maxWidth,
    size,
    gridTemplateColumns,
    screens,
    fontFamily,
    fontSize,
    fontWeight,
  };

  const counts = {
    collections: EXPECTED_COLLECTIONS.length,
    variables: records.length,
    cssCustomProperties: records.filter((record) => record.cssProperty).length,
    breakpointValues: records.filter((record) => record.kind === "breakpoint").length,
    colorVariables: records.filter((record) => record.resolvedType === "COLOR").length,
    dimensionVariables: records.filter((record) => record.resolvedType === "FLOAT").length,
    textStyles: textStyles.length,
    perCollection: Object.fromEntries(
      EXPECTED_COLLECTIONS.map((spec) => [
        spec.name,
        records.filter((record) => record.collection === spec.name).length,
      ]),
    ),
  };

  const meta = {
    source: {
      figmaFileName: source.figmaFileName,
      figmaFileKey: source.figmaFileKey,
      exporter: source.exporter ?? "figma-plugin-api",
    },
    counts,
    breakpoints: breakpointsByName,
    ignoredCollections,
    tailwindTheme,
  };

  return [
    "// GENERATED FILE — DO NOT EDIT MANUALLY.",
    `// Source: Figma file "${source.figmaFileName}" (${source.figmaFileKey})`,
    "// Regenerate: npm run tokens:sync",
    "// Check drift: npm run tokens:check",
    "// This module is consumed by tailwind.config.js; it contains no raw Figma values except literal media-query breakpoints.",
    "",
    `export const source = ${JSON.stringify(meta.source, null, 2)};`,
    "",
    `export const counts = ${JSON.stringify(meta.counts, null, 2)};`,
    "",
    `export const breakpoints = ${JSON.stringify(meta.breakpoints, null, 2)};`,
    "",
    `export const ignoredCollections = ${JSON.stringify(meta.ignoredCollections, null, 2)};`,
    "",
    `export const tailwindTheme = ${JSON.stringify(meta.tailwindTheme, null, 2)};`,
    "",
  ].join("\n");
}

function printSummary(records, textStyles, warnings, action) {
  const cssCount = records.filter((record) => record.cssProperty).length;
  const breakpointCount = records.filter((record) => record.kind === "breakpoint").length;
  const hash = crypto
    .createHash("sha256")
    .update(records.map((record) => `${record.id}:${record.outputValue ?? record.valueCss}`).join("\n"))
    .digest("hex")
    .slice(0, 12);
  const perCollection = EXPECTED_COLLECTIONS.map(
    (spec) =>
      `${spec.name}: ${records.filter((record) => record.collection === spec.name).length}`,
  ).join(", ");
  console.log(`Figma design tokens ${action}.`);
  console.log(`  Collections: ${EXPECTED_COLLECTIONS.length} (${perCollection})`);
  console.log(
    `  Variables: ${records.length} (${cssCount} CSS custom properties + ${breakpointCount} literal breakpoints)`,
  );
  console.log(`  Text styles: ${textStyles.length}`);
  console.log(`  Snapshot hash: ${hash}`);
  for (const warning of warnings) {
    console.log(`  Warning: ${warning}`);
  }
}

function reportFailure(errors) {
  console.error("Figma token sync failed:");
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

try {
  main();
} catch (error) {
  console.error("Figma token sync failed:");
  console.error(`  - ${error?.stack ?? error}`);
  process.exit(1);
}
