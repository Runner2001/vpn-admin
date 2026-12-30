import { PlanDomainError, type Plan, type PlanInput } from "./entities.ts";

/**
 * Returns plans ordered deterministically by numeric ascending ID without
 * mutating the input array.
 */
export function sortPlansById(plans: readonly Plan[]): Plan[] {
  return [...plans].sort((a, b) => a.id - b.id);
}

/**
 * Parses and validates a plan ID as a positive integer.
 */
export function parsePlanId(id: string | number): number {
  const pid = Number(id);
  if (!Number.isInteger(pid) || pid <= 0) {
    throw new PlanDomainError(400, "Invalid plan id");
  }
  return pid;
}

/**
 * Validates and normalizes plan create/update input.
 */
export function parsePlanInput(data: Partial<PlanInput> | null | undefined): PlanInput {
  const name = String(data?.name || "").trim();
  const price = Number(data?.price);
  const duration = Number(data?.duration);
  const dataLimit = Number(data?.dataLimit || 0);
  if (
    !name ||
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isInteger(duration) ||
    duration <= 0 ||
    !Number.isInteger(dataLimit) ||
    dataLimit < 0
  ) {
    throw new PlanDomainError(
      400,
      "Valid name, price, whole-number duration (days) and whole-number data limit (GB) are required"
    );
  }
  return { name, price, duration, dataLimit };
}
