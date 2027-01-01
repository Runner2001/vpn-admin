import type { PlanReadRepository, PlanWriteRepository } from "../../application/plans/ports";
import type { Plan, PlanInput, PlanRecord } from "../../domain/plans/entities";

/**
 * Maps a raw Firestore plan document into the domain `Plan` entity.
 * Preserves the legacy coercion rules (`dataLimit` defaults to `0` = unlimited).
 */
export function mapPlanRecordToEntity(record: PlanRecord): Plan {
  return {
    id: record.id,
    name: String(record.name),
    price: Number(record.price),
    duration: Number(record.duration),
    dataLimit: Number(record.dataLimit || 0),
  };
}

/**
 * Creates a `PlanReadRepository` backed by the provided Firestore list loader.
 * Injecting the loader lets the composition root reuse the existing 30-second
 * `listCache` in `src/services/api.ts` without duplicating Firestore setup.
 */
export function createFirestorePlanReadRepository(
  loadPlanRecords: () => Promise<PlanRecord[]>
): PlanReadRepository {
  return {
    async list() {
      const records = await loadPlanRecords();
      return records.map(mapPlanRecordToEntity);
    },
  };
}

export interface FirestorePlanWriteDeps {
  create(data: PlanInput): Promise<number>;
  findNameById(planId: number): Promise<string | null>;
  updateWithAuditLog(planId: number, data: PlanInput): Promise<void>;
  hasReferences(planId: number): Promise<boolean>;
  deleteWithAuditLog(planId: number, name: string): Promise<void>;
}

export function createFirestorePlanWriteRepository(
  deps: FirestorePlanWriteDeps
): PlanWriteRepository {
  return {
    create: deps.create,
    findNameById: deps.findNameById,
    updateWithAuditLog: deps.updateWithAuditLog,
    hasReferences: deps.hasReferences,
    deleteWithAuditLog: deps.deleteWithAuditLog,
  };
}
