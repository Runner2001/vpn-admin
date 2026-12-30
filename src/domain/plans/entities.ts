export interface Plan {
  id: number;
  name: string;
  price: number;
  duration: number;
  /** Data cap in GB; `0` means unlimited. */
  dataLimit: number;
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
