export const PAYMENT_STALE_CLAIM_MS = 2 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const BYTES_PER_GB = 1024 ** 3;

export interface ClaimedPayment {
  id: number;
  subscriptionId?: number | null;
  planId?: number | null;
  type?: string;
}

export interface ConfirmPaymentContext {
  subscription: {
    id: number;
    customerId: number;
    planId: number;
    serverId?: number | null;
    startDate: string;
    expiryDate?: string | null;
  };
  customer: {
    id: number;
    fullName: string;
  };
  plan: {
    id: number;
    name: string;
    duration: number;
    dataLimit: number;
  };
  existingKey: {
    id: number;
    serverId: number;
    outlineKeyId: string;
    accessUrl: string;
    publicToken?: string | null;
  } | null;
  server: {
    id: number;
    name: string;
    apiUrl: string;
  };
}

export interface ConfirmPaymentResult {
  payment_id: number;
  type: string;
  customer_id: number;
  customer: string;
  outline_key_id: string;
  access_url: string;
  public_token: string;
  expires_at: string;
  server_id: number;
  server: string;
  simulated: false;
}

/**
 * Pure domain error carrying an HTTP-like status code for boundary translation.
 */
export class PaymentDomainError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PaymentDomainError";
    this.status = status;
  }
}
