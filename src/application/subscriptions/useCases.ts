import { SubscriptionDomainError } from "../../domain/subscriptions/entities.ts";
import {
  parseSubscriptionId,
  sortSubscriptionsByExpiryDesc,
  validateUpdateSubscriptionInput,
} from "../../domain/subscriptions/rules.ts";
import type {
  DeleteSubscriptionUseCase,
  ListSubscriptionsUseCase,
  SubscriptionRepository,
  UpdateSubscriptionUseCase,
} from "./ports";

export function createListSubscriptionsUseCase(
  repository: SubscriptionRepository
): ListSubscriptionsUseCase {
  return async () => {
    const items = await repository.listWithFreshStatuses();
    return sortSubscriptionsByExpiryDesc(items);
  };
}

export function createUpdateSubscriptionUseCase(
  repository: SubscriptionRepository
): UpdateSubscriptionUseCase {
  return async (id, data) => {
    const sid = parseSubscriptionId(id);
    if (!(await repository.existsById(sid))) {
      throw new SubscriptionDomainError(404, "Subscription not found");
    }

    const validated = validateUpdateSubscriptionInput(data);
    const planName = await repository.findPlanNameById(validated.planId);
    if (planName == null) {
      throw new SubscriptionDomainError(404, "Plan not found");
    }

    await repository.updateWithAuditLog(sid, validated, planName);
    return { id: sid };
  };
}

export function createDeleteSubscriptionUseCase(
  repository: SubscriptionRepository
): DeleteSubscriptionUseCase {
  return async (id) => {
    const sid = parseSubscriptionId(id);
    if (!(await repository.existsById(sid))) {
      throw new SubscriptionDomainError(404, "Subscription not found");
    }
    if (await repository.hasActiveAccessKey(sid)) {
      throw new SubscriptionDomainError(
        409,
        "Revoke or delete the active access key for this subscription first."
      );
    }

    await repository.deleteWithAuditLog(sid);
    return { id: sid };
  };
}
