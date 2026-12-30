import type { TranslationKey, TranslationParams } from "./translations";

type TranslateFn = (key: TranslationKey, params?: TranslationParams) => string;

const STATUS_KEYS: Record<string, TranslationKey> = {
  active: "status.active",
  confirmed: "status.confirmed",
  open: "status.open",
  resolved: "status.resolved",
  connected: "status.connected",
  disconnected: "status.disconnected",
  "expiring soon": "status.expiringSoon",
  pending: "status.pending",
  expired: "status.expired",
  inactive: "status.inactive",
  revoked: "status.revoked",
  failed: "status.failed",
  refunded: "status.refunded",
  unlinked: "status.unlinked",
  missing: "status.missing",
  online: "status.online",
  unreachable: "status.unreachable",
  simulated: "status.simulated",
  disabled: "status.disabled",
  processing: "status.processing",
  suspended: "status.suspended",
  unknown: "status.unknown",
};

/**
 * Looks up a translation key for a canonical status value. The canonical value
 * itself is never modified or written back; only its displayed label changes.
 */
export function statusTranslationKey(status?: string | null): TranslationKey | null {
  if (!status) return null;
  return STATUS_KEYS[status.trim().toLowerCase()] ?? null;
}

export function translateStatus(status: string, t: TranslateFn): string {
  const key = statusTranslationKey(status);
  return key ? t(key) : status;
}

const PAYMENT_METHOD_KEYS: Record<string, TranslationKey> = {
  Cash: "payments.method.cash",
  "Bank Transfer": "payments.method.bankTransfer",
  KBZPay: "payments.method.kbzPay",
  WavePay: "payments.method.wavePay",
  Other: "payments.method.other",
};

export function translateConversationStatus(status: string | undefined | null, t: TranslateFn): string {
  const value = String(status || "open").toLowerCase();
  if (value === "resolved") return t("status.resolved");
  if (value === "pending") return t("status.pending");
  return t("status.open");
}

export function translatePaymentMethod(method: string, t: TranslateFn): string {
  const key = PAYMENT_METHOD_KEYS[method];
  return key ? t(key) : method;
}

const VPN_SERVICE_STATE_KEYS: Record<string, TranslationKey> = {
  "No server added": "monitoring.vpnState.noServer",
  "All servers online": "monitoring.vpnState.allOnline",
  "Servers unreachable": "monitoring.vpnState.unreachable",
  "Partly online": "monitoring.vpnState.partlyOnline",
};

export function translateVpnServiceState(state: string, t: TranslateFn): string {
  const key = VPN_SERVICE_STATE_KEYS[state];
  return key ? t(key) : state;
}
