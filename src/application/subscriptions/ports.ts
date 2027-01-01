import type {
  SubscriptionListItem,
  UpdateSubscriptionInput,
  ValidatedUpdateSubscriptionData,
} from "../../domain/subscriptions/entities";

export interface SubscriptionRepository {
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

export type ListSubscriptionsUseCase = () => Promise<SubscriptionListItem[]>;
export type UpdateSubscriptionUseCase = (
  id: string | number,
  data: UpdateSubscriptionInput
) => Promise<{ id: number }>;
export type DeleteSubscriptionUseCase = (id: string | number) => Promise<{ id: number }>;
