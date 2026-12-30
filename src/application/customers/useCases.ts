import { CustomerDomainError } from "../../domain/customers/entities.ts";
import {
  filterCustomersBySearch,
  parseCustomerId,
  sortCustomersByIdDesc,
  validateCreateCustomerInput,
  validateCustomerPaymentInput,
  validateUpdateCustomerInput,
} from "../../domain/customers/rules.ts";
import type {
  CreateCustomerUseCase,
  CustomerCreateRepository,
  CustomerDeleteRepository,
  CustomerListRepository,
  CustomerRenewRepository,
  CustomerUpdateRepository,
  DeleteCustomerUseCase,
  ListCustomersUseCase,
  RenewCustomerUseCase,
  UpdateCustomerUseCase,
} from "./ports";

/**
 * Creates the `updateCustomer` application use case.
 * Preserves the exact check order and error messages of the legacy `api.updateCustomer`.
 */
export function createUpdateCustomerUseCase(
  repository: CustomerUpdateRepository
): UpdateCustomerUseCase {
  return async (customerId, data) => {
    const cid = parseCustomerId(customerId);
    const exists = await repository.existsById(cid);
    if (!exists) {
      throw new CustomerDomainError(404, "Customer not found");
    }

    const validated = validateUpdateCustomerInput(data);
    const matchingIds = await repository.findIdsByPhone(validated.phoneNumber);
    if (matchingIds.some((id) => id !== cid)) {
      throw new CustomerDomainError(409, "Another customer already uses this phone number.");
    }

    await repository.updateWithAuditLog(cid, validated);
    return {
      customer_id: cid,
      full_name: validated.fullName,
      phone_number: validated.phoneNumber,
      status: validated.status,
    };
  };
}

/**
 * Creates the `deleteCustomer` application use case.
 * Rejects deletion while any unrevoked access key exists (409) and preserves
 * the exact check order and error messages of the legacy `api.deleteCustomer`.
 */
export function createDeleteCustomerUseCase(
  repository: CustomerDeleteRepository
): DeleteCustomerUseCase {
  return async (customerId) => {
    const cid = parseCustomerId(customerId);
    const target = await repository.findTargetById(cid);
    if (!target) {
      throw new CustomerDomainError(404, "Customer not found");
    }

    const deps = await repository.loadDependencies(cid);
    if (deps.activeKeyCount > 0) {
      throw new CustomerDomainError(
        409,
        "Revoke or delete this customer's active access key first before deleting."
      );
    }

    await repository.deleteCascadeWithAuditLog(target, deps);
    return { customer_id: cid };
  };
}

/**
 * Creates the `createCustomer` application use case.
 * Creates customer + pending subscription + pending payment without calling Outline.
 */
export function createCreateCustomerUseCase(
  repository: CustomerCreateRepository
): CreateCustomerUseCase {
  return async (input) => {
    const validated = validateCreateCustomerInput(input);
    const prechecks = await repository.loadPrechecks(validated);

    if (!prechecks.plan) {
      throw new CustomerDomainError(400, "Plan not found");
    }
    if (!prechecks.serverFound || !prechecks.serverActive) {
      throw new CustomerDomainError(400, "Server not found or disabled");
    }
    if (prechecks.phoneExists) {
      throw new CustomerDomainError(
        409,
        "A customer with this phone number already exists. Use Renew on that customer instead."
      );
    }

    return repository.createPendingCustomerBundle(validated, prechecks.plan.duration);
  };
}

/**
 * Creates the `renewCustomer` application use case.
 * Keeps the existing subscription running while creating a pending renewal payment.
 */
export function createRenewCustomerUseCase(
  repository: CustomerRenewRepository
): RenewCustomerUseCase {
  return async (customerId, data) => {
    const id = Number(customerId);
    if (!Number.isInteger(id)) {
      throw new CustomerDomainError(400, "Invalid customer id");
    }
    const payment = validateCustomerPaymentInput(data || {});
    const prechecks = await repository.loadPrechecks(id, payment.plan_id);

    if (!prechecks.planFound) {
      throw new CustomerDomainError(400, "Plan not found");
    }
    if (prechecks.latestSubscriptionId == null) {
      throw new CustomerDomainError(404, "Customer has no subscription yet");
    }
    if (prechecks.hasPendingPayment) {
      throw new CustomerDomainError(
        409,
        "This customer already has a pending payment. Confirm it first."
      );
    }

    const paymentId = await repository.createRenewalPayment(
      id,
      prechecks.latestSubscriptionId,
      payment
    );
    return { payment: { payment_id: paymentId, payment_status: "pending" } };
  };
}

/**
 * Creates the `listCustomers` application use case.
 * Applies domain search filtering and newest-first ordering.
 */
export function createListCustomersUseCase(
  repository: CustomerListRepository
): ListCustomersUseCase {
  return async (search = "") => {
    const rows = await repository.listWithUsage();
    return sortCustomersByIdDesc(filterCustomersBySearch(rows, search));
  };
}
