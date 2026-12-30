export interface Plan {
  id: number;
  name: string;
  price: number;
  duration: number;
  /** Data cap in GB; `0` means unlimited. */
  dataLimit: number;
}

export interface PlanInput {
  name: string;
  price: number;
  duration: number;
  dataLimit: number;
}

/**
 * Pure domain error carrying an HTTP-like status code for boundary translation.
 */
export class PlanDomainError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PlanDomainError";
    this.status = status;
  }
}

/**
 * Raw plan record as stored by an external persistence source before mapping
 * into the domain `Plan` entity.
 */
export interface PlanRecord {
  id: number;
  name?: unknown;
  price?: unknown;
  duration?: unknown;
  dataLimit?: unknown;
}
