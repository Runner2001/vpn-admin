import {
  AccessKeyDomainError,
  BYTES_PER_GB,
  type UpdateKeyInput,
  type ValidatedUpdateKeyData,
} from "./entities.ts";

/**
 * Parses and validates an access key ID.
 * When `requirePositive` is true (default), enforces `id > 0` to match legacy checks.
 */
export function parseAccessKeyId(keyId: string | number, requirePositive = true): number {
  const id = Number(keyId);
  if (!Number.isInteger(id) || (requirePositive && id <= 0)) {
    throw new AccessKeyDomainError(400, "Invalid key id");
  }
  return id;
}

/**
 * Validates key rename / data-limit update input and computes Outline byte limits.
 */
export function validateUpdateKeyInput(
  data: UpdateKeyInput,
  usageBaselineBytes?: number | null
): ValidatedUpdateKeyData {
  const keyNameRaw = data.keyName !== undefined ? String(data.keyName).trim() : undefined;
  if (keyNameRaw !== undefined && !keyNameRaw) {
    throw new AccessKeyDomainError(400, "Key name cannot be empty");
  }

  const limitGB = data.dataLimitGB !== undefined ? Number(data.dataLimitGB) : undefined;
  if (limitGB !== undefined && (!Number.isFinite(limitGB) || limitGB < 0)) {
    throw new AccessKeyDomainError(
      400,
      "Data limit must be 0 (unlimited) or a positive number of GB"
    );
  }

  const keyName = keyNameRaw !== undefined ? keyNameRaw.slice(0, 120) : undefined;
  const outlineLimitBytes =
    limitGB === undefined
      ? undefined
      : limitGB === 0
        ? null
        : (Number(usageBaselineBytes) || 0) + Math.round(limitGB * BYTES_PER_GB);

  return { keyName, dataLimitGB: limitGB, outlineLimitBytes };
}

/**
 * Orders access keys descending by numeric ID without mutating the input array.
 */
export function sortAccessKeysByIdDesc<T extends { id: number }>(keys: readonly T[]): T[] {
  return [...keys].sort((a, b) => b.id - a.id);
}

/**
 * True when an Outline error represents a missing (404) key, which delete/revoke
 * safely treat as already deleted on the server.
 */
export function isOutlineNotFoundError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name?: string }).name === "OutlineError" &&
    "status" in err &&
    (err as { status?: number }).status === 404
  );
}
