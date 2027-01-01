// Offline unit tests for Part 7 Servers, Settings & Monitoring use cases.
// Run with `node --test tests/servers-monitoring.test.mjs`.

import test from "node:test";
import assert from "node:assert/strict";
import { ServerDomainError } from "../src/domain/servers/entities.ts";
import {
  buildServerMonitoringSummary,
  validateCreateServerInput,
  validateUpdateServerInput,
} from "../src/domain/servers/rules.ts";
import {
  createCreateServerUseCase,
  createGetServerMonitoringUseCase,
  createGetSettingsUseCase,
  createUpdateServerUseCase,
} from "../src/application/servers/useCases.ts";

function makeHarness(overrides = {}) {
  const calls = [];
  const repository = {
    async loadServers() {
      return [
        { id: 1, active: true, status: "Online", activeKeys: 3, usedGB: 1.25, remainingGB: 98.75 },
        { id: 2, active: true, status: "Unreachable", activeKeys: 1, usedGB: null, remainingGB: null },
        { id: 3, active: false, status: "Disabled", activeKeys: 0, usedGB: null, remainingGB: null },
      ];
    },
    async existsById(id) {
      return id === 1;
    },
    async create(data) {
      calls.push(["create", data]);
      return 4;
    },
    async update(id, patch) {
      calls.push(["update", id, patch]);
    },
    async hasActiveServer() {
      return true;
    },
    getCurrentAdminEmail() {
      return "admin@example.com";
    },
    ...overrides.repository,
  };
  const connectivity = {
    async verify(url) {
      calls.push(["verify", url]);
    },
    ...overrides.connectivity,
  };
  return { calls, repository, connectivity };
}

test("server validation rules trim, reject invalid URLs/numbers, and normalize trailing slashes", () => {
  const created = validateCreateServerInput({
    name: " SG-1 ",
    apiUrl: " https://1.2.3.4:1234/secret/// ",
    purchasedGB: 500,
    resetDay: 15,
  });
  assert.equal(created.name, "SG-1");
  assert.equal(created.apiUrl, "https://1.2.3.4:1234/secret");

  assert.throws(
    () => validateCreateServerInput({ name: "SG", apiUrl: "http://bad", purchasedGB: null, resetDay: null }),
    (e) => e instanceof ServerDomainError && e.status === 400
  );
  assert.throws(
    () => validateUpdateServerInput({ resetDay: 32 }),
    (e) => e instanceof ServerDomainError && e.status === 400
  );
});

test("createServer verifies connectivity before persisting and returns host without secret", async () => {
  const { calls, repository, connectivity } = makeHarness();
  const res = await createCreateServerUseCase({ repository, connectivity })({
    name: "SG-1",
    apiUrl: "https://1.2.3.4:9000/mysecret",
    purchasedGB: 100,
    resetDay: 1,
  });
  assert.deepEqual(res, { id: 4, name: "SG-1", host: "https://1.2.3.4:9000", active: true });
  assert.deepEqual(calls.map((c) => c[0]), ["verify", "create"]);

  const unreachable = makeHarness({
    connectivity: {
      async verify() {
        throw new Error("cert invalid");
      },
    },
  });
  await assert.rejects(
    () =>
      createCreateServerUseCase(unreachable)({
        name: "SG-1",
        apiUrl: "https://1.2.3.4:9000/mysecret",
        purchasedGB: null,
        resetDay: null,
      }),
    (e) => e instanceof ServerDomainError && e.status === 400 && e.message.includes("cert invalid")
  );
  assert.equal(unreachable.calls.length, 0);
});

test("updateServer enforces 404, empty-patch 400, and tests new apiUrl before update", async () => {
  const h = makeHarness();
  const update = createUpdateServerUseCase(h);
  await assert.rejects(() => update(99, { name: "X" }), (e) => e instanceof ServerDomainError && e.status === 404);
  await assert.rejects(() => update(1, {}), (e) => e instanceof ServerDomainError && e.status === 400);

  await update(1, { name: "New", apiUrl: "https://5.6.7.8:443/tok/" });
  assert.deepEqual(h.calls, [
    ["verify", "https://5.6.7.8:443/tok"],
    ["update", 1, { name: "New", apiUrl: "https://5.6.7.8:443/tok" }],
  ]);
});

test("monitoring summary aggregates active servers and computes status copy", async () => {
  const { repository } = makeHarness();
  const summary = await createGetServerMonitoringUseCase(repository, () => "10:00 AM")();
  assert.equal(summary.serversOnline, "1 / 2");
  assert.equal(summary.activeKeys, "4");
  assert.equal(summary.dataUsed, "1.25 GB");
  assert.equal(summary.dataRemaining, "98.75 GB");
  assert.equal(summary.vpnService, "Partly online");
  assert.equal(summary.lastChecked, "10:00 AM");
  assert.equal(summary.unreachableServers.length, 1);

  assert.equal(buildServerMonitoringSummary([], "t").vpnService, "No server added");
  assert.equal(
    buildServerMonitoringSummary(
      [{ active: true, status: "Online", activeKeys: 1, usedGB: 0, remainingGB: 10 }],
      "t"
    ).vpnService,
    "All servers online"
  );
  assert.equal(
    buildServerMonitoringSummary(
      [{ active: true, status: "Unreachable", activeKeys: 0, usedGB: null, remainingGB: null }],
      "t"
    ).vpnService,
    "Servers unreachable"
  );
});

test("getSettings returns configured flag and current admin email", async () => {
  const { repository } = makeHarness();
  const settings = await createGetSettingsUseCase(repository)();
  assert.deepEqual(settings, {
    outlineServer: { configured: true },
    adminAccount: { email: "admin@example.com" },
  });
});
