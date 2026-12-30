import {
  CustomerDomainError,
  type CreateCustomerInput,
  type CustomerPaymentInput,
  type UpdateCustomerInput,
  type ValidatedCreateCustomerData,
  type ValidatedCustomerPayment,
  type ValidatedUpdateCustomerData,
} from "./entities.ts";

/**
 * Parses and validates a customer ID as a positive integer.
 */
export function parseCustomerId(customerId: string | number): number {
  const cid = Number(customerId);
  if (!Number.isInteger(cid) || cid <= 0) {
    throw new CustomerDomainError(400, "Invalid customer id");
  }
  return cid;
}

/**
 * Validates and normalizes customer edit input.
 * Preserves the legacy status normalization (anything other than `"Active"`
 * becomes `"Inactive"`).
 */
export function validateUpdateCustomerInput(
  data: Partial<UpdateCustomerInput> | null | undefined
): ValidatedUpdateCustomerData {
  const fullName = String(data?.full_name || "").trim();
  const phoneNumber = String(data?.phone_number || "").trim();
  const status = data?.status === "Active" ? "Active" : "Inactive";

  if (!fullName || !phoneNumber) {
    throw new CustomerDomainError(400, "Full name and phone number are required");
  }

  return { fullName, phoneNumber, status };
}

/**
 * Validates payment input fields used when creating or renewing a customer.
 */
export function validateCustomerPaymentInput(
  body: Partial<CustomerPaymentInput> | null | undefined
): ValidatedCustomerPayment {
  const plan_id = Number(body?.plan_id);
  const amount = Number(body?.amount);
  const method = String(body?.method || "").trim();

  if (!Number.isInteger(plan_id) || plan_id <= 0) {
    throw new CustomerDomainError(400, "Please select a plan");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new CustomerDomainError(400, "Payment amount must be greater than 0");
  }
  if (!method) {
    throw new CustomerDomainError(400, "Payment method is required");
  }
  return { plan_id, amount, method };
}

/**
 * Validates and normalizes input for creating a new customer + pending
 * subscription + pending payment.
 */
export function validateCreateCustomerInput(
  input: Partial<CreateCustomerInput> | null | undefined
): ValidatedCreateCustomerData {
  const fullName = String(input?.full_name || "").trim();
  const phoneNumber = String(input?.phone_number || "").trim();
  if (!fullName || !phoneNumber) {
    throw new CustomerDomainError(400, "Full name and phone number are required");
  }
  const payment = validateCustomerPaymentInput(input);
  const serverId = Number(input?.server_id);
  if (!Number.isInteger(serverId) || serverId <= 0) {
    throw new CustomerDomainError(400, "Please select a server");
  }
  return { fullName, phoneNumber, serverId, payment };
}

/**
 * Filters customers by case-insensitive substring across id, name, phone,
 * and status. Empty/whitespace search returns all items.
 */
export function filterCustomersBySearch<
  T extends { customer_id: number; full_name: string; phone_number: string; status: string },
>(customers: readonly T[], search: string): T[] {
  const q = search.trim().toLowerCase();
  if (!q) return [...customers];
  return customers.filter((c) =>
    [c.customer_id, c.full_name, c.phone_number, c.status].some((v) =>
      String(v ?? "").toLowerCase().includes(q)
    )
  );
}

/**
 * Orders customers descending by numeric ID (newest first) without mutating input.
 */
export function sortCustomersByIdDesc<T extends { customer_id: number }>(
  customers: readonly T[]
): T[] {
  return [...customers].sort((a, b) => b.customer_id - a.customer_id);
}
