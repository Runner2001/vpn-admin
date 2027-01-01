export const BYTES_PER_GB = 1024 ** 3;

export interface AccessKeyRecord {
  id: number;
  subscriptionId?: number | null;
  customerId?: number | null;
  serverId: number;
  outlineKeyId: string;
  keyName?: string | null;
  accessUrl: string;
  publicToken?: string | null;
  usageBaselineBytes?: number | null;
  revokedAt?: string | null;
}

export interface AccessKeyServer {
  id: number;
  name: string;
  apiUrl: string;
}

export interface AccessKeyListItem {
  id: number;
  customer: string;
  keyName: string | null;
  outlineKeyId: string;
  accessUrl: string;
  publicToken: string | null;
  serverId: number;
  startDate: string | null;
  expiryDate: string | null;
  server: string | null;
  dataLimitGB: number;
  usedGB: number | null;
  remainingGB: number | null;
  status: "Active" | "Revoked";
}

export interface UpdateKeyInput {
  keyName?: string;
  dataLimitGB?: number;
}

export interface ValidatedUpdateKeyData {
  keyName?: string;
  dataLimitGB?: number;
  outlineLimitBytes?: number | null; // null = remove limit
}

/**
 * Pure domain error carrying an HTTP-like status code for boundary translation.
 */
export class AccessKeyDomainError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "AccessKeyDomainError";
    this.status = status;
  }
}
