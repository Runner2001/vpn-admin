export const PERMISSIONS = [
  "createCustomers", "viewOwnCustomers", "renewOwnCustomers",
  "collectPayments", "issueKeys", "viewOwnSales", "viewOwnSettlements",
];

export class StaffError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function validatePermissions(value) {
  if (!Array.isArray(value) || value.some(p => !PERMISSIONS.includes(p))) {
    throw new StaffError(400, "Invalid staff permissions.");
  }
  return [...new Set(value)];
}

export function requirePermission(actor, permission) {
  if (actor.role !== "staff" || !actor.permissions.includes(permission)) {
    throw new StaffError(403, "Permission denied.");
  }
}

export function requireOwnership(actor, customer) {
  if (!customer || customer.createdByUid !== actor.uid || customer.createdByRole !== "staff") {
    throw new StaffError(404, "Customer not found.");
  }
}

export function validateSalePermissions(actor, renewal) {
  requirePermission(actor, renewal ? "renewOwnCustomers" : "createCustomers");
  requirePermission(actor, "viewOwnCustomers");
  requirePermission(actor, "collectPayments");
  requirePermission(actor, "issueKeys");
}

export function textField(value, label, max = 120) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > max) throw new StaffError(400, `Enter a valid ${label}.`);
  return text;
}

export function positiveInteger(value, label) {
  if (!Number.isSafeInteger(value) || value <= 0) throw new StaffError(400, `Invalid ${label}.`);
  return value;
}

export function outstandingAfterSettlement(collected, settled, amount) {
  positiveInteger(amount, "settlement amount");
  if (!Number.isSafeInteger(collected) || !Number.isSafeInteger(settled) || amount > collected - settled) {
    throw new StaffError(409, "Settlement exceeds the outstanding balance.");
  }
  return settled + amount;
}
