import type { ConfirmPaymentPersistencePort } from "../../application/payments/ports";

export function createFirestoreConfirmPaymentPersistence(
  deps: ConfirmPaymentPersistencePort
): ConfirmPaymentPersistencePort {
  return deps;
}
