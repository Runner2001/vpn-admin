import type {
  CreateCustomerInput,
  CreateCustomerResult,
  CustomerListItem,
  CustomerPaymentInput,
  RenewCustomerResult,
  UpdateCustomerInput,
  UpdatedCustomer,
  ValidatedCreateCustomerData,
  ValidatedCustomerPayment,
  ValidatedUpdateCustomerData,
} from "../../domain/customers/entities";

/**
 * Persistence port for the `updateCustomer` workflow.
 */
export interface CustomerUpdateRepository {
  existsById(customerId: number): Promise<boolean>;
  findIdsByPhone(phoneNumber: string): Promise<number[]>;
  updateWithAuditLog(customerId: number, data: ValidatedUpdateCustomerData): Promise<void>;
}

export interface CustomerDeleteTarget {
  id: number;
  fullName: string;
}

export interface CustomerDeleteDependencies {
  activeKeyCount: number;
  keyIds: number[];
  subscriptionIds: number[];
  paymentIds: number[];
}

/**
 * Persistence port for the `deleteCustomer` workflow.
 */
export interface CustomerDeleteRepository {
  findTargetById(customerId: number): Promise<CustomerDeleteTarget | null>;
  loadDependencies(customerId: number): Promise<CustomerDeleteDependencies>;
  deleteCascadeWithAuditLog(
    target: CustomerDeleteTarget,
    deps: CustomerDeleteDependencies
  ): Promise<void>;
}

export type DeleteCustomerUseCase = (
  customerId: string | number
) => Promise<{ customer_id: number }>;

export type UpdateCustomerUseCase = (
  customerId: string | number,
  data: UpdateCustomerInput
) => Promise<UpdatedCustomer>;

export interface CustomerCreatePrechecks {
  plan: { id: number; duration: number } | null;
  serverActive: boolean;
  serverFound: boolean;
  phoneExists: boolean;
}

export interface CustomerCreateRepository {
  loadPrechecks(data: ValidatedCreateCustomerData): Promise<CustomerCreatePrechecks>;
  createPendingCustomerBundle(
    data: ValidatedCreateCustomerData,
    planDurationDays: number
  ): Promise<CreateCustomerResult>;
}

export type CreateCustomerUseCase = (input: CreateCustomerInput) => Promise<CreateCustomerResult>;

export interface CustomerRenewPrechecks {
  planFound: boolean;
  latestSubscriptionId: number | null;
  hasPendingPayment: boolean;
}

export interface CustomerRenewRepository {
  loadPrechecks(customerId: number, planId: number): Promise<CustomerRenewPrechecks>;
  createRenewalPayment(
    customerId: number,
    subscriptionId: number,
    payment: ValidatedCustomerPayment
  ): Promise<number>;
}

export type RenewCustomerUseCase = (
  customerId: string | number,
  data: CustomerPaymentInput
) => Promise<RenewCustomerResult>;

export interface CustomerListRepository {
  listWithUsage(): Promise<CustomerListItem[]>;
}

export type ListCustomersUseCase = (search?: string) => Promise<CustomerListItem[]>;
