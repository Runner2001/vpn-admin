export type CustomerStatus = "Active" | "Inactive";

export interface UpdateCustomerInput {
  full_name: string;
  phone_number: string;
  status: string;
}

export interface ValidatedUpdateCustomerData {
  fullName: string;
  phoneNumber: string;
  status: CustomerStatus;
}

export interface UpdatedCustomer {
  customer_id: number;
  full_name: string;
  phone_number: string;
  status: CustomerStatus;
}

export interface CustomerPaymentInput {
  plan_id: number;
  amount: number;
  method: string;
}

export interface ValidatedCustomerPayment {
  plan_id: number;
  amount: number;
  method: string;
}

export interface CreateCustomerInput extends CustomerPaymentInput {
  full_name: string;
  phone_number: string;
  server_id: number;
}

export interface ValidatedCreateCustomerData {
  fullName: string;
  phoneNumber: string;
  serverId: number;
  payment: ValidatedCustomerPayment;
}

export interface CreateCustomerResult {
  customer: UpdatedCustomer;
  subscription_id: number;
  payment: { payment_id: number; payment_status: "pending" };
}

export interface RenewCustomerResult {
  payment: { payment_id: number; payment_status: "pending" };
}

export interface CustomerListUsage {
  used_gb: number | null;
  limit_gb: number | null;
  remaining_gb: number | null;
}

export interface CustomerListItem extends CustomerListUsage {
  customer_id: number;
  full_name: string;
  phone_number: string;
  status: string;
  plan_name: string | null;
  expires_at: string | null;
  server_id: number | null;
  server_name: string | null;
}

/**
 * Pure domain error carrying an HTTP-like status code for boundary translation
 * without importing infrastructure or API modules into Domain.
 */
export class CustomerDomainError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "CustomerDomainError";
    this.status = status;
  }
}
