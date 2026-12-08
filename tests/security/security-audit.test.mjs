import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("detector identifies a service passing a server API URL to an Outline client", async () => {
  const fixture = await read("./fixtures/insecure-client-example.ts");
  assert.match(fixture, /getOutlineClient\s*\(\s*String\(server\.apiUrl\)\s*\)/);
});

test("detector identifies browser-side fetch calls to an Outline base URL", async () => {
  const fixture = await read("./fixtures/insecure-outline-example.ts");
  assert.match(fixture, /fetch\(baseUrl\s*\+\s*path/);
});

test("security audit reports the direct browser-to-Outline risk", async () => {
  const script = await read("../../scripts/security-audit.mjs");
  assert.match(script, /Outline Management API is called from the browser/);
  assert.match(script, /CRITICAL/);
});
