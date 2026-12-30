import type { Plan, PlanInput } from "../../domain/plans/entities";

/**
 * Read port for listing VPN subscription plans from persistence.
 */
export interface PlanReadRepository {
  list(): Promise<Plan[]>;
}

/**
 * Write port for creating, updating, and deleting plans.
 */
export interface PlanWriteRepository {
  create(data: PlanInput): Promise<number>;
  findNameById(planId: number): Promise<string | null>;
  updateWithAuditLog(planId: number, data: PlanInput): Promise<void>;
  hasReferences(planId: number): Promise<boolean>;
  deleteWithAuditLog(planId: number, name: string): Promise<void>;
}

export type ListPlansUseCase = () => Promise<Plan[]>;
export type CreatePlanUseCase = (data: PlanInput) => Promise<Plan>;
export type UpdatePlanUseCase = (id: string | number, data: PlanInput) => Promise<Plan>;
export type DeletePlanUseCase = (id: string | number) => Promise<{ id: number }>;
