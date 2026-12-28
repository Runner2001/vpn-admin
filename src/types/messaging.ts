/**
 * Backwards-compatible type barrel. Canonical entity definitions live in the
 * domain layer (`src/domain/messaging/entities.ts` and
 * `src/domain/faq/entities.ts`).
 */

export type * from "../domain/messaging/entities";
export type * from "../domain/faq/entities";
