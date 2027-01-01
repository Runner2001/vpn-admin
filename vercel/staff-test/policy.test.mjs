import test from "node:test";
import assert from "node:assert/strict";
import { PERMISSIONS, requirePermission, requireOwnership, validatePermissions,
  validateSalePermissions, outstandingAfterSettlement } from "../lib/staff/policy.js";
import { requireOwner, nextIds } from "../lib/staff/firebase.js";

const staff = { uid: "staff-a", role: "staff", permissions: [...PERMISSIONS] };

test("staff cannot use owner operations or access another creator's customer", () => {
  assert.throws(() => requireOwner(staff), { status: 403 });
  assert.throws(() => requireOwnership(staff, { createdByUid: "staff-b", createdByRole: "staff" }), { status: 404 });
  assert.throws(() => requireOwnership(staff, { createdByUid: "staff-a", createdByRole: "owner" }), { status: 404 });
  assert.doesNotThrow(() => requireOwnership(staff, { createdByUid: "staff-a", createdByRole: "staff" }));
});
test("permissions cannot grant owner access and are checked for each sale", () => {
  assert.throws(() => validatePermissions(["manageUsers"]), { status: 400 });
  assert.deepEqual(validatePermissions(["issueKeys", "issueKeys"]), ["issueKeys"]);
  assert.throws(() => requirePermission({ role: "owner", permissions: PERMISSIONS }, "issueKeys"), { status: 403 });
  assert.doesNotThrow(() => validateSalePermissions(staff, true));
  for (const p of ["renewOwnCustomers", "viewOwnCustomers", "collectPayments", "issueKeys"]) {
    assert.throws(() => validateSalePermissions({ ...staff, permissions: staff.permissions.filter(x => x !== p) }, true), { status: 403 });
  }
});
test("settlements cannot exceed collections or use fractional amounts", () => {
  assert.equal(outstandingAfterSettlement(100, 30, 70), 100);
  assert.throws(() => outstandingAfterSettlement(100, 30, 71), { status: 409 });
  assert.throws(() => outstandingAfterSettlement(100, 30, 0.5), { status: 400 });
});
test("counter allocation preserves existing sequential IDs", () => {
  assert.deepEqual(nextIds({ customers: 4 }, ["customers", "payments"]), {
    result: { customers: 5, payments: 1 }, updates: { customers: 5, payments: 1 },
  });
});
