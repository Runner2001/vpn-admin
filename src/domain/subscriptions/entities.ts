export type SubscriptionStatusValue = "active" | "pending" | "expired" | "canceled";

export interface SubscriptionRecord {
  id: number;
  customerId: number;
  planId: number;
  startDate?: string | null;
  expiryDate?: string | null;
  status?: string | null;
}

export interface SubscriptionListItem {
  id: number;
  customer: string;
  plan: string;
  planId: number;
  startDate: string;
  expiryDate: string;
  status: string;
  rawStatus: string;
}

export interface UpdateSubscriptionInput {
  plan_id: number;
  startDate: string;
  expiryDate: string;
  status: string;
}

export interface ValidatedUpdateSubscriptionData {
  planId: number;
  startDateIso: string;
  expiryDateIso: string;
  status: SubscriptionStatusValue;
}

/**
 * Pure domain error carrying an HTTP-like status code for boundary translation.
 */
export class SubscriptionDomainError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "SubscriptionDomainError";
    this.status = status;
  }
}
