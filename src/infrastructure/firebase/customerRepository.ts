import type {
  CustomerCreatePrechecks,
  CustomerCreateRepository,
  CustomerDeleteDependencies,
  CustomerDeleteRepository,
  CustomerDeleteTarget,
  CustomerListRepository,
  CustomerRenewPrechecks,
  CustomerRenewRepository,
  CustomerUpdateRepository,
} from "../../application/customers/ports";
import type {
  CreateCustomerResult,
  CustomerListItem,
  ValidatedCreateCustomerData,
  ValidatedCustomerPayment,
  ValidatedUpdateCustomerData,
} from "../../domain/customers/entities";

export interface FirestoreCustomerUpdateDeps {
  existsById(id: number): Promise<boolean>;
  findIdsByPhone(phoneNumber: string): Promise<number[]>;
  commitUpdateWithAuditLog(id: number, data: ValidatedUpdateCustomerData): Promise<void>;
}

/**
 * Creates a `CustomerUpdateRepository` adapter backed by injected Firestore
 * operations so the composition root can reuse existing helpers, batching,
 * `adminLogs`, and cache invalidation without duplicating Firebase setup.
 */
export function createFirestoreCustomerUpdateRepository(
  deps: FirestoreCustomerUpdateDeps
): CustomerUpdateRepository {
  return {
    existsById: deps.existsById,
    findIdsByPhone: deps.findIdsByPhone,
    updateWithAuditLog: deps.commitUpdateWithAuditLog,
  };
}

export interface FirestoreCustomerDeleteDeps {
  findTargetById(id: number): Promise<CustomerDeleteTarget | null>;
  loadDependencies(id: number): Promise<CustomerDeleteDependencies>;
  commitDeleteCascadeWithAuditLog(
    target: CustomerDeleteTarget,
    deps: CustomerDeleteDependencies
  ): Promise<void>;
}

/**
 * Creates a `CustomerDeleteRepository` adapter backed by injected Firestore
 * operations so cascade deletion, `adminLogs`, and cache invalidation reuse
 * existing composition-root helpers without duplicating Firebase setup.
 */
export function createFirestoreCustomerDeleteRepository(
  deps: FirestoreCustomerDeleteDeps
): CustomerDeleteRepository {
  return {
    findTargetById: deps.findTargetById,
    loadDependencies: deps.loadDependencies,
    deleteCascadeWithAuditLog: deps.commitDeleteCascadeWithAuditLog,
  };
}

export interface FirestoreCustomerCreateDeps {
  loadPrechecks(data: ValidatedCreateCustomerData): Promise<CustomerCreatePrechecks>;
  commitPendingCustomerBundle(
    data: ValidatedCreateCustomerData,
    planDurationDays: number
  ): Promise<CreateCustomerResult>;
}

export function createFirestoreCustomerCreateRepository(
  deps: FirestoreCustomerCreateDeps
): CustomerCreateRepository {
  return {
    loadPrechecks: deps.loadPrechecks,
    createPendingCustomerBundle: deps.commitPendingCustomerBundle,
  };
}

export interface FirestoreCustomerRenewDeps {
  loadPrechecks(customerId: number, planId: number): Promise<CustomerRenewPrechecks>;
  commitRenewalPayment(
    customerId: number,
    subscriptionId: number,
    payment: ValidatedCustomerPayment
  ): Promise<number>;
}

export function createFirestoreCustomerRenewRepository(
  deps: FirestoreCustomerRenewDeps
): CustomerRenewRepository {
  return {
    loadPrechecks: deps.loadPrechecks,
    createRenewalPayment: deps.commitRenewalPayment,
  };
}

export function createFirestoreCustomerListRepository(
  loadCustomersWithUsage: () => Promise<CustomerListItem[]>
): CustomerListRepository {
  return {
    listWithUsage: loadCustomersWithUsage,
  };
}
