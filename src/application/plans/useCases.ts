import { sortPlansById } from "../../domain/plans/rules.ts";
import type { ListPlansUseCase, PlanReadRepository } from "./ports";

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
