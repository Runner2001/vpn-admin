import test from "node:test";
import assert from "node:assert/strict";
import { certificatePins, matchesCertificate } from "../lib/staff/outlineTransport.js";
import { createHash } from "node:crypto";

test("pins require a server ID and a complete SHA-256 fingerprint", () => {
  const hex = "ab".repeat(32);
  assert.deepEqual(certificatePins(JSON.stringify({ 1: hex.toUpperCase() })), { 1: hex });
  for (const raw of ['{"1":"abc"}', '{"bad":"'+hex+'"}', '[]', 'invalid']) {
    assert.throws(() => certificatePins(raw), { status: 503 });
  }
});

test("only the exact pinned certificate is accepted", () => {
  const cert = Buffer.from("test certificate bytes");
  const pin = createHash("sha256").update(cert).digest("hex");
  assert.equal(matchesCertificate(cert, pin), true);
  assert.equal(matchesCertificate(Buffer.from("other"), pin), false);
  assert.equal(matchesCertificate(cert, ""), false);
});
