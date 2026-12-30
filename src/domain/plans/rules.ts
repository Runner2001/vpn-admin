import type { Plan } from "./entities";

/**
 * Returns plans ordered deterministically by numeric ascending ID without
 * mutating the input array.
 */
export function sortPlansById(plans: readonly Plan[]): Plan[] {
  return [...plans].sort((a, b) => a.id - b.id);
}
