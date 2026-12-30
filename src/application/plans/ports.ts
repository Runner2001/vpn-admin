import type { Plan } from "../../domain/plans/entities";

/**
 * Read port for listing VPN subscription plans from persistence.
 */
export interface PlanReadRepository {
  list(): Promise<Plan[]>;
}

export type ListPlansUseCase = () => Promise<Plan[]>;
