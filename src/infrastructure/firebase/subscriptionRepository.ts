import type { SubscriptionRepository } from "../../application/subscriptions/ports";
import type {
  SubscriptionListItem,
  ValidatedUpdateSubscriptionData,
} from "../../domain/subscriptions/entities";

export interface FirestoreSubscriptionDeps {
  listWithFreshStatuses(): Promise<SubscriptionListItem[]>;
  existsById(subscriptionId: number): Promise<boolean>;
  findPlanNameById(planId: number): Promise<string | null>;
  updateWithAuditLog(
    subscriptionId: number,
    data: ValidatedUpdateSubscriptionData,
    planName: string
  ): Promise<void>;
  hasActiveAccessKey(subscriptionId: number): Promise<boolean>;
  deleteWithAuditLog(subscriptionId: number): Promise<void>;
}

export function createFirestoreSubscriptionRepository(
  deps: FirestoreSubscriptionDeps
): SubscriptionRepository {
  return {
    listWithFreshStatuses: deps.listWithFreshStatuses,
    existsById: deps.existsById,
    findPlanNameById: deps.findPlanNameById,
    updateWithAuditLog: deps.updateWithAuditLog,
    hasActiveAccessKey: deps.hasActiveAccessKey,
    deleteWithAuditLog: deps.deleteWithAuditLog,
  };
}
