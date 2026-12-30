import { PlanDomainError } from "../../domain/plans/entities.ts";
import { parsePlanId, parsePlanInput, sortPlansById } from "../../domain/plans/rules.ts";
import type {
  CreatePlanUseCase,
  DeletePlanUseCase,
  ListPlansUseCase,
  PlanReadRepository,
  PlanWriteRepository,
  UpdatePlanUseCase,
} from "./ports";

/**
 * Creates the `listPlans` application use case.
 * Fetches plans through the injected read port and applies domain ordering.
 */
export function createListPlansUseCase(repository: PlanReadRepository): ListPlansUseCase {
  return async () => {
    const plans = await repository.list();
    return sortPlansById(plans);
  };
}

export function createCreatePlanUseCase(repository: PlanWriteRepository): CreatePlanUseCase {
  return async (data) => {
    const parsed = parsePlanInput(data);
    const id = await repository.create(parsed);
    return { id, ...parsed };
  };
}

export function createUpdatePlanUseCase(repository: PlanWriteRepository): UpdatePlanUseCase {
  return async (id, data) => {
    const pid = parsePlanId(id);
    const existingName = await repository.findNameById(pid);
    if (existingName == null) {
      throw new PlanDomainError(404, "Plan not found");
    }
    const parsed = parsePlanInput(data);
    await repository.updateWithAuditLog(pid, parsed);
    return { id: pid, ...parsed };
  };
}

export function createDeletePlanUseCase(repository: PlanWriteRepository): DeletePlanUseCase {
  return async (id) => {
    const pid = parsePlanId(id);
    const existingName = await repository.findNameById(pid);
    if (existingName == null) {
      throw new PlanDomainError(404, "Plan not found");
    }
    if (await repository.hasReferences(pid)) {
      throw new PlanDomainError(
        409,
        "Cannot delete this plan because existing subscriptions or payments reference it."
      );
    }
    await repository.deleteWithAuditLog(pid, existingName);
    return { id: pid };
  };
}
