// Offline unit tests for the Part 6 Access Keys use cases & domain rules.
// Run with `node --test tests/access-keys.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { AccessKeyDomainError, BYTES_PER_GB } from "../src/domain/accessKeys/entities.ts";
import {
  isOutlineNotFoundError,
  parseAccessKeyId,
  sortAccessKeysByIdDesc,
  validateUpdateKeyInput,
} from "../src/domain/accessKeys/rules.ts";
import {
  createDeleteKeyUseCase,
  createEnsureUsageLinkUseCase,
  createListKeysUseCase,
  createRevokeKeyUseCase,
  createUpdateKeyUseCase,
} from "../src/application/accessKeys/useCases.ts";

function makeOutline404() {
  const err = new Error("not found");
  err.name = "OutlineError";
  err.status = 404;
  return err;
}

function makeHarness(overrides = {}) {
  const calls = [];
  const defaultKey = {
    id: 5,
    subscriptionId: 10,
    customerId: 7,
    serverId: 1,
    outlineKeyId: "ok-5",
    keyName: "Alice #7",
    accessUrl: "ss://key5",
    publicToken: null,
    usageBaselineBytes: 1000,
    revokedAt: null,
  };
  const repository = {
    async listWithUsage() {
      return [
        { id: 2, customer: "B" },
        { id: 9, customer: "A" },
      ];
    },
    async findById(id) {
      return id === 5 ? defaultKey : null;
    },
    async findServerById(id) {
      return id === 1 ? { id: 1, name: "SG-1", apiUrl: "https://example.invalid/s" } : null;
    },
    async savePublicToken(id, token) {
      calls.push(["saveToken", id, token]);
    },
    generatePublicToken() {
      return "tok_new";
    },
    async commitUpdateWithAuditLog(id, outlineKeyId, keyName) {
      calls.push(["commitUpdate", id, outlineKeyId, keyName]);
    },
    async commitDeleteWithAuditLog(key) {
      calls.push(["commitDelete", key.id]);
    },
    async commitRevokeWithAuditLog(key) {
      calls.push(["commitRevoke", key.id]);
    },
    ...overrides.repository,
  };
  const outlineClient = {
    async renameKey(id, name) {
      calls.push(["renameKey", id, name]);
    },
    async removeDataLimit(id) {
      calls.push(["removeDataLimit", id]);
    },
    async setDataLimit(id, bytes) {
      calls.push(["setDataLimit", id, bytes]);
    },
    async deleteKey(id) {
      calls.push(["deleteKey", id]);
    },
    ...overrides.outline,
  };
  const outline = { forServer: () => outlineClient };
  return { calls, repository, outline };
}

test("domain rules validate ids, key updates, ordering, and Outline 404 detection", () => {
  assert.equal(parseAccessKeyId("4"), 4);
  assert.throws(() => parseAccessKeyId(0), (e) => e instanceof AccessKeyDomainError && e.status === 400);
  assert.deepEqual(sortAccessKeysByIdDesc([{ id: 1 }, { id: 4 }, { id: 2 }]).map((k) => k.id), [4, 2, 1]);

  const unlimited = validateUpdateKeyInput({ keyName: "  My Key  ", dataLimitGB: 0 }, 500);
  assert.equal(unlimited.keyName, "My Key");
  assert.equal(unlimited.outlineLimitBytes, null);

  const capped = validateUpdateKeyInput({ dataLimitGB: 10 }, 500);
  assert.equal(capped.outlineLimitBytes, 500 + 10 * BYTES_PER_GB);

  assert.throws(() => validateUpdateKeyInput({ keyName: "   " }), (e) => e instanceof AccessKeyDomainError && e.status === 400);
  assert.throws(() => validateUpdateKeyInput({ dataLimitGB: -1 }), (e) => e instanceof AccessKeyDomainError && e.status === 400);

  assert.equal(isOutlineNotFoundError(makeOutline404()), true);
  assert.equal(isOutlineNotFoundError(new Error("boom")), false);
});

test("listKeys returns keys sorted descending by id", async () => {
  const { repository } = makeHarness();
  const list = await createListKeysUseCase(repository)();
  assert.deepEqual(list.map((k) => k.id), [9, 2]);
});

test("ensureUsageLink generates and persists token when absent, rejects revoked keys", async () => {
  const { calls, repository } = makeHarness();
  const res = await createEnsureUsageLinkUseCase(repository)(5);
  assert.deepEqual(res, { publicToken: "tok_new" });
  assert.deepEqual(calls, [["saveToken", 5, "tok_new"]]);

  const revoked = makeHarness({
    repository: {
      async findById() {
        return { id: 5, revokedAt: "2026-12-01T00:00:00Z" };
      },
    },
  });
  await assert.rejects(
    () => createEnsureUsageLinkUseCase(revoked.repository)(5),
    (e) => e instanceof AccessKeyDomainError && e.status === 409
  );
});

test("updateKey renames key and sets byte limit relative to baseline", async () => {
  const { calls, repository, outline } = makeHarness();
  const res = await createUpdateKeyUseCase({ repository, outline })(5, {
    keyName: " Updated ",
    dataLimitGB: 5,
  });
  assert.deepEqual(res, { id: 5 });
  assert.deepEqual(calls, [
    ["renameKey", "ok-5", "Updated"],
    ["setDataLimit", "ok-5", 1000 + 5 * BYTES_PER_GB],
    ["commitUpdate", 5, "ok-5", "Updated"],
  ]);
});

test("deleteKey ignores Outline 404 and still commits Firestore deletion", async () => {
  const { calls, repository, outline } = makeHarness({
    outline: {
      async deleteKey() {
        calls.push(["deleteKey404"]);
        throw makeOutline404();
      },
    },
  });
  const res = await createDeleteKeyUseCase({ repository, outline })(5);
  assert.deepEqual(res, { id: 5 });
  assert.deepEqual(calls, [["deleteKey404"], ["commitDelete", 5]]);
});

test("revokeKey deletes on Outline before committing revoke and aborts on non-404 errors", async () => {
  const ok = makeHarness();
  const res = await createRevokeKeyUseCase({ repository: ok.repository, outline: ok.outline })(5);
  assert.deepEqual(res, { id: 5, status: "Revoked" });
  assert.deepEqual(ok.calls, [["deleteKey", "ok-5"], ["commitRevoke", 5]]);

  const failOutline = makeHarness({
    outline: {
      async deleteKey() {
        throw new Error("network error");
      },
    },
  });
  await assert.rejects(
    () => createRevokeKeyUseCase({ repository: failOutline.repository, outline: failOutline.outline })(5),
    /network error/
  );
  assert.deepEqual(failOutline.calls, []);
});
