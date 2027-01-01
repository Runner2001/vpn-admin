import { PaymentDomainError } from "../../domain/payments/entities.ts";
import {
  buildOutlineKeyName,
  computePlanBytes,
  computeSubscriptionDates,
  parsePaymentId,
} from "../../domain/payments/rules.ts";
import type {
  ConfirmPaymentOutlineClient,
  ConfirmPaymentOutlinePort,
  ConfirmPaymentPersistencePort,
  ConfirmPaymentUseCase,
} from "./ports";

/**
 * Orchestrates the 3-step `confirmPayment` saga:
 *   1. Claim the payment (`pending` -> `processing`) inside a Firestore transaction.
 *   2. Gather context and talk to Outline (never inside a DB transaction).
 *   3. Atomically commit access key, subscription, payment, customer, and audit log.
 * On failure, reverts `processing` -> `pending` and deletes any newly created Outline key.
 */
export function createConfirmPaymentUseCase(deps: {
  persistence: ConfirmPaymentPersistencePort;
  outline: ConfirmPaymentOutlinePort;
  now?: () => Date;
  logCleanupError?: (keyId: string, err: unknown) => void;
}): ConfirmPaymentUseCase {
  const getNow = deps.now ?? (() => new Date());
  const logCleanupError =
    deps.logCleanupError ??
    ((keyId, err) => console.error("Failed to clean up Outline key", keyId, err));

  return async (paymentId) => {
    const pid = parsePaymentId(paymentId);

    // ---- 1. claim ----
    const payment = await deps.persistence.claimPayment(pid);

    let createdKey: { id: string; deleteKey: ConfirmPaymentOutlineClient["deleteKey"] } | null =
      null;
    try {
      if (!payment.subscriptionId) {
        throw new PaymentDomainError(409, "Payment is not linked to a subscription");
      }

      // ---- 2. gather context and talk to Outline ----
      const context = await deps.persistence.loadContext(payment);
      const { subscription: sub, customer, plan, existingKey: existing, server } = context;
      const planBytes = computePlanBytes(plan.dataLimit);
      const outline = deps.outline.forServer(server);

      const now = getNow();
      let accessUrl: string;
      let outlineKeyId: string;
      let usedBytes = 0;
      let newKeyDocId: number | null = null;
      const publicToken = existing?.publicToken
        ? String(existing.publicToken)
        : deps.persistence.generatePublicToken();
      const rawKeyName = `${customer.fullName} #${customer.id}`;
      const keyName = buildOutlineKeyName(customer.fullName, customer.id);

      if (existing) {
        // RENEWAL: same key; Outline usage is cumulative.
        outlineKeyId = String(existing.outlineKeyId);
        accessUrl = String(existing.accessUrl);
        usedBytes = await outline.getUsageBytes(outlineKeyId, { fresh: true });
        if (planBytes == null) await outline.removeDataLimit(outlineKeyId);
        else await outline.setDataLimit(outlineKeyId, usedBytes + planBytes);
      } else {
        // NEW (or previously revoked): create a fresh Outline key.
        const key = await outline.createKey(rawKeyName);
        createdKey = { id: key.id, deleteKey: outline.deleteKey };
        outlineKeyId = key.id;
        accessUrl = key.accessUrl;
        if (planBytes != null) await outline.setDataLimit(outlineKeyId, planBytes);

        newKeyDocId = await deps.persistence.allocateAccessKeyId();
      }

      const { startDate, expiryDate } = computeSubscriptionDates({
        isRenewal: Boolean(existing),
        existingStartDate: sub.startDate,
        existingExpiryDate: sub.expiryDate,
        planDurationDays: plan.duration,
        now,
      });

      // ---- 3. save everything atomically ----
      await deps.persistence.commitConfirmation({
        paymentId: pid,
        paymentType: String(payment.type || ""),
        context,
        isRenewal: Boolean(existing),
        newKeyDocId,
        outlineKeyId,
        accessUrl,
        keyName,
        usedBytes,
        publicToken,
        startDate,
        expiryDate,
        now,
      });

      return {
        payment_id: pid,
        type: payment.type as string,
        customer_id: customer.id,
        customer: String(customer.fullName),
        outline_key_id: outlineKeyId,
        access_url: accessUrl,
        public_token: publicToken,
        expires_at: expiryDate.toISOString(),
        server_id: server.id,
        server: String(server.name),
        simulated: false,
      };
    } catch (e) {
      await deps.persistence.releaseClaim(pid).catch(() => {});
      if (createdKey) {
        await createdKey
          .deleteKey(createdKey.id)
          .catch((err) => logCleanupError(createdKey!.id, err));
      }
      deps.persistence.invalidateCache();
      throw e;
    }
  };
}
